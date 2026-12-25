import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { OwnerGuard } from '../auth/owner.guard.js';
import { Database } from '../database.module.js';

const siteSchema = z.object({ heroImageId: z.uuid().nullable() });
type Site = z.infer<typeof siteSchema>;

/** The settings that belong to the whole site: for now, the big photo up top. */
@Controller('site')
export class SiteController {
  constructor(private readonly db: Database) {}

  @Get()
  async get() {
    const [site] = await this.db.query<Site>(
      'SELECT hero_image_id AS "heroImageId" FROM site',
    );
    return site;
  }

  @Put()
  @UseGuards(OwnerGuard)
  async update(@Body({ schema: siteSchema }) { heroImageId }: Site) {
    const [site] = await this.db.query<Site>(
      'UPDATE site SET hero_image_id = $1 RETURNING hero_image_id AS "heroImageId"',
      [heroImageId],
    );
    return site;
  }
}
