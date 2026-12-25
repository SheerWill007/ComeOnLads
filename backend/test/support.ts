import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configure } from '../src/configure.js';
import { Database } from '../src/database/database.js';

export const PASSWORD = 'test-only-password';

export async function start(password = PASSWORD) {
  vi.stubEnv('ADMIN_PASSWORD', password);
  vi.stubEnv('DATABASE_PATH', 'memory://');
  vi.stubEnv('DATABASE_URL', '');
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = configure(module.createNestApplication<NestExpressApplication>());
  await app.init();
  vi.unstubAllEnvs();
  return app;
}

/** Starting a database takes seconds, so tests in a file share one and empty it. */
export async function empty(app: NestExpressApplication) {
  const db = app.get(Database);
  await db.exec(`
    DELETE FROM articles; DELETE FROM collections; DELETE FROM products;
    DELETE FROM tags; DELETE FROM subscribers; DELETE FROM login_attempts;
    UPDATE site SET hero_image_id = NULL; DELETE FROM images;
  `);
}

export const http = (app: NestExpressApplication) =>
  request(app.getHttpServer());

export async function signIn(app: NestExpressApplication) {
  const res = await http(app).post('/auth/login').send({ password: PASSWORD });
  expect(res.status).toBe(204);
  return res.get('Set-Cookie')![0];
}

/** Makes requests as the owner, and expects each to work unless told otherwise. */
export async function owner(app: NestExpressApplication) {
  const cookie = await signIn(app);
  const call =
    (method: 'get' | 'post' | 'put' | 'delete', ok: number) =>
    async (path: string, body?: object, status = ok) => {
      const res = await http(app)
        [method](path)
        .set('Cookie', cookie)
        .send(body);
      if (res.status !== status) {
        throw new Error(
          `${method} ${path}: ${res.status} ${JSON.stringify(res.body)}`,
        );
      }
      return res.body;
    };
  return {
    cookie,
    get: call('get', 200),
    post: call('post', 201),
    put: call('put', 200),
    delete: call('delete', 204),
  };
}
