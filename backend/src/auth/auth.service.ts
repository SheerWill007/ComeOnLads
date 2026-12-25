import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'lads_session';
export const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

const derive = (password: string) =>
  scryptSync(password, 'comeonlads-session', 32);

/**
 * There is one owner and one password. Sessions are signed with a key derived
 * from that password, so changing the password signs out every device.
 */
@Injectable()
export class AuthService {
  private readonly key = process.env.ADMIN_PASSWORD
    ? derive(process.env.ADMIN_PASSWORD)
    : null;

  constructor() {
    if (!this.key) {
      new Logger(AuthService.name).warn(
        'ADMIN_PASSWORD is not set, so nobody can sign in to post.',
      );
    }
  }

  signIn(password: string) {
    if (!this.key) {
      throw new ServiceUnavailableException(
        'Sign-in is off until ADMIN_PASSWORD is set',
      );
    }
    if (!timingSafeEqual(derive(password), this.key)) {
      throw new UnauthorizedException('Wrong password');
    }
    const expires = String(Date.now() + SESSION_MS);
    return `${expires}.${this.sign(expires, this.key)}`;
  }

  isValid(token: string | undefined) {
    if (!this.key || !token) return false;
    const [expires, signature = ''] = token.split('.');
    const expected = Buffer.from(this.sign(expires, this.key));
    const given = Buffer.from(signature);
    return (
      given.length === expected.length &&
      timingSafeEqual(given, expected) &&
      Number(expires) > Date.now()
    );
  }

  private sign(expires: string, key: Buffer) {
    return createHmac('sha256', key).update(expires).digest('hex');
  }
}

export function readSession(cookieHeader: string | undefined) {
  return cookieHeader
    ?.split(';')
    .map((pair) => pair.trim().split('='))
    .find(([name]) => name === SESSION_COOKIE)?.[1];
}
