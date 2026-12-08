import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AUTH_COOKIE } from '../auth.constants.js';
import { AuthService } from '../services/auth.service.js';
import type { AuthenticatedRequest } from '../auth.types.js';
import { TokenService } from '../services/token.service.js';

// Protects a route: requires a valid token in the HttpOnly cookie
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly tokens: TokenService,
    private readonly auth: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token: unknown = req.cookies?.[AUTH_COOKIE];
    if (typeof token !== 'string' || !token) {
      throw new UnauthorizedException('Not authenticated');
    }

    let userId: string;
    try {
      userId = (await this.tokens.verify(token)).sub;
    } catch {
      throw new UnauthorizedException('Invalid or expired session');
    }

    // Load the user from the DB so deleted users or changed roles take effect immediately
    const user = await this.auth.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    req.user = user;
    return true;
  }
}
