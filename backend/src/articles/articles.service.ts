import { Injectable } from '@nestjs/common';
import {
  movedId,
  publishingColumns,
  savePublishable,
  seoColumns,
  visible,
} from '../common/publishing.js';
import { slugify } from '../common/slug.js';
import { found, imageJson, insertRows, remove } from '../common/sql.js';
import { Database, type Queries } from '../database/database.js';
import { productCards } from '../products/product-cards.js';
import { articleSummary } from './article-summary.js';
import type { ArticleInput, ArticleList } from './article.schema.js';
import { summarise } from './content.js';

const PAGE_SIZE = 12;

const TAGS = `COALESCE((
  SELECT json_agg(json_build_object('slug', t.slug, 'name', t.name) ORDER BY t.name)
  FROM article_tags j JOIN tags t ON t.id = j.tag_id WHERE j.article_id = a.id
), '[]') AS tags`;

@Injectable()
export class ArticlesService {
  constructor(private readonly db: Database) {}

  async list({ type, category, tag, page }: ArticleList) {
    const items = await this.db.query<{ total?: number }>(
      `SELECT ${articleSummary('a')}, count(*) OVER ()::int AS total
       FROM articles a
       WHERE ${visible('a')}
         AND ($1::text IS NULL OR a.type_id = (SELECT id FROM content_types WHERE slug = $1))
         AND ($2::text IS NULL OR a.category_id = (SELECT id FROM categories WHERE slug = $2))
         AND ($3::text IS NULL OR EXISTS (
           SELECT 1 FROM article_tags j JOIN tags t ON t.id = j.tag_id
           WHERE j.article_id = a.id AND t.slug = $3
         ))
       ORDER BY a.published_at DESC, a.id DESC LIMIT $4 OFFSET $5`,
      [
        type ?? null,
        category ?? null,
        tag ?? null,
        PAGE_SIZE,
        (page - 1) * PAGE_SIZE,
      ],
    );
    const total = items[0]?.total ?? 0;
    for (const item of items) delete item.total;
    return { items, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
  }

  /** Everything on an article's page, or where it has moved to. */
  async read(slug: string) {
    const [{ id } = { id: undefined }] = await this.db.query<{ id?: number }>(
      `SELECT id FROM articles a WHERE slug = $1 AND ${visible('a')}`,
      [slug],
    );
    if (id) return this.page(id, false);

    const moved = found(
      await this.db.query<{ slug: string; type: string }>(
        `SELECT a.slug, t.slug AS type FROM articles a
         JOIN content_types t ON t.id = a.type_id
         WHERE a.id = $1 AND ${visible('a')}`,
        [(await movedId(this.db, 'articles', slug)) ?? null],
      ),
    );
    return { movedTo: `/${moved.type}/${moved.slug}` };
  }

  /** The page as it will look, whether or not it's published. */
  preview(id: number) {
    return this.page(id, true);
  }

  private async page(id: number, drafts: boolean) {
    const article = found(
      await this.db.query<{ id: number }>(
        `SELECT ${articleSummary('a')}, a.content, ${TAGS},
           a.updated_at AS "updatedAt", ${seoColumns('a')}
         FROM articles a WHERE a.id = $1`,
        [id],
      ),
    );
    const [products, images, related, more] = await Promise.all([
      this.db
        .query<{ id: number }>(
          'SELECT product_id AS id FROM article_products WHERE article_id = $1',
          [id],
        )
        .then((rows) =>
          productCards(
            this.db,
            rows.map((row) => row.id),
            drafts,
          ),
        ),
      this.db.query(
        `SELECT i.id, i.alt, i.width, i.height FROM images i
         JOIN article_images u ON u.image_id = i.id WHERE u.article_id = $1`,
        [id],
      ),
      this.db.query(
        `SELECT ${articleSummary('a')} FROM articles a
         JOIN article_related r ON r.related_id = a.id
         WHERE r.article_id = $1 AND ${visible('a', drafts)}`,
        [id],
      ),
      this.db.query(
        `SELECT ${articleSummary('a')} FROM articles a, articles this
         WHERE this.id = $1 AND a.id <> $1 AND ${visible('a')}
           AND a.id NOT IN (SELECT related_id FROM article_related WHERE article_id = $1)
         ORDER BY
           (a.category_id IS NOT DISTINCT FROM this.category_id)::int * 2
             + (SELECT count(*) FROM article_tags x JOIN article_tags y USING (tag_id)
                WHERE x.article_id = a.id AND y.article_id = $1)
             + (a.type_id = this.type_id)::int DESC,
           a.published_at DESC
         LIMIT 3`,
        [id],
      ),
    ]);
    return { ...article, products, images, related, more };
  }

  listAll() {
    return this.db.query(
      `SELECT a.id, a.title, a.slug, a.status, a.published_at AS "publishedAt",
         a.updated_at AS "updatedAt", a.type_id AS "typeId",
         a.category_id AS "categoryId",
         a.featured_position AS "featuredPosition",
         ${imageJson('a.image_id')} AS image
       FROM articles a ORDER BY a.updated_at DESC, a.id DESC`,
    );
  }

  async edit(id: number) {
    return found(
      await this.db.query(
        `SELECT a.id, a.title, a.summary, a.author, a.type_id AS "typeId",
           a.category_id AS "categoryId", a.image_id AS "imageId", a.content,
           ${publishingColumns('a')}, ${TAGS}
         FROM articles a WHERE a.id = $1`,
        [id],
      ),
    );
  }

  save(input: ArticleInput, id?: number) {
    const { text, readingMinutes, productIds, imageIds, articleIds } =
      summarise(input.content);
    return this.db.transaction(async (tx) => {
      const saved = await savePublishable(
        tx,
        'articles',
        id,
        input.title,
        input,
        {
          title: input.title,
          summary: input.summary,
          author: input.author,
          type_id: input.typeId,
          category_id: input.categoryId,
          image_id: input.imageId,
          content: JSON.stringify(input.content),
          body_text: text,
          reading_minutes: readingMinutes,
        },
      );
      for (const table of [
        'article_products',
        'article_images',
        'article_related',
        'article_tags',
      ]) {
        await tx.query(`DELETE FROM ${table} WHERE article_id = $1`, [saved]);
      }
      const uses = (column: string, ids: unknown[]) =>
        ids.map((each) => ({ article_id: saved, [column]: each }));
      await insertRows(tx, 'article_products', uses('product_id', productIds));
      await insertRows(tx, 'article_images', uses('image_id', imageIds));
      await insertRows(
        tx,
        'article_tags',
        uses('tag_id', await tagIds(tx, input.tags)),
      );
      // A related article may have been deleted since, which is no reason to
      // refuse to save this one.
      await tx.query(
        `INSERT INTO article_related (article_id, related_id)
         SELECT $1::int, id FROM articles WHERE id = ANY($2::int[]) AND id <> $1`,
        [saved, articleIds],
      );
      return { id: saved };
    });
  }

  remove(id: number) {
    return remove(this.db, 'articles', id);
  }
}

/** Finds the tags with these names, creating any that are new. */
async function tagIds(db: Queries, names: string[]) {
  const ids: number[] = [];
  for (const name of names) {
    const [{ id }] = await db.query<{ id: number }>(
      `INSERT INTO tags (slug, name) VALUES ($1, $2)
       ON CONFLICT (slug) DO UPDATE SET slug = excluded.slug RETURNING id`,
      [slugify(name), name],
    );
    ids.push(id);
  }
  return ids;
}
