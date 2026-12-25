import {
  Global,
  Logger,
  Module,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { attachDatabasePool } from '@vercel/functions';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { Pool } from 'pg';

const LOCAL_PATH = join(import.meta.dirname, '../.data/pg');

// The lock stops two instances that start together from both creating the tables.
const SCHEMA = `
  SELECT pg_advisory_xact_lock(7101);
  CREATE TABLE IF NOT EXISTS posts (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug       TEXT NOT NULL UNIQUE,
    title      TEXT NOT NULL,
    kind       TEXT NOT NULL CHECK (kind IN ('do', 'have')),
    body       TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS images (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type       TEXT NOT NULL,
    data       BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  ALTER TABLE posts ADD COLUMN IF NOT EXISTS
    image_id UUID REFERENCES images (id);
  CREATE TABLE IF NOT EXISTS site (
    only_row      BOOLEAN PRIMARY KEY DEFAULT true CHECK (only_row),
    hero_image_id UUID REFERENCES images (id)
  );
  INSERT INTO site DEFAULT VALUES ON CONFLICT DO NOTHING;
  CREATE TABLE IF NOT EXISTS login_attempts (
    at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
`;

export abstract class Database {
  abstract query<Row>(sql: string, params?: unknown[]): Promise<Row[]>;
  abstract close(): Promise<void>;
}

async function openHosted(connectionString: string): Promise<Database> {
  const pool = new Pool({ connectionString });
  // Without a listener, a dropped idle connection would crash the process.
  pool.on('error', (error) => new Logger('Database').warn(error.message));
  attachDatabasePool(pool);
  await pool.query(SCHEMA);
  return {
    query: async <Row>(sql: string, params?: unknown[]) =>
      (await pool.query(sql, params)).rows as Row[],
    close: () => pool.end(),
  };
}

/** Postgres inside this process, so development and tests need no setup. */
async function openLocal(): Promise<Database> {
  const path = process.env.DATABASE_PATH || LOCAL_PATH;
  if (!path.startsWith('memory://')) mkdirSync(path, { recursive: true });

  const { PGlite } = await import('@electric-sql/pglite');
  const db = await PGlite.create(path);
  await db.exec(SCHEMA);
  return {
    query: async <Row>(sql: string, params?: unknown[]) =>
      (await db.query<Row>(sql, params)).rows,
    close: () => db.close(),
  };
}

function openDatabase() {
  if (process.env.DATABASE_URL) return openHosted(process.env.DATABASE_URL);
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    throw new Error(
      'DATABASE_URL is not set, so there is nowhere to keep posts',
    );
  }
  return openLocal();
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
