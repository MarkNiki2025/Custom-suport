import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ApiZodBody } from '../common/swagger.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import {
  AUTH_COOKIE,
  AUTH_TTL_SECONDS,
  authCookieOptions,
} from './auth.constants.js';
import { AuthGuard } from './auth.guard.js';
import {
  loginSchema,
  registerSchema,
  type LoginDto,
  type RegisterDto,
} from './auth.schemas.js';
import { AuthService } from './auth.service.js';
import type { PublicUser } from './auth.types.js';
import { CurrentUser } from './current-user.decorator.js';
import { TokenService } from './token.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly tokens: TokenService,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user (role USER) and set the auth cookie' })
  @ApiZodBody(registerSchema)
  @ApiResponse({ status: 201, description: 'User created, cookie set' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @ApiResponse({ status: 409, description: 'Email already taken' })
  async register(
    @Body(new ZodValidationPipe(registerSchema)) dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PublicUser> {
    const user = await this.auth.register(dto);
    await this.setAuthCookie(res, user);
    return user;
  }

  @Post('login')
  @ApiOperation({ summary: 'Log in and set the auth cookie' })
  @ApiZodBody(loginSchema)
  @ApiResponse({ status: 200, description: 'Logged in, cookie set' })
  @ApiResponse({ status: 401, description: 'Invalid email or password' })
  @HttpCode(HttpStatus.OK)
  async login(
    @Body(new ZodValidationPipe(loginSchema)) dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PublicUser> {
    const user = await this.auth.login(dto);
    await this.setAuthCookie(res, user);
    return user;
  }

  @Post('logout')
  @UseGuards(AuthGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Clear the auth cookie (logged-in users only)' })
  @ApiResponse({ status: 204, description: 'Logged out' })
  @ApiResponse({ status: 401, description: 'Not authenticated' })
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie(AUTH_COOKIE, authCookieOptions);
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Current user' })
  @ApiResponse({ status: 401, description: 'Not authenticated' })
  @UseGuards(AuthGuard)
  me(@CurrentUser() user: PublicUser): PublicUser {
    return user;
  }

  private async setAuthCookie(res: Response, user: PublicUser) {
    const token = await this.tokens.sign({ sub: user.id, role: user.role });
    res.cookie(AUTH_COOKIE, token, {
      ...authCookieOptions,
      maxAge: AUTH_TTL_SECONDS * 1000, // milliseconds
    });
  }
}
