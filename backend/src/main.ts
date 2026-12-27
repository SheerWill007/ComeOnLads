import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configure } from './configure.js';
import { loadEnv } from './load-env.js';

loadEnv();

const app = configure(
  await NestFactory.create<NestExpressApplication>(AppModule),
);
app.setGlobalPrefix('api');
app.enableShutdownHooks();
await app.init();
// Not awaited: Vercel takes the server over here and never says it's
// listening, so waiting would hang the backend until it timed out.
void app.listen(process.env.PORT ?? 3001);
