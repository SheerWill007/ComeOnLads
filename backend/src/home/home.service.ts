import { Injectable, NotFoundException } from '@nestjs/common';
import { articleSummary } from '../articles/article-summary.js';
import { collectionSummary } from '../collections/collection-summary.js';
import { visible } from '../common/publishing.js';
import { found, insertRows } from '../common/sql.js';
import { Database } from '../database/database.js';
import { LabelsService } from '../labels/labels.service.js';
import { productCard } from '../products/product-cards.js';
import type { Home, HomeSection, Site } from './home.schema.js';

const SITE = `hero_image_id AS "heroImageId", hero_title AS "heroTitle",
  hero_line AS "heroLine", hero_text AS "heroText", author, disclosure`;

@Injectable()
export class HomeService {
  constructor(
    private readonly db: Database,
    private readonly labels: LabelsService,
  ) {}

  async site() {
    return found(await this.db.query<Site>(`SELECT ${SITE} FROM site`));
  }

  async saveSite(site: Site) {
    return found(
      await this.db.query<Site>(
        `UPDATE site SET hero_image_id = $1, hero_title = $2, hero_line = $3,
           hero_text = $4, author = $5, disclosure = $6 RETURNING ${SITE}`,
        [
          site.heroImageId,
          site.heroTitle,
          site.heroLine,
          site.heroText,
          site.author,
          site.disclosure,
        ],
      ),
    );
  }

  sections() {
    return this.db.query<HomeSection & { id: number }>(
      `SELECT id, kind, type_id AS "typeId", heading, intro, visible
       FROM home_sections ORDER BY position`,
    );
  }

  async saveSections({ sections }: Home) {
    await this.db.transaction(async (tx) => {
      await tx.query('DELETE FROM home_sections');
      await insertRows(
        tx,
        'home_sections',
        sections.map(({ kind, typeId, heading, intro, visible }, position) => ({
          kind,
          type_id: typeId,
          heading,
          intro,
          visible,
          position,
        })),
      );
    });
    return this.sections();
  }

  /** Sets what is featured, and in what order. Everything else stops being. */
  async feature(kind: string, ids: number[]) {
    if (!['articles', 'products', 'collections'].includes(kind)) {
      throw new NotFoundException('Nothing here');
    }
    await this.db.query(
      `UPDATE ${kind} SET featured_position = array_position($1::int[], id)`,
      [ids],
    );
  }

  /** The homepage, filled in. Parts with nothing published are left out. */
  async page() {
    const sections = (await this.sections()).filter((each) => each.visible);
    const filled = await Promise.all(
      sections.map(async (section) => ({
        ...section,
        ...(await this.fill(section, sections)),
      })),
    );
    return filled.filter(
      ({ items }: { items?: unknown[] }) => !items || items.length > 0,
    );
  }

  private async fill({ kind, typeId }: HomeSection, all: HomeSection[]) {
    switch (kind) {
      case 'featured-articles':
        return {
          items: await this.articles(
            'a.featured_position IS NOT NULL',
            'a.featured_position',
            5,
          ),
        };
      case 'latest-articles': {
        // No need to show the featured ones twice.
        const featured = all.some((each) => each.kind === 'featured-articles');
        return {
          items: await this.articles(
            featured ? 'a.featured_position IS NULL' : 'true',
            'a.published_at DESC',
            6,
          ),
        };
      }
      case 'articles-of-type': {
        const [type] = await this.db.query(
          'SELECT slug, name FROM content_types WHERE id = $1',
          [typeId],
        );
        return {
          type,
          items: await this.articles(
            'a.type_id = $1',
            'a.published_at DESC',
            4,
            [typeId],
          ),
        };
      }
      case 'featured-products':
        return {
          items: await this.db.query(
            `SELECT ${productCard('p')} FROM products p
             WHERE p.featured_position IS NOT NULL AND ${visible('p')}
             ORDER BY p.featured_position LIMIT 8`,
          ),
        };
      case 'collections':
        return {
          items: await this.db.query(
            `SELECT ${collectionSummary('c')} FROM collections c
             WHERE ${visible('c')}
             ORDER BY c.featured_position NULLS LAST, c.published_at DESC LIMIT 4`,
          ),
        };
      case 'categories': {
        const { categories } = await this.labels.browse();
        return { items: categories.filter(({ count }) => count > 0) };
      }
      default:
        return {};
    }
  }

  private articles(
    where: string,
    order: string,
    limit: number,
    params: unknown[] = [],
  ) {
    return this.db.query(
      `SELECT ${articleSummary('a')} FROM articles a
       WHERE ${where} AND ${visible('a')} ORDER BY ${order} LIMIT ${limit}`,
      params,
    );
  }
}
