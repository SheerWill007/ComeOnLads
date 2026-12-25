import { Module } from '@nestjs/common';
import {
  ArticlesController,
  ManageArticlesController,
} from './articles/articles.controller.js';
import { ArticlesService } from './articles/articles.service.js';
import { AuthModule } from './auth/auth.module.js';
import {
  CollectionsController,
  ManageCollectionsController,
} from './collections/collections.controller.js';
import { CollectionsService } from './collections/collections.service.js';
import { HomeController } from './home/home.controller.js';
import { HomeService } from './home/home.service.js';
import {
  LabelsController,
  ManageLabelsController,
} from './labels/labels.controller.js';
import { LabelsService } from './labels/labels.service.js';
import {
  ManageProductsController,
  ProductsController,
} from './products/products.controller.js';
import { ProductsService } from './products/products.service.js';
import { SearchController } from './search/search.controller.js';
import { SearchService } from './search/search.service.js';
import { SubscribersController } from './subscribers/subscribers.controller.js';
import { SubscribersService } from './subscribers/subscribers.service.js';

/**
 * Everything the publication is made of. Addresses under /admin are for the
 * owner, and the rest only ever return what has been published.
 */
@Module({
  imports: [AuthModule],
  controllers: [
    ArticlesController,
    ManageArticlesController,
    ProductsController,
    ManageProductsController,
    CollectionsController,
    ManageCollectionsController,
    LabelsController,
    ManageLabelsController,
    HomeController,
    SearchController,
    SubscribersController,
  ],
  providers: [
    ArticlesService,
    ProductsService,
    CollectionsService,
    LabelsService,
    HomeService,
    SearchService,
    SubscribersService,
  ],
})
export class PublicationModule {}
