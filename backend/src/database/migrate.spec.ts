import type { Database } from './database.js';
import { migrate, waiting } from './migrate.js';
import { migrations } from './migrations/index.js';
import { openLocal } from './open.js';

describe('migrate', () => {
  let db: Database;
  beforeEach(async () => {
    vi.stubEnv('DATABASE_PATH', 'memory://');
    db = await openLocal();
  });
  afterEach(async () => {
    await db.close();
    vi.unstubAllEnvs();
  });

  it('carries old posts over, once, and leaves the originals', async () => {
    // A database from before updates were numbered.
    await db.exec(migrations[0].sql);
    await db.exec(String.raw`
      INSERT INTO posts (slug, title, kind, body, created_at) VALUES
        ('ring-your-mum', 'Ring your mum', 'do', E'She worries.\n\nToday.', '2026-01-02'),
        ('quiet', 'Say nothing', 'do', '', '2026-01-03'),
        ('a-suit', 'A suit', 'have', 'One that "fits".', '2026-01-04');
    `);
    expect(await waiting(db)).toEqual(migrations.map(({ name }) => name));
    await migrate(db);
    expect(await waiting(db)).toEqual([]);
    expect(await migrate(db)).toEqual([]);

    const articles = await db.query(
      `SELECT slug, status, content, reading_minutes AS minutes,
         to_char(published_at, 'YYYY-MM-DD') AS date FROM articles ORDER BY id`,
    );
    const paragraph = (text: string) => ({
      type: 'paragraph',
      content: [{ type: 'text', text }],
    });
    expect(articles).toEqual([
      {
        slug: 'ring-your-mum',
        status: 'published',
        content: {
          type: 'doc',
          content: [paragraph('She worries.'), paragraph('Today.')],
        },
        minutes: 1,
        date: '2026-01-02',
      },
      expect.objectContaining({
        slug: 'quiet',
        content: { type: 'doc', content: [] },
      }),
    ]);
    expect(await db.query('SELECT slug, reason FROM products')).toEqual([
      { slug: 'a-suit', reason: 'One that "fits".' },
    ]);
    expect(await db.query('SELECT 1 FROM posts')).toHaveLength(3);
  });

  it('leaves everything alone if an update fails', async () => {
    await migrate(db, 1);
    migrations.push({ name: 'broken', sql: 'SELECT nonsense' });
    try {
      await expect(migrate(db)).rejects.toThrow();
    } finally {
      migrations.pop();
    }
    expect(await waiting(db)).toEqual(
      migrations.slice(1).map(({ name }) => name),
    );
  });
});
