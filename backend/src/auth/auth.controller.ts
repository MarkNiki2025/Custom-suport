import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  AUTH_COOKIE,
  authCookieOptions,
  REFRESH_COOKIE,
  REFRESH_TOKEN_TTL_SECONDS,
  refreshCookieOptions,
} from './auth.constants.js';
import type { PublicUser, Session } from './auth.types.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { AuthGuard } from './guards/auth.guard.js';
import { AuthService } from './services/auth.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user (role USER) and set the auth cookies' })
  @ApiResponse({ status: 201, description: 'User created, cookies set' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @ApiResponse({ status: 409, description: 'Email already taken' })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PublicUser> {
    const user = await this.auth.register(dto);
    this.setAuthCookies(res, await this.auth.createSession(user));
    return user;
  }

  @Post('login')
  @ApiOperation({ summary: 'Log in and set the auth cookies' })
  @ApiResponse({ status: 200, description: 'Logged in, cookies set' })
  @ApiResponse({ status: 401, description: 'Invalid email or password' })
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PublicUser> {
    const user = await this.auth.login(dto);
    this.setAuthCookies(res, await this.auth.createSession(user));
    return user;
  }

  @Post('refresh')
  @ApiOperation({
    summary: 'Get a new access token using the refresh_token cookie (rotates the refresh token)',
  })
  @ApiResponse({ status: 200, description: 'New cookies set' })
  @ApiResponse({ status: 401, description: 'Refresh token missing, invalid, expired or reused' })
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PublicUser> {
    const refreshToken: unknown = req.cookies?.[REFRESH_COOKIE];
    if (typeof refreshToken !== 'string' || !refreshToken) {
      throw new UnauthorizedException('No refresh token');
    }

    try {
      const { user, session } = await this.auth.refresh(refreshToken);
      this.setAuthCookies(res, session);
      return user;
    } catch (error) {
      // Broken session: remove both cookies so the client goes to the login page
      this.clearAuthCookies(res);
      throw error;
    }
  }

  @Post('logout')
  @UseGuards(AuthGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Revoke the refresh token and clear the auth cookies' })
  @ApiResponse({ status: 204, description: 'Logged out' })
  @ApiResponse({ status: 401, description: 'Not authenticated' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const refreshToken: unknown = req.cookies?.[REFRESH_COOKIE];
    await this.auth.logout(typeof refreshToken === 'string' ? refreshToken : undefined);
    this.clearAuthCookies(res);
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Current user' })
  @ApiResponse({ status: 401, description: 'Not authenticated' })
  @UseGuards(AuthGuard)
  me(@CurrentUser() user: PublicUser): PublicUser {
    return user;
  }

  private setAuthCookies(res: Response, session: Session) {
    res.cookie(AUTH_COOKIE, session.accessToken, {
      ...authCookieOptions,
      maxAge: ACCESS_TOKEN_TTL_SECONDS * 1000, // milliseconds
    });
    res.cookie(REFRESH_COOKIE, session.refreshToken, {
      ...refreshCookieOptions,
      maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
    });
  }

  private clearAuthCookies(res: Response) {
    res.clearCookie(AUTH_COOKIE, authCookieOptions);
    res.clearCookie(REFRESH_COOKIE, refreshCookieOptions);
  }
}
