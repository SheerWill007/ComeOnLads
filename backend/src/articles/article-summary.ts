import { imageJson, labelJson } from '../common/sql.js';

/** An article as it appears in lists, on cards and in search results. */
export const articleSummary = (a: string) => `
  ${a}.id, ${a}.slug, ${a}.title, ${a}.summary, ${a}.author,
  ${a}.reading_minutes AS "readingMinutes",
  ${a}.published_at AS "publishedAt",
  ${labelJson('content_types', `${a}.type_id`)} AS type,
  ${labelJson('categories', `${a}.category_id`)} AS category,
  ${imageJson(`${a}.image_id`)} AS image`;
