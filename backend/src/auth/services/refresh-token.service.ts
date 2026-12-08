import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service.js';
import { REFRESH_TOKEN_TTL_SECONDS } from '../auth.constants.js';

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class RefreshTokenService {
  constructor(private readonly prisma: PrismaService) {}

  // Creates a new random token for the user; only its hash goes to the database
  async create(userId: string): Promise<string> {
    const token = randomBytes(48).toString('base64url');
    await this.prisma.refreshToken.create({
      data: {
        tokenHash: hash(token),
        userId,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000),
      },
    });
    return token;
  }

  // Rotation: the old token is revoked, the caller issues a new one.
  // Returns the user id the token belongs to; throws 401 if the token can't be used
  async consume(token: string): Promise<string> {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hash(token) },
    });
    if (!stored) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // A revoked token used again means it was stolen (or copied): end all sessions of this user
    if (stored.revokedAt) {
      await this.revokeAllForUser(stored.userId);
      throw new UnauthorizedException('Refresh token was already used');
    }
    if (stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });
    // Housekeeping: drop this user's expired tokens
    await this.prisma.refreshToken.deleteMany({
      where: { userId: stored.userId, expiresAt: { lt: new Date() } },
    });
    return stored.userId;
  }

  // Logout: the token stops working immediately
  async revoke(token: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: hash(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
