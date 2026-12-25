import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { SiteController } from './site.controller.js';

@Module({ imports: [AuthModule], controllers: [SiteController] })
export class SiteModule {}
