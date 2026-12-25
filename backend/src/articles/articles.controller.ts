import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OwnerGuard } from '../auth/owner.guard.js';
import { Id } from '../common/id.pipe.js';
import {
  articleListSchema,
  articleSchema,
  type ArticleInput,
  type ArticleList,
} from './article.schema.js';
import { ArticlesService } from './articles.service.js';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articles: ArticlesService) {}

  @Get()
  list(@Query({ schema: articleListSchema }) query: ArticleList) {
    return this.articles.list(query);
  }

  @Get(':slug')
  read(@Param('slug') slug: string) {
    return this.articles.read(slug);
  }
}

@Controller('admin/articles')
@UseGuards(OwnerGuard)
export class ManageArticlesController {
  constructor(private readonly articles: ArticlesService) {}

  @Get()
  list() {
    return this.articles.listAll();
  }

  @Get(':id')
  edit(@Id() id: number) {
    return this.articles.edit(id);
  }

  @Get(':id/preview')
  preview(@Id() id: number) {
    return this.articles.preview(id);
  }

  @Post()
  create(@Body({ schema: articleSchema }) input: ArticleInput) {
    return this.articles.save(input);
  }

  @Put(':id')
  update(
    @Id() id: number,
    @Body({ schema: articleSchema }) input: ArticleInput,
  ) {
    return this.articles.save(input, id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Id() id: number) {
    return this.articles.remove(id);
  }
}
