import carryOverPosts from './003-carry-over-posts.js';
import firstTables from './001-first-tables.js';
import publishing from './002-publishing.js';
import drawings from './004-drawings.js';

/**
 * Every change to the database, oldest first. Never edit one that has been
 * used: add another file and list it here.
 */
export const migrations = [
  { name: '001-first-tables', sql: firstTables },
  { name: '002-publishing', sql: publishing },
  { name: '003-carry-over-posts', sql: carryOverPosts },
  { name: '004-drawings', sql: drawings },
];
