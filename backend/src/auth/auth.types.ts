import type { Request } from 'express';
import type { User } from '../generated/prisma/client.js';

// User without the password hash — safe to send to the client
export type PublicUser = Omit<User, 'passwordHash'>;

export type AuthenticatedRequest = Request & { user: PublicUser };

export type JwtPayload = {
  sub: string; // user id
  role: User['role'];
};

// Both tokens of one login session, put into HttpOnly cookies by the controller
export type Session = {
  accessToken: string;
  refreshToken: string;
};
