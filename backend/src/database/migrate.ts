import type { Database, Queries } from './database.js';
import { migrations } from './migrations/index.js';

async function pending(db: Queries, upTo = Infinity) {
  const [{ exists }] = await db.query<{ exists: boolean }>(
    "SELECT to_regclass('schema_migrations') IS NOT NULL AS exists",
  );
  const done = exists
    ? await db.query<{ name: string }>('SELECT name FROM schema_migrations')
    : [];
  const names = new Set(done.map(({ name }) => name));
  return migrations.slice(0, upTo).filter(({ name }) => !names.has(name));
}

/** The names of the updates this database hasn't had yet. */
export const waiting = async (db: Database) =>
  (await pending(db)).map(({ name }) => name);

/**
 * Brings the database up to date. It all happens in one transaction, so a
 * failed update leaves everything as it was.
 */
export function migrate(db: Database, upTo?: number) {
  return db.transaction(async (tx) => {
    // Stops two instances that start together from both doing this.
    await tx.query('SELECT pg_advisory_xact_lock(7101)');
    await tx.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
      name       TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
    const updates = await pending(tx, upTo);
    for (const { name, sql } of updates) {
      await tx.exec(sql);
      await tx.query('INSERT INTO schema_migrations (name) VALUES ($1)', [
        name,
      ]);
    }
    return updates.map(({ name }) => name);
  });
}
