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
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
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

  /** A smaller copy, for cards and phones. */
  @Put(':id/small')
  @HttpCode(204)
  @UseGuards(OwnerGuard)
  saveSmall(@Param('id', ParseUUIDPipe) id: string, @Body() data: unknown) {
    return this.images.saveSmall(id, data);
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

  // A photo never changes once saved, so browsers and Vercel can keep it.
  @Get([':id', ':id/:size'])
  @Header(
    'Cache-Control',
    'public, max-age=31536000, s-maxage=31536000, immutable',
  )
  @Header('X-Content-Type-Options', 'nosniff')
  async get(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('size') size?: string,
  ) {
    const { type, data } = await this.images.get(id, size === 'small');
    return new StreamableFile(data, { type, length: data.length });
  }
}
