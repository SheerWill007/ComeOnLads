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
import { postSchema, type PostInput } from './post.schema.js';
import { PostsService } from './posts.service.js';

@Controller('posts')
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Get()
  list() {
    return this.posts.list();
  }

  @Get(':slug')
  get(@Param('slug') slug: string) {
    return this.posts.get(slug);
  }

  @Post()
  @UseGuards(OwnerGuard)
  create(@Body({ schema: postSchema }) input: PostInput) {
    return this.posts.create(input);
  }

  @Put(':slug')
  @UseGuards(OwnerGuard)
  update(
    @Param('slug') slug: string,
    @Body({ schema: postSchema }) input: PostInput,
  ) {
    return this.posts.update(slug, input);
  }

  @Delete(':slug')
  @HttpCode(204)
  @UseGuards(OwnerGuard)
  remove(@Param('slug') slug: string) {
    return this.posts.remove(slug);
  }
}
