import type { CookieOptions } from 'express';

// Short-lived JWT, sent with every request
export const AUTH_COOKIE = 'access_token';
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes

// Long-lived random token, used only to get a new access token
export const REFRESH_COOKIE = 'refresh_token';
export const REFRESH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const baseCookieOptions: CookieOptions = {
  httpOnly: true, // not accessible from JavaScript in the browser
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'lax',
};

export const authCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: '/',
};

// The refresh cookie is sent only to /auth/* (refresh, logout), not with every API call
export const refreshCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: '/auth',
};
