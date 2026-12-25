import { Global, Module, type OnApplicationShutdown } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DEFAULT_PATH = join(import.meta.dirname, '../.data/lads.db');

function openDatabase() {
  const path = process.env.DATABASE_PATH || DEFAULT_PATH;
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });

  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS posts (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      slug       TEXT NOT NULL UNIQUE,
      title      TEXT NOT NULL,
      kind       TEXT NOT NULL CHECK (kind IN ('do', 'have')),
      body       TEXT NOT NULL,
      created_at TEXT NOT NULL
    ) STRICT;
  `);
  return db;
}

@Global()
@Module({
  providers: [{ provide: DatabaseSync, useFactory: openDatabase }],
  exports: [DatabaseSync],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(private readonly db: DatabaseSync) {}

  onApplicationShutdown() {
    this.db.close();
  }
}
