// Run with "npm run db:migrate" to update the database in DATABASE_URL.
import { loadEnv } from './load-env.js';
import { migrate } from './database/migrate.js';
import { openHosted, openLocal } from './database/open.js';

loadEnv();
const url = process.env.DATABASE_URL;
const db = url ? openHosted(url) : await openLocal();
try {
  console.log(
    `Database: ${url ? new URL(url).hostname : 'the built-in one on this computer'}`,
  );
  const updates = await migrate(db);
  console.log(
    updates.length ? `Added: ${updates.join(', ')}` : 'Already up to date.',
  );
} finally {
  await db.close();
}
