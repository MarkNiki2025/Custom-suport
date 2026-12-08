import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './guards/auth.guard.js';
import { AuthService } from './services/auth.service.js';
import { RolesGuard } from './guards/roles.guard.js';
import { RefreshTokenService } from './services/refresh-token.service.js';
import { TokenService } from './services/token.service.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService, TokenService, RefreshTokenService, AuthGuard, RolesGuard],
  // Exported so other modules (tickets, messages) can protect their routes
  exports: [AuthService, TokenService, AuthGuard, RolesGuard],
})
export class AuthModule {}
