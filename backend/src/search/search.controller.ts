import { Controller, Get, Query } from '@nestjs/common';
import { z } from 'zod';
import { visible } from '../common/publishing.js';
import { Database } from '../database/database.js';
import { SearchService } from './search.service.js';

const searchSchema = z.object({ q: z.string().trim().max(200).default('') });

@Controller()
export class SearchController {
  constructor(
    private readonly searching: SearchService,
    private readonly db: Database,
  ) {}

  @Get('search')
  search(@Query({ schema: searchSchema }) { q }: z.infer<typeof searchSchema>) {
    return this.searching.search(q);
  }

  /** Every public page, for the sitemap that search engines read. */
  @Get('pages')
  pages() {
    return this.db.query(
      `SELECT '/' || t.slug || '/' || a.slug AS path, a.updated_at AS "updatedAt"
         FROM articles a JOIN content_types t ON t.id = a.type_id WHERE ${visible('a')}
       UNION ALL
       SELECT '/products/' || p.slug, p.updated_at FROM products p WHERE ${visible('p')}
       UNION ALL
       SELECT '/collections/' || c.slug, c.updated_at FROM collections c WHERE ${visible('c')}
       UNION ALL
       SELECT '/' || t.slug, max(a.updated_at) FROM content_types t
         JOIN articles a ON a.type_id = t.id WHERE ${visible('a')} GROUP BY t.id
       UNION ALL
       SELECT '/topics/' || l.slug, max(a.updated_at) FROM categories l
         JOIN articles a ON a.category_id = l.id WHERE ${visible('a')} GROUP BY l.id
       UNION ALL
       SELECT '/essentials/' || l.slug, max(p.updated_at) FROM product_categories l
         JOIN products p ON p.category_id = l.id WHERE ${visible('p')} GROUP BY l.id
       ORDER BY 1`,
    );
  }
}
