import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
  Post,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { OwnerGuard } from '../auth/owner.guard.js';
import { ImagesService } from './images.service.js';

@Controller('images')
export class ImagesController {
  constructor(private readonly images: ImagesService) {}

  @Post()
  @UseGuards(OwnerGuard)
  save(@Body() data: unknown) {
    return this.images.save(data);
  }

  // A photo never changes once saved, so browsers and Vercel can keep it.
  @Get(':id')
  @Header(
    'Cache-Control',
    'public, max-age=31536000, s-maxage=31536000, immutable',
  )
  @Header('X-Content-Type-Options', 'nosniff')
  async get(@Param('id', ParseUUIDPipe) id: string) {
    const { type, data } = await this.images.get(id);
    return new StreamableFile(data, { type, length: data.length });
  }
}
