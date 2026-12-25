import { Global, Module, type OnApplicationShutdown } from '@nestjs/common';
import { Database } from './database.js';
import { migrate, waiting } from './migrate.js';
import { openHosted, openLocal } from './open.js';

async function openDatabase() {
  if (!process.env.DATABASE_URL) {
    if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
      throw new Error(
        'DATABASE_URL is not set, so there is nowhere to keep articles',
      );
    }
    const local = await openLocal();
    await migrate(local);
    return local;
  }

  const hosted = openHosted(process.env.DATABASE_URL);
  // A preview or a laptop may be connected to the real database, so only the
  // live site updates it by itself. Anything else has to ask.
  if (process.env.VERCEL_ENV === 'production') {
    await migrate(hosted);
    return hosted;
  }
  const updates = await waiting(hosted);
  if (updates.length) {
    await hosted.close();
    throw new Error(
      `The database is missing these updates: ${updates.join(', ')}. ` +
        'To add them, run "npm run db:migrate".',
    );
  }
  return hosted;
}

@Global()
@Module({
  providers: [{ provide: Database, useFactory: openDatabase }],
  exports: [Database],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(private readonly db: Database) {}

  onApplicationShutdown() {
    return this.db.close();
  }
}
