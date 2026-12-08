import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthenticatedRequest, PublicUser } from '../auth.types.js';

// Injects the user set by AuthGuard: me(@CurrentUser() user: PublicUser)
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): PublicUser =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
