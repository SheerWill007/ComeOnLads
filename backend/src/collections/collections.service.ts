import { Injectable } from '@nestjs/common';
import {
  movedId,
  publishingColumns,
  savePublishable,
  seoColumns,
  visible,
} from '../common/publishing.js';
import { found, imageJson, insertRows, remove } from '../common/sql.js';
import { Database } from '../database/database.js';
import { productCard } from '../products/product-cards.js';
import { collectionSummary } from './collection-summary.js';
import type { CollectionInput } from './collection.schema.js';

@Injectable()
export class CollectionsService {
  constructor(private readonly db: Database) {}

  list() {
    return this.db.query(
      `SELECT ${collectionSummary('c')} FROM collections c
       WHERE ${visible('c')}
       ORDER BY c.featured_position NULLS LAST, c.published_at DESC`,
    );
  }

  /** Everything on a collection's page, or where it has moved to. */
  async read(slug: string) {
    const [{ id } = { id: undefined }] = await this.db.query<{ id?: number }>(
      `SELECT id FROM collections c WHERE slug = $1 AND ${visible('c')}`,
      [slug],
    );
    if (id) return this.page(id, false);

    const moved = found(
      await this.db.query<{ slug: string }>(
        `SELECT slug FROM collections c WHERE id = $1 AND ${visible('c')}`,
        [(await movedId(this.db, 'collections', slug)) ?? null],
      ),
    );
    return { movedTo: `/collections/${moved.slug}` };
  }

  /** The page as it will look, whether or not it's published. */
  preview(id: number) {
    return this.page(id, true);
  }

  private async page(id: number, drafts: boolean) {
    const collection = found(
      await this.db.query<object>(
        `SELECT ${collectionSummary('c')}, c.intro, ${seoColumns('c')}
         FROM collections c WHERE c.id = $1`,
        [id],
      ),
    );
    const products = await this.db.query(
      `SELECT ${productCard('p', drafts)}, u.note FROM products p
       JOIN collection_products u ON u.product_id = p.id
       WHERE u.collection_id = $1 AND ${visible('p', drafts)}
       ORDER BY u.position`,
      [id],
    );
    return { ...collection, products };
  }

  listAll() {
    return this.db.query(
      `SELECT c.id, c.title, c.slug, c.status, c.published_at AS "publishedAt",
         c.updated_at AS "updatedAt",
         c.featured_position AS "featuredPosition",
         ${imageJson('c.image_id')} AS image
       FROM collections c ORDER BY c.updated_at DESC, c.id DESC`,
    );
  }

  async edit(id: number) {
    return found(
      await this.db.query(
        `SELECT c.id, c.title, c.summary, c.intro, c.image_id AS "imageId",
           ${publishingColumns('c')},
           COALESCE((
             SELECT json_agg(
               json_build_object('productId', u.product_id, 'note', u.note)
               ORDER BY u.position
             ) FROM collection_products u WHERE u.collection_id = c.id
           ), '[]') AS products
         FROM collections c WHERE c.id = $1`,
        [id],
      ),
    );
  }

  save(input: CollectionInput, id?: number) {
    return this.db.transaction(async (tx) => {
      const saved = await savePublishable(
        tx,
        'collections',
        id,
        input.title,
        input,
        {
          title: input.title,
          summary: input.summary,
          intro: input.intro,
          image_id: input.imageId,
        },
      );
      await tx.query(
        'DELETE FROM collection_products WHERE collection_id = $1',
        [saved],
      );
      await insertRows(
        tx,
        'collection_products',
        input.products.map(({ productId, note }, position) => ({
          collection_id: saved,
          product_id: productId,
          note,
          position,
        })),
      );
      return { id: saved };
    });
  }

  remove(id: number) {
    return remove(this.db, 'collections', id);
  }
}
