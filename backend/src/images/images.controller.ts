import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { OwnerGuard } from '../auth/owner.guard.js';
import { ImagesService } from './images.service.js';

const side = z.coerce.number().int().min(1).max(20_000).optional();
const sizeSchema = z.object({ width: side, height: side });
const altSchema = z.object({ alt: z.string().trim().max(300) });

@Controller('images')
export class ImagesController {
  constructor(private readonly images: ImagesService) {}

  @Post()
  @UseGuards(OwnerGuard)
  save(
    @Body() data: unknown,
    @Query({ schema: sizeSchema }) size: z.infer<typeof sizeSchema>,
  ) {
    return this.images.save(data, size);
  }

  /** A smaller copy, or the pen drawing made from the photo. */
  @Put([':id/small', ':id/drawing', ':id/drawing-small'])
  @HttpCode(204)
  @UseGuards(OwnerGuard)
  saveCopy(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() { path }: Request,
    @Body() data: unknown,
  ) {
    return this.images.saveCopy(id, path.split('/').at(-1)!, data);
  }

  @Get(':id/details')
  @UseGuards(OwnerGuard)
  details(@Param('id', ParseUUIDPipe) id: string) {
    return this.images.details(id);
  }

  /** What the photo shows, for people who can't see it. */
  @Put(':id/details')
  @HttpCode(204)
  @UseGuards(OwnerGuard)
  describe(
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: altSchema }) { alt }: z.infer<typeof altSchema>,
  ) {
    return this.images.describe(id, alt);
  }

  @Get([':id', ':id/:size'])
  @Header('X-Content-Type-Options', 'nosniff')
  async get(
    @Param('id', ParseUUIDPipe) id: string,
    @Res({ passthrough: true }) res: Response,
    @Param('size') size?: string,
  ) {
    const { type, data, exact } = await this.images.get(id, size);
    // A photo never changes once saved, so browsers and Vercel can keep it. If
    // something else had to stand in for the one asked for, they shouldn't.
    res.set(
      'Cache-Control',
      exact
        ? 'public, max-age=31536000, s-maxage=31536000, immutable'
        : 'no-cache',
    );
    return new StreamableFile(data, { type, length: data.length });
  }
}
