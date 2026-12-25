import { Injectable } from '@nestjs/common';
import { articleSummary } from '../articles/article-summary.js';
import { collectionSummary } from '../collections/collection-summary.js';
import { visible } from '../common/publishing.js';
import { Database } from '../database/database.js';
import { productCard } from '../products/product-cards.js';

const LIMIT = 12;

@Injectable()
export class SearchService {
  constructor(private readonly db: Database) {}

  async search(words: string) {
    const query = toQuery(words);
    if (!query) {
      return { articles: [], products: [], collections: [], categories: [] };
    }
    const find = (table: string, columns: string) =>
      this.db.query(
        `SELECT ${columns} FROM ${table} x, to_tsquery('english', $1) q
         WHERE x.search @@ q AND ${visible('x')}
         ORDER BY ts_rank(x.search, q) DESC, x.published_at DESC LIMIT ${LIMIT}`,
        [query],
      );
    const [articles, products, collections, categories] = await Promise.all([
      find('articles', articleSummary('x')),
      find('products', productCard('x')),
      find('collections', collectionSummary('x')),
      this.db.query(
        `SELECT name, path FROM (
           SELECT l.name, '/topics/' || l.slug AS path FROM categories l
           WHERE EXISTS (SELECT 1 FROM articles a WHERE a.category_id = l.id AND ${visible('a')})
           UNION ALL
           SELECT l.name, '/essentials/' || l.slug FROM product_categories l
           WHERE EXISTS (SELECT 1 FROM products p WHERE p.category_id = l.id AND ${visible('p')})
         ) found
         WHERE to_tsvector('english', name) @@ to_tsquery('english', $1)
         ORDER BY name`,
        [query],
      ),
    ]);
    return { articles, products, collections, categories };
  }
}

/**
 * Every word has to appear, and each may be the start of a longer one, so
 * "skin" finds "skincare". Only letters and numbers get through.
 */
export function toQuery(words: string) {
  return (words.normalize('NFKC').match(/[\p{L}\p{N}]+/gu) ?? [])
    .slice(0, 8)
    .map((word) => `${word}:*`)
    .join(' & ');
}
