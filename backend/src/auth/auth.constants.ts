import type { CookieOptions } from 'express';

export const AUTH_COOKIE = 'access_token';

// Token and cookie lifetime: 7 days
export const AUTH_TTL_SECONDS = 60 * 60 * 24 * 7;

export const authCookieOptions: CookieOptions = {
  httpOnly: true, // not accessible from JavaScript in the browser
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'lax',
  path: '/',
};
