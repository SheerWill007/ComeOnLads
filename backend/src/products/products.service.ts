import { ConflictException, Injectable } from '@nestjs/common';
import { articleSummary } from '../articles/article-summary.js';
import {
  movedId,
  publishingColumns,
  savePublishable,
  seoColumns,
  visible,
} from '../common/publishing.js';
import { found, imageJson, insertRows, remove } from '../common/sql.js';
import { Database } from '../database/database.js';
import { productCard } from './product-cards.js';
import type { ProductInput } from './product.schema.js';

@Injectable()
export class ProductsService {
  constructor(private readonly db: Database) {}

  list(category?: string) {
    return this.db.query(
      `SELECT ${productCard('p')} FROM products p
       LEFT JOIN product_categories c ON c.id = p.category_id
       WHERE ${visible('p')} AND ($1::text IS NULL OR c.slug = $1)
       ORDER BY c.position NULLS LAST, p.featured_position NULLS LAST, p.name`,
      [category ?? null],
    );
  }

  /** Everything on a product's own page, or where it has moved to. */
  async read(slug: string) {
    const [product] = await this.db.query<{ id: number }>(
      `SELECT ${productCard('p')}, ${seoColumns('p')} FROM products p
       WHERE p.slug = $1 AND ${visible('p')}`,
      [slug],
    );
    if (!product) {
      const id = await movedId(this.db, 'products', slug);
      const moved = found(
        await this.db.query<{ slug: string }>(
          `SELECT slug FROM products p WHERE id = $1 AND ${visible('p')}`,
          [id ?? null],
        ),
      );
      return { movedTo: `/products/${moved.slug}` };
    }
    const [articles, collections] = await Promise.all([
      this.db.query(
        `SELECT ${articleSummary('a')} FROM articles a
         JOIN article_products u ON u.article_id = a.id
         WHERE u.product_id = $1 AND ${visible('a')}
         ORDER BY a.published_at DESC LIMIT 6`,
        [product.id],
      ),
      this.db.query(
        `SELECT c.slug, c.title FROM collections c
         JOIN collection_products u ON u.collection_id = c.id
         WHERE u.product_id = $1 AND ${visible('c')} ORDER BY c.title`,
        [product.id],
      ),
    ]);
    return { ...product, articles, collections };
  }

  listAll() {
    return this.db.query(
      `SELECT p.id, p.name, p.slug, p.status, p.published_at AS "publishedAt",
         p.updated_at AS "updatedAt", p.category_id AS "categoryId",
         p.featured_position AS "featuredPosition", p.merchant, p.url,
         ${imageJson('p.image_id')} AS image
       FROM products p ORDER BY p.updated_at DESC, p.id DESC`,
    );
  }

  async edit(id: number) {
    const product = found(
      await this.db.query<object>(
        `SELECT p.id, p.name, p.summary, p.reason, p.features,
           p.category_id AS "categoryId", p.image_id AS "imageId",
           p.merchant, p.url, p.is_affiliate AS "isAffiliate",
           p.price::text AS price, p.currency,
           to_char(p.price_checked_on, 'YYYY-MM-DD') AS "priceCheckedOn",
           ${publishingColumns('p')},
           COALESCE((
             SELECT json_agg(
               json_build_object('productId', a.alternative_id, 'tier', a.tier)
               ORDER BY a.position
             ) FROM product_alternatives a WHERE a.product_id = p.id
           ), '[]') AS alternatives
         FROM products p WHERE p.id = $1`,
        [id],
      ),
    );
    return { ...product, usedIn: await this.usedIn(id) };
  }

  save(input: ProductInput, id?: number) {
    return this.db.transaction(async (tx) => {
      const saved = await savePublishable(
        tx,
        'products',
        id,
        input.name,
        input,
        {
          name: input.name,
          summary: input.summary,
          reason: input.reason,
          features: input.features,
          category_id: input.categoryId,
          image_id: input.imageId,
          merchant: input.merchant,
          url: input.url,
          is_affiliate: input.isAffiliate,
          price: input.price,
          currency: input.currency,
          price_checked_on: input.price ? input.priceCheckedOn : null,
        },
      );
      await tx.query('DELETE FROM product_alternatives WHERE product_id = $1', [
        saved,
      ]);
      await insertRows(
        tx,
        'product_alternatives',
        input.alternatives
          .filter(({ productId }) => productId !== saved)
          .map(({ productId, tier }, position) => ({
            product_id: saved,
            alternative_id: productId,
            tier,
            position,
          })),
      );
      return { id: saved };
    });
  }

  async remove(id: number) {
    const used = await this.usedIn(id);
    if (used.length) {
      throw new ConflictException(
        `It's still used in ${used.map(({ title }) => `“${title}”`).join(', ')}. Take it out of there first`,
      );
    }
    await remove(this.db, 'products', id);
  }

  private usedIn(id: number) {
    return this.db.query<{ kind: string; id: number; title: string }>(
      `SELECT 'articles' AS kind, a.id, a.title FROM articles a
         JOIN article_products u ON u.article_id = a.id WHERE u.product_id = $1
       UNION ALL
       SELECT 'collections', c.id, c.title FROM collections c
         JOIN collection_products u ON u.collection_id = c.id WHERE u.product_id = $1
       ORDER BY 3`,
      [id],
    );
  }
}
