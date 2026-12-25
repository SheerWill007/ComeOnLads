import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import type { z } from 'zod';
import { OwnerGuard } from '../auth/owner.guard.js';
import { orderSchema } from '../labels/label.schema.js';
import { homeSchema, siteSchema, type Home, type Site } from './home.schema.js';
import { HomeService } from './home.service.js';

@Controller()
export class HomeController {
  constructor(private readonly home: HomeService) {}

  /** Settings that belong to the whole site. */
  @Get('site')
  site() {
    return this.home.site();
  }

  @Put('site')
  @UseGuards(OwnerGuard)
  saveSite(@Body({ schema: siteSchema }) site: Site) {
    return this.home.saveSite(site);
  }

  @Get('home')
  page() {
    return this.home.page();
  }

  @Get('admin/home')
  @UseGuards(OwnerGuard)
  sections() {
    return this.home.sections();
  }

  @Put('admin/home')
  @UseGuards(OwnerGuard)
  saveSections(@Body({ schema: homeSchema }) home: Home) {
    return this.home.saveSections(home);
  }

  @Put('admin/featured/:kind')
  @HttpCode(204)
  @UseGuards(OwnerGuard)
  feature(
    @Param('kind') kind: string,
    @Body({ schema: orderSchema }) { ids }: z.infer<typeof orderSchema>,
  ) {
    return this.home.feature(kind, ids);
  }
}
