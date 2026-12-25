import type { Queries } from '../database/database.js';

export function slugify(title: string) {
  return (
    title
      .normalize('NFKD')
      .replace(/[\u0300-\u036f'’]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 100)
      .replace(/-+$/, '') || 'untitled'
  );
}

/** The first of "name", "name-2", "name-3"… that nothing else in the table has. */
export async function freeSlug(
  db: Queries,
  table: string,
  wanted: string,
  ownId?: number,
) {
  const base = slugify(wanted);
  const taken = await db.query<{ slug: string }>(
    `SELECT slug FROM ${table}
     WHERE (slug = $1 OR slug LIKE $1 || '-%') AND id IS DISTINCT FROM $2`,
    [base, ownId ?? null],
  );
  const used = new Set(taken.map(({ slug }) => slug));
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}
