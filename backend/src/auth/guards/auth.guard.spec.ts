import { UnauthorizedException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { customer, httpContext } from '../../test-utils/fixtures.js';
import type { AuthService } from '../services/auth.service.js';
import type { TokenService } from '../services/token.service.js';
import { AuthGuard } from './auth.guard.js';

describe('AuthGuard', () => {
  const tokens = { verify: vi.fn() };
  const auth = { findById: vi.fn() };
  const guard = new AuthGuard(
    tokens as unknown as TokenService,
    auth as unknown as AuthService,
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('rejects a request without the access_token cookie', async () => {
    await expect(guard.canActivate(httpContext({ cookies: {} }))).rejects.toThrow(
      UnauthorizedException,
    );
    expect(tokens.verify).not.toHaveBeenCalled();
  });

  it('rejects an invalid or expired token', async () => {
    tokens.verify.mockRejectedValue(new Error('jwt expired'));
    const request = { cookies: { access_token: 'bad-token' } };

    await expect(guard.canActivate(httpContext(request))).rejects.toThrow(UnauthorizedException);
  });

  it('rejects a valid token of a user that no longer exists', async () => {
    tokens.verify.mockResolvedValue({ sub: 'deleted-user', role: 'USER' });
    auth.findById.mockResolvedValue(null);
    const request = { cookies: { access_token: 'token' } };

    await expect(guard.canActivate(httpContext(request))).rejects.toThrow(UnauthorizedException);
  });

  it('lets a valid user in and puts the user on the request', async () => {
    tokens.verify.mockResolvedValue({ sub: customer.id, role: 'USER' });
    auth.findById.mockResolvedValue(customer);
    const request: { cookies: object; user?: unknown } = {
      cookies: { access_token: 'token' },
    };

    await expect(guard.canActivate(httpContext(request))).resolves.toBe(true);
    expect(request.user).toEqual(customer);
  });
});
