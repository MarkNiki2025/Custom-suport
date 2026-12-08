import { Injectable } from '@nestjs/common';
import { jwtVerify, SignJWT } from 'jose';
import { ACCESS_TOKEN_TTL_SECONDS } from '../auth.constants.js';
import type { JwtPayload } from '../auth.types.js';

@Injectable()
export class TokenService {
  private readonly secret: Uint8Array;

  constructor() {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET is not set in .env');
    }
    this.secret = new TextEncoder().encode(secret);
  }

  sign(payload: JwtPayload): Promise<string> {
    return new SignJWT({ role: payload.role })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(payload.sub)
      .setIssuedAt()
      .setExpirationTime(`${ACCESS_TOKEN_TTL_SECONDS}s`)
      .sign(this.secret);
  }

  // Throws if the token is invalid or expired
  async verify(token: string): Promise<JwtPayload> {
    const { payload } = await jwtVerify(token, this.secret, {
      algorithms: ['HS256'],
    });
    if (typeof payload.sub !== 'string') {
      throw new Error('Token has no subject');
    }
    return { sub: payload.sub, role: payload.role as JwtPayload['role'] };
  }
}
