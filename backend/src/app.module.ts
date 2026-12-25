import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseErrorFilter } from './database/database-error.filter.js';
import { DatabaseModule } from './database/database.module.js';
import { ImagesModule } from './images/images.module.js';
import { PublicationModule } from './publication.module.js';

@Module({
  imports: [DatabaseModule, AuthModule, ImagesModule, PublicationModule],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: DatabaseErrorFilter },
    { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() },
  ],
})
export class AppModule {}
