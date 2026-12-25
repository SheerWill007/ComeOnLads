import type { NestExpressApplication } from '@nestjs/platform-express';

/** Setup that the real server and the end-to-end tests both need. */
export function configure(app: NestExpressApplication) {
  // Vercel refuses request bodies over 4.5 MB, so stay under that.
  app.useBodyParser('raw', { type: 'image/*', limit: '4mb' });
  return app;
}
