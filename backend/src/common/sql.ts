import { NotFoundException } from '@nestjs/common';
import type { Queries } from '../database/database.js';

/** Column names and values. The names come from our code, never from a request. */
type Values = Record<string, unknown>;

export async function insert(db: Queries, table: string, values: Values) {
  const names = Object.keys(values);
  const [{ id }] = await db.query<{ id: number }>(
    `INSERT INTO ${table} (${names.join(', ')})
     VALUES (${names.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING id`,
    Object.values(values),
  );
  return id;
}

export async function update(
  db: Queries,
  table: string,
  id: number,
  values: Values,
) {
  const names = Object.keys(values);
  found(
    await db.query(
      `UPDATE ${table} SET ${names.map((name, i) => `${name} = $${i + 2}`).join(', ')}
       WHERE id = $1 RETURNING id`,
      [id, ...Object.values(values)],
    ),
  );
}

export async function remove(db: Queries, table: string, id: number) {
  found(
    await db.query(`DELETE FROM ${table} WHERE id = $1 RETURNING id`, [id]),
  );
}

export function found<Row>([row]: Row[]) {
  if (!row) throw new NotFoundException('Nothing here');
  return row;
}

/** A photo's details, for the column that holds its id. */
export const imageJson = (column: string) => `(
  SELECT json_build_object(
    'id', i.id, 'alt', i.alt, 'width', i.width, 'height', i.height
  ) FROM images i WHERE i.id = ${column}
)`;

/** A category's or section's name and address, for the column that holds its id. */
export const labelJson = (table: string, column: string) => `(
  SELECT json_build_object('slug', l.slug, 'name', l.name)
  FROM ${table} l WHERE l.id = ${column}
)`;

export async function insertRows(db: Queries, table: string, rows: Values[]) {
  if (!rows.length) return;
  const names = Object.keys(rows[0]);
  const places = rows.map(
    (_, row) =>
      `(${names.map((_, i) => `$${row * names.length + i + 1}`).join(', ')})`,
  );
  await db.query(
    `INSERT INTO ${table} (${names.join(', ')}) VALUES ${places.join(', ')}
     ON CONFLICT DO NOTHING`,
    rows.flatMap((row) => Object.values(row)),
  );
}
