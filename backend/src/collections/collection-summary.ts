import { visible } from '../common/publishing.js';
import { imageJson } from '../common/sql.js';

/**
 * A collection as it appears in lists and search results. Without a picture of
 * its own, it borrows its first product's.
 */
export const collectionSummary = (c: string) => `
  ${c}.id, ${c}.slug, ${c}.title, ${c}.summary,
  COALESCE(${imageJson(`${c}.image_id`)}, (
    SELECT ${imageJson('p.image_id')} FROM collection_products u
    JOIN products p ON p.id = u.product_id
    WHERE u.collection_id = ${c}.id AND p.image_id IS NOT NULL AND ${visible('p')}
    ORDER BY u.position LIMIT 1
  )) AS image,
  (
    SELECT count(*)::int FROM collection_products u
    JOIN products p ON p.id = u.product_id
    WHERE u.collection_id = ${c}.id AND ${visible('p')}
  ) AS "productCount"`;
