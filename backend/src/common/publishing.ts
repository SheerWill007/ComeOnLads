import { z } from 'zod';
import type { Queries } from '../database/database.js';
import { freeSlug } from './slug.js';
import { found, insert, update } from './sql.js';

export const line = (max: number) => z.string().trim().max(max).default('');
export const imageId = z.uuid().nullable().default(null);

/** The fields that articles, products and collections share. */
export const publishing = {
  slug: line(120),
  status: z.enum(['draft', 'published']).default('draft'),
  /** A date still to come means it's scheduled. Empty means now. */
  publishedAt: z.iso.datetime({ offset: true }).nullable().default(null),
  featured: z.boolean().default(false),
  seoTitle: line(120),
  seoDescription: line(320),
  socialImageId: imageId,
};
const schema = z.object(publishing);
export type Publishing = z.infer<typeof schema>;

export type Kind = 'articles' | 'products' | 'collections';

/**
 * The one rule for what visitors may see. Every public query goes through it.
 * With drafts allowed, it lets everything through: that is for the owner only.
 */
export const visible = (alias: string, drafts = false) =>
  drafts
    ? 'true'
    : `(${alias}.status = 'published' AND ${alias}.published_at <= now())`;

/** The same fields, on their way out to the editing screens. */
export const publishingColumns = (alias: string) => `
  ${alias}.slug, ${alias}.status, ${alias}.published_at AS "publishedAt",
  ${alias}.featured_position IS NOT NULL AS featured,
  ${alias}.seo_title AS "seoTitle",
  ${alias}.seo_description AS "seoDescription",
  ${alias}.social_image_id AS "socialImageId",
  ${alias}.updated_at AS "updatedAt"`;

/** What a page needs for its title, description and sharing picture. */
export const seoColumns = (alias: string) => `
  ${alias}.seo_title AS "seoTitle",
  ${alias}.seo_description AS "seoDescription",
  ${alias}.social_image_id AS "socialImageId"`;

const OWNER_COLUMN = {
  articles: 'article_id',
  products: 'product_id',
  collections: 'collection_id',
} satisfies Record<Kind, string>;

/** Creates or updates one article, product or collection, and returns its id. */
export async function savePublishable(
  db: Queries,
  kind: Kind,
  id: number | undefined,
  name: string,
  input: Publishing,
  values: Record<string, unknown>,
) {
  const before = id
    ? found(
        await db.query<{
          slug: string;
          publishedAt: Date | null;
          featuredPosition: number | null;
        }>(
          `SELECT slug, published_at AS "publishedAt",
             featured_position AS "featuredPosition"
           FROM ${kind} WHERE id = $1`,
          [id],
        ),
      )
    : undefined;
  const slug = await freeSlug(db, kind, input.slug || name, id);
  const row = {
    ...values,
    slug,
    status: input.status,
    published_at:
      input.publishedAt ??
      (input.status === 'published' ? new Date().toISOString() : null),
    featured_position: input.featured
      ? (before?.featuredPosition ?? (await nextFeatured(db, kind)))
      : null,
    seo_title: input.seoTitle,
    seo_description: input.seoDescription,
    social_image_id: input.socialImageId,
    updated_at: new Date().toISOString(),
  };

  // Whatever lives at an address now matters more than what used to.
  await db.query('DELETE FROM old_addresses WHERE kind = $1 AND slug = $2', [
    kind,
    slug,
  ]);
  if (!id || !before) return insert(db, kind, row);
  await update(db, kind, id, row);
  if (before.publishedAt && before.slug !== slug) {
    await db.query(
      `INSERT INTO old_addresses (kind, slug, ${OWNER_COLUMN[kind]})
       VALUES ($1, $2, $3)
       ON CONFLICT (kind, slug) DO UPDATE SET article_id = excluded.article_id,
         product_id = excluded.product_id, collection_id = excluded.collection_id`,
      [kind, before.slug, id],
    );
  }
  return id;
}

async function nextFeatured(db: Queries, kind: Kind) {
  const [{ next }] = await db.query<{ next: number }>(
    `SELECT COALESCE(max(featured_position), 0) + 1 AS next FROM ${kind}`,
  );
  return next;
}

/** The id of whatever used to have this address. */
export async function movedId(db: Queries, kind: Kind, slug: string) {
  const [row] = await db.query<{ id: number }>(
    `SELECT ${OWNER_COLUMN[kind]} AS id FROM old_addresses
     WHERE kind = $1 AND slug = $2`,
    [kind, slug],
  );
  return row?.id;
}
