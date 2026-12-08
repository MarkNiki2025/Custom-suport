import { UnauthorizedException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { RefreshTokenService } from './refresh-token.service.js';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('RefreshTokenService', () => {
  const prisma = {
    refreshToken: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      deleteMany: vi.fn(),
    },
  };
  const service = new RefreshTokenService(prisma as unknown as PrismaService);

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('stores only a hash of the token, never the token itself', async () => {
    const token = await service.create('user-1');

    const { data } = prisma.refreshToken.create.mock.calls[0][0];
    expect(token.length).toBeGreaterThan(40);
    expect(data.tokenHash).not.toBe(token);
    expect(data.tokenHash).toMatch(/^[0-9a-f]{64}$/); // SHA-256 hex
    expect(data.userId).toBe('user-1');
  });

  it('rotates a valid token: revokes it and returns the user id', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      userId: 'user-1',
      revokedAt: null,
      expiresAt: new Date(Date.now() + DAY_MS),
    });

    await expect(service.consume('token')).resolves.toBe('user-1');
    expect(prisma.refreshToken.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'rt-1' } }),
    );
  });

  it('rejects an unknown token', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue(null);
    await expect(service.consume('token')).rejects.toThrow(UnauthorizedException);
  });

  it('rejects an expired token', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      userId: 'user-1',
      revokedAt: null,
      expiresAt: new Date(Date.now() - DAY_MS),
    });
    await expect(service.consume('token')).rejects.toThrow(UnauthorizedException);
  });

  it('treats reuse of a revoked token as theft and ends all sessions of the user', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      userId: 'user-1',
      revokedAt: new Date(),
      expiresAt: new Date(Date.now() + DAY_MS),
    });

    await expect(service.consume('token')).rejects.toThrow(UnauthorizedException);
    expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'user-1', revokedAt: null } }),
    );
  });
});
