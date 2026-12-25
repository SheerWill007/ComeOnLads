import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './database.module.js';
import { ImagesModule } from './images/images.module.js';
import { MissingImageFilter } from './missing-image.filter.js';
import { PostsModule } from './posts/posts.module.js';
import { SiteModule } from './site/site.module.js';

@Module({
  imports: [DatabaseModule, AuthModule, PostsModule, ImagesModule, SiteModule],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: MissingImageFilter },
    { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() },
  ],
})
export class AppModule {}
