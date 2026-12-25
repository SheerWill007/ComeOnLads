import { visible } from '../common/publishing.js';
import { imageJson, labelJson } from '../common/sql.js';
import type { Queries } from '../database/database.js';

export interface ProductCard {
  id: number;
  slug: string;
  name: string;
}

/**
 * A product as it appears anywhere on the site. Articles, collections and the
 * homepage all read it from here, so an edit shows everywhere at once.
 */
export const productCard = (p: string, drafts = false) => `
  ${p}.id, ${p}.slug, ${p}.name, ${p}.summary, ${p}.reason, ${p}.features,
  ${imageJson(`${p}.image_id`)} AS image,
  ${labelJson('product_categories', `${p}.category_id`)} AS category,
  ${p}.merchant, ${p}.url, ${p}.is_affiliate AS "isAffiliate",
  ${p}.price::text AS price, ${p}.currency,
  to_char(${p}.price_checked_on, 'YYYY-MM-DD') AS "priceCheckedOn",
  ${visible(p)} AS "isPublic",
  COALESCE((
    SELECT json_agg(json_build_object(
      'tier', a.tier, 'id', alt.id, 'slug', alt.slug, 'name', alt.name,
      'summary', alt.summary, 'image', ${imageJson('alt.image_id')},
      'merchant', alt.merchant, 'url', alt.url,
      'isAffiliate', alt.is_affiliate,
      'price', alt.price::text, 'currency', alt.currency
    ) ORDER BY array_position(ARRAY['budget', 'mid-range', 'premium'], a.tier), a.position)
    FROM product_alternatives a JOIN products alt ON alt.id = a.alternative_id
    WHERE a.product_id = ${p}.id AND ${visible('alt', drafts)}
  ), '[]') AS alternatives`;

export const productCards = (db: Queries, ids: number[], drafts = false) =>
  db.query<ProductCard>(
    `SELECT ${productCard('p', drafts)} FROM products p
     WHERE p.id = ANY($1::int[]) AND ${visible('p', drafts)}`,
    [ids],
  );
