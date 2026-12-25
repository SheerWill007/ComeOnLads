import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configure } from './configure.js';
import { loadEnv } from './load-env.js';

loadEnv();

async function bootstrap() {
  const app = configure(
    await NestFactory.create<NestExpressApplication>(AppModule),
  );
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
