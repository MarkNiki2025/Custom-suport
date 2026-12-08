import { ForbiddenException } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import { customer, httpContext, support } from '../../test-utils/fixtures.js';
import { RolesGuard } from './roles.guard.js';

// Reflector stub that returns the roles from @Roles(...) on the route
function guardWithRoles(roles: string[] | undefined) {
  const reflector = { getAllAndOverride: vi.fn().mockReturnValue(roles) };
  return new RolesGuard(reflector as unknown as Reflector);
}

describe('RolesGuard', () => {
  it('allows any logged-in user when the route has no @Roles', () => {
    const guard = guardWithRoles(undefined);
    expect(guard.canActivate(httpContext({ user: customer }))).toBe(true);
  });

  it('allows SUPPORT on a SUPPORT-only route', () => {
    const guard = guardWithRoles(['SUPPORT']);
    expect(guard.canActivate(httpContext({ user: support }))).toBe(true);
  });

  it('forbids a customer on a SUPPORT-only route (PATCH /tickets/:id/status)', () => {
    const guard = guardWithRoles(['SUPPORT']);
    expect(() => guard.canActivate(httpContext({ user: customer }))).toThrow(ForbiddenException);
  });

  it('forbids SUPPORT on a customer-only route (POST /tickets)', () => {
    const guard = guardWithRoles(['USER']);
    expect(() => guard.canActivate(httpContext({ user: support }))).toThrow(ForbiddenException);
  });

  it('forbids when there is no user on the request', () => {
    const guard = guardWithRoles(['SUPPORT']);
    expect(() => guard.canActivate(httpContext({}))).toThrow(ForbiddenException);
  });
});
