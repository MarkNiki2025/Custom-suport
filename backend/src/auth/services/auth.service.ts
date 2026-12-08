import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { PublicUser, Session } from '../auth.types.js';
import type { LoginDto } from '../dto/login.dto.js';
import type { RegisterDto } from '../dto/register.dto.js';
import { RefreshTokenService } from './refresh-token.service.js';
import { TokenService } from './token.service.js';

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokens: TokenService,
    private readonly refreshTokens: RefreshTokenService,
  ) {}

  async register(dto: RegisterDto): Promise<PublicUser> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);

    // Public registration always creates a regular USER; SUPPORT comes from the seed
    return this.prisma.user.create({
      data: { email: dto.email, name: dto.name, passwordHash, role: 'USER' },
      omit: { passwordHash: true },
    });
  }

  async login(dto: LoginDto): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    // Same error for unknown email and wrong password, so emails can't be probed
    const valid =
      user !== null && (await bcrypt.compare(dto.password, user.passwordHash));
    if (!user || !valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const { passwordHash: _, ...publicUser } = user;
    return publicUser;
  }

  // New login session: short-lived access JWT + long-lived refresh token
  async createSession(user: PublicUser): Promise<Session> {
    const [accessToken, refreshToken] = await Promise.all([
      this.tokens.sign({ sub: user.id, role: user.role }),
      this.refreshTokens.create(user.id),
    ]);
    return { accessToken, refreshToken };
  }

  // Swaps a valid refresh token for a new session (the old refresh token stops working)
  async refresh(refreshToken: string): Promise<{ user: PublicUser; session: Session }> {
    const userId = await this.refreshTokens.consume(refreshToken);
    const user = await this.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return { user, session: await this.createSession(user) };
  }

  logout(refreshToken: string | undefined): Promise<void> {
    return refreshToken ? this.refreshTokens.revoke(refreshToken) : Promise.resolve();
  }

  findById(id: string): Promise<PublicUser | null> {
    return this.prisma.user.findUnique({
      where: { id },
      omit: { passwordHash: true },
    });
  }
}
