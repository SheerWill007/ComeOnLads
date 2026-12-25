import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { OwnerGuard } from '../auth/owner.guard.js';
import { Id } from '../common/id.pipe.js';
import { collectionSchema, type CollectionInput } from './collection.schema.js';
import { CollectionsService } from './collections.service.js';

@Controller('collections')
export class CollectionsController {
  constructor(private readonly collections: CollectionsService) {}

  @Get()
  list() {
    return this.collections.list();
  }

  @Get(':slug')
  read(@Param('slug') slug: string) {
    return this.collections.read(slug);
  }
}

@Controller('admin/collections')
@UseGuards(OwnerGuard)
export class ManageCollectionsController {
  constructor(private readonly collections: CollectionsService) {}

  @Get()
  list() {
    return this.collections.listAll();
  }

  @Get(':id')
  edit(@Id() id: number) {
    return this.collections.edit(id);
  }

  @Get(':id/preview')
  preview(@Id() id: number) {
    return this.collections.preview(id);
  }

  @Post()
  create(@Body({ schema: collectionSchema }) input: CollectionInput) {
    return this.collections.save(input);
  }

  @Put(':id')
  update(
    @Id() id: number,
    @Body({ schema: collectionSchema }) input: CollectionInput,
  ) {
    return this.collections.save(input, id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Id() id: number) {
    return this.collections.remove(id);
  }
}
