import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import { Database } from '../database/database.js';

export const SESSION_COOKIE = 'lads_session';
export const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const TRIES_PER_MINUTE = 10;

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

  constructor(private readonly db: Database) {
    if (!this.key) {
      new Logger(AuthService.name).warn(
        'ADMIN_PASSWORD is not set, so nobody can sign in to post.',
      );
    }
  }

  async signIn(password: string) {
    if (!this.key) {
      throw new ServiceUnavailableException(
        'Sign-in is off until ADMIN_PASSWORD is set',
      );
    }
    await this.countTry();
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

  /**
   * Counted in the database so every copy of the backend shares one limit.
   * Each try is saved before it's counted, so a burst can't slip past.
   */
  private async countTry() {
    await this.db.query(
      "DELETE FROM login_attempts WHERE at < now() - interval '1 minute'",
    );
    await this.db.query('INSERT INTO login_attempts DEFAULT VALUES');
    const [{ tries }] = await this.db.query<{ tries: number }>(
      'SELECT count(*)::int AS tries FROM login_attempts',
    );
    if (tries > TRIES_PER_MINUTE) {
      throw new HttpException('Too many tries', HttpStatus.TOO_MANY_REQUESTS);
    }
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
