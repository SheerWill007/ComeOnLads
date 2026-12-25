import { Logger } from '@nestjs/common';
import { attachDatabasePool } from '@vercel/functions';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { Pool, type PoolClient } from 'pg';
import { Database, type Queries } from './database.js';

const LOCAL_PATH = join(import.meta.dirname, '../../.data/pg');

const hostedQueries = (client: Pool | PoolClient): Queries => ({
  query: async <Row>(sql: string, params?: unknown[]) =>
    (await client.query(sql, params)).rows as Row[],
  exec: async (sql) => {
    await client.query(sql);
  },
});

export function openHosted(connectionString: string): Database {
  const pool = new Pool({ connectionString });
  // Without a listener, a dropped idle connection would crash the process.
  pool.on('error', (error) => new Logger('Database').warn(error.message));
  attachDatabasePool(pool);

  return {
    ...hostedQueries(pool),
    async transaction(work) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await work(hostedQueries(client));
        await client.query('COMMIT');
        return result;
      } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        throw error;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}

/** Postgres inside this process, so development and tests need no setup. */
export async function openLocal(): Promise<Database> {
  const path = process.env.DATABASE_PATH || LOCAL_PATH;
  if (!path.startsWith('memory://')) mkdirSync(path, { recursive: true });

  const { PGlite } = await import('@electric-sql/pglite');
  const db = await PGlite.create(path);
  const queries = (target: Pick<typeof db, 'query' | 'exec'>): Queries => ({
    query: async <Row>(sql: string, params?: unknown[]) =>
      (await target.query<Row>(sql, params)).rows,
    exec: async (sql) => {
      await target.exec(sql);
    },
  });

  return {
    ...queries(db),
    transaction: (work) =>
      db.transaction((tx) => work(queries(tx as unknown as typeof db))),
    close: () => db.close(),
  };
}
