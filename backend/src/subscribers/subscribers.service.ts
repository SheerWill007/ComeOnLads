import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { remove } from '../common/sql.js';
import { Database } from '../database/database.js';

const PER_MINUTE = 30;

@Injectable()
export class SubscribersService {
  constructor(private readonly db: Database) {}

  /** Says nothing about whether the address was already on the list. */
  async add(email: string) {
    const [{ recent }] = await this.db.query<{ recent: number }>(
      `SELECT count(*)::int AS recent FROM subscribers
       WHERE created_at > now() - interval '1 minute'`,
    );
    if (recent >= PER_MINUTE) {
      throw new HttpException(
        'Too many people at once. Try again in a minute',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    await this.db.query(
      'INSERT INTO subscribers (email) VALUES ($1) ON CONFLICT DO NOTHING',
      [email],
    );
  }

  list() {
    return this.db.query(
      `SELECT id, email, created_at AS "createdAt" FROM subscribers
       ORDER BY created_at DESC, id DESC`,
    );
  }

  remove(id: number) {
    return remove(this.db, 'subscribers', id);
  }
}
