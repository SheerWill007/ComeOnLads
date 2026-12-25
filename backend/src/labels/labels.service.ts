import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { visible } from '../common/publishing.js';
import { freeSlug, slugify } from '../common/slug.js';
import { imageJson, insert, remove, update } from '../common/sql.js';
import { Database } from '../database/database.js';
import type { LabelInput } from './label.schema.js';

/**
 * Sections (Journal, Buying Guides…), article categories, product categories
 * and tags. They're all a name with an address, so they share this code.
 * `uses` is the table and column that point at each one.
 */
const KINDS = {
  types: { table: 'content_types', uses: ['articles', 'type_id'] },
  categories: { table: 'categories', uses: ['articles', 'category_id'] },
  'product-categories': {
    table: 'product_categories',
    uses: ['products', 'category_id'],
  },
} as const;
type Kind = keyof typeof KINDS;

/** Addresses at the top of the site that belong to a page already. */
const RESERVED = new Set([
  'admin', 'affiliate-disclosure', 'api', 'collections', 'do', 'essentials',
  'have', 'login', 'posts', 'products', 'search', 'sorted', 'tags', 'topics',
]); // prettier-ignore

@Injectable()
export class LabelsService {
  constructor(private readonly db: Database) {}

  /** What visitors can browse by, with how much is published in each. */
  async browse() {
    const [types, categories, productCategories] = await Promise.all([
      this.all('types'),
      this.all('categories'),
      this.all('product-categories'),
    ]);
    return { types, categories, productCategories };
  }

  /** For the owner: the same lists counting drafts too, and the tags. */
  async manage() {
    const [types, categories, productCategories, tags] = await Promise.all([
      this.all('types', true),
      this.all('categories', true),
      this.all('product-categories', true),
      this.db.query(
        `SELECT t.id, t.slug, t.name,
           (SELECT count(*)::int FROM article_tags j WHERE j.tag_id = t.id) AS count
         FROM tags t ORDER BY t.name`,
      ),
    ]);
    return { types, categories, productCategories, tags };
  }

  async tag(slug: string) {
    const [tag] = await this.db.query(
      'SELECT slug, name FROM tags WHERE slug = $1',
      [slug],
    );
    if (!tag) throw new NotFoundException('No such tag');
    return tag;
  }

  async save(kind: string, input: LabelInput, id?: number) {
    if (kind === 'tags') return this.saveTag(input.name, id);
    const { table } = this.kind(kind);
    const wanted = slugify(input.slug || input.name);
    if (kind === 'types' && RESERVED.has(wanted)) {
      throw new BadRequestException(
        `/${wanted} is already a page on the site. Choose another address`,
      );
    }
    const values = {
      name: input.name,
      slug: await freeSlug(this.db, table, wanted, id),
      description: input.description,
      image_id: input.imageId,
      ...(kind === 'types' && { in_menu: input.inMenu }),
    };
    if (id) {
      await update(this.db, table, id, values);
      return { id };
    }
    const [{ next }] = await this.db.query<{ next: number }>(
      `SELECT COALESCE(max(position), 0) + 1 AS next FROM ${table}`,
    );
    return { id: await insert(this.db, table, { ...values, position: next }) };
  }

  async order(kind: string, ids: number[]) {
    await this.db.query(
      `UPDATE ${this.kind(kind).table}
       SET position = COALESCE(array_position($1::int[], id), position)`,
      [ids],
    );
  }

  async remove(kind: string, id: number) {
    if (kind === 'tags') return remove(this.db, 'tags', id);
    if (kind === 'types') {
      const [{ count }] = await this.db.query<{ count: number }>(
        'SELECT count(*)::int AS count FROM articles WHERE type_id = $1',
        [id],
      );
      if (count) {
        throw new ConflictException(
          `It still has ${count} ${count === 1 ? 'article' : 'articles'}. Move or delete them first`,
        );
      }
    }
    await remove(this.db, this.kind(kind).table, id);
  }

  private async saveTag(name: string, id?: number) {
    const values = { name, slug: await freeSlug(this.db, 'tags', name, id) };
    if (!id) return { id: await insert(this.db, 'tags', values) };
    await update(this.db, 'tags', id, values);
    return { id };
  }

  private kind(name: string) {
    if (!Object.hasOwn(KINDS, name))
      throw new NotFoundException('Nothing here');
    return KINDS[name as Kind];
  }

  private all(name: Kind, drafts = false) {
    const {
      table,
      uses: [user, column],
    } = KINDS[name];
    return this.db.query<{ slug: string; count: number }>(
      `SELECT l.id, l.slug, l.name, l.description, l.image_id AS "imageId",
         ${imageJson('l.image_id')} AS image,
         ${name === 'types' ? 'l.in_menu AS "inMenu",' : ''}
         (SELECT count(*)::int FROM ${user} u
          WHERE u.${column} = l.id AND ${visible('u', drafts)}) AS count
       FROM ${table} l ORDER BY l.position, l.id`,
    );
  }
}
