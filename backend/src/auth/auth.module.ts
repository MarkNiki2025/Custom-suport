import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { RolesGuard } from './roles.guard.js';
import { TokenService } from './token.service.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService, TokenService, AuthGuard, RolesGuard],
  // Exported so other modules (tickets, messages) can protect their routes
  exports: [AuthService, TokenService, AuthGuard, RolesGuard],
})
export class AuthModule {}
