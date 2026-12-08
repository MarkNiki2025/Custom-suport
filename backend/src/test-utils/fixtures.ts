import type { ExecutionContext } from '@nestjs/common';
import type { PublicUser } from '../auth/auth.types.js';

// Shared test data and helpers for unit tests (no database needed)

export const customer: PublicUser = {
  id: 'customer-1',
  email: 'olena@example.com',
  name: 'Олена',
  role: 'USER',
  createdAt: new Date('2026-01-01'),
};

export const otherCustomer: PublicUser = {
  id: 'customer-2',
  email: 'taras@example.com',
  name: 'Тарас',
  role: 'USER',
  createdAt: new Date('2026-01-01'),
};

export const support: PublicUser = {
  id: 'support-1',
  email: 'support@example.com',
  name: 'Ірина',
  role: 'SUPPORT',
  createdAt: new Date('2026-01-01'),
};

// Minimal ExecutionContext for testing guards with a given request object
export function httpContext(request: object): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
    getHandler: () => function handler() {},
    getClass: () => class Controller {},
  } as unknown as ExecutionContext;
}
