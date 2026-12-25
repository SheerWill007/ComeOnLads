import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';
import { configure } from './../src/configure.js';
import { Database } from './../src/database.module.js';

const PASSWORD = 'test-only-password';
const suit = { title: ' A decent suit ', kind: 'have', body: 'One that fits.' };

describe('Posts and sign-in (e2e)', () => {
  let app: NestExpressApplication;

  const http = (target = app) => request(target.getHttpServer());
  const signIn = async () => {
    const res = await http().post('/auth/login').send({ password: PASSWORD });
    expect(res.status).toBe(204);
    return res.get('Set-Cookie')![0];
  };

  async function start(password: string) {
    vi.stubEnv('ADMIN_PASSWORD', password);
    vi.stubEnv('DATABASE_PATH', 'memory://');
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const started = configure(
      module.createNestApplication<NestExpressApplication>(),
    );
    await started.init();
    vi.unstubAllEnvs();
    return started;
  }

  // Starting a database takes seconds, so the tests share one and empty it.
  beforeAll(async () => {
    app = await start(PASSWORD);
  });

  beforeEach(async () => {
    const db = app.get(Database);
    await db.query('DELETE FROM posts');
    await db.query('UPDATE site SET hero_image_id = NULL');
    await db.query('DELETE FROM images');
    await db.query('DELETE FROM login_attempts');
  });

  afterEach(() => vi.useRealTimers());
  afterAll(() => app.close());

  it('lets the owner create, edit and delete, and anyone read', async () => {
    const cookie = await signIn();

    const created = await http()
      .post('/posts')
      .set('Cookie', cookie)
      .send(suit)
      .expect(201);
    expect(created.body).toMatchObject({
      slug: 'a-decent-suit',
      title: 'A decent suit',
      kind: 'have',
      body: 'One that fits.',
    });

    const list = await http().get('/posts').expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0]).not.toHaveProperty('body');

    await http()
      .put('/posts/a-decent-suit')
      .set('Cookie', cookie)
      .send({ ...suit, title: 'A navy suit' })
      .expect(200);
    const read = await http().get('/posts/a-decent-suit').expect(200);
    expect(read.body.title).toBe('A navy suit');

    await http()
      .delete('/posts/a-decent-suit')
      .set('Cookie', cookie)
      .expect(204);
    await http().get('/posts/a-decent-suit').expect(404);
  });

  it('lists newest first and keeps slugs unique', async () => {
    const cookie = await signIn();
    for (let i = 0; i < 3; i++) {
      await http().post('/posts').set('Cookie', cookie).send(suit).expect(201);
    }
    const { body } = await http().get('/posts');
    expect(body.map((post: { slug: string }) => post.slug)).toEqual([
      'a-decent-suit-3',
      'a-decent-suit-2',
      'a-decent-suit',
    ]);
  });

  it('refuses changes from anyone else', async () => {
    const forged = `lads_session=${Date.now() + 1e9}.${'0'.repeat(64)}`;
    for (const cookie of ['', 'lads_session=nonsense', forged]) {
      await http().post('/posts').set('Cookie', cookie).send(suit).expect(401);
      await http().put('/posts/x').set('Cookie', cookie).send(suit).expect(401);
      await http().delete('/posts/x').set('Cookie', cookie).expect(401);
    }
    expect((await http().get('/posts')).body).toEqual([]);
  });

  it('rejects posts that make no sense', async () => {
    const cookie = await signIn();
    for (const bad of [
      { ...suit, title: '   ' },
      { ...suit, title: 'x'.repeat(121) },
      { ...suit, kind: 'maybe' },
      {},
    ]) {
      await http().post('/posts').set('Cookie', cookie).send(bad).expect(400);
    }
  });

  it('knows who is signed in, and forgets after 30 days', async () => {
    await http().get('/auth/me').expect({ signedIn: false });
    const cookie = await signIn();
    expect(cookie).toContain('HttpOnly');
    await http()
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect({ signedIn: true });

    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 31 * 86_400_000 });
    await http()
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect({ signedIn: false });
  });

  it('signs everyone out when the password changes', async () => {
    const cookie = await signIn();
    const changed = await start('another-password');
    await http(changed)
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect({ signedIn: false });
    await changed.close();
  });

  it('limits password guesses', async () => {
    for (let i = 0; i < 10; i++) {
      await http().post('/auth/login').send({ password: 'nope' }).expect(401);
    }
    await http().post('/auth/login').send({ password: PASSWORD }).expect(429);
  });

  it('holds the limit when guesses arrive all at once', async () => {
    const guesses = await Promise.all(
      Array.from({ length: 25 }, () =>
        http().post('/auth/login').send({ password: 'nope' }),
      ),
    );
    const checked = guesses.filter(({ status }) => status === 401);
    expect(checked.length).toBeLessThanOrEqual(10);
  });

  describe('photos', () => {
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    );
    const upload = (cookie: string, data = png, type = 'image/png') =>
      http()
        .post('/images')
        .set('Cookie', cookie)
        .set('Content-Type', type)
        .send(data);

    it('go on a post and come back unchanged', async () => {
      const cookie = await signIn();
      const { id } = (await upload(cookie).expect(201)).body;

      await http()
        .post('/posts')
        .set('Cookie', cookie)
        .send({ ...suit, imageId: id })
        .expect(201);
      expect((await http().get('/posts')).body[0].imageId).toBe(id);

      const image = await http().get(`/images/${id}`).expect(200);
      expect(image.headers['content-type']).toBe('image/png');
      expect(image.headers['cache-control']).toContain('immutable');
      expect(png.equals(image.body)).toBe(true);
    });

    it('go at the top of the site, and can be taken down', async () => {
      const cookie = await signIn();
      const { id } = (await upload(cookie)).body;
      await http().get('/site').expect({ heroImageId: null });

      const put = (heroImageId: string | null) =>
        http().put('/site').set('Cookie', cookie).send({ heroImageId });
      await put(id).expect(200);
      await http().get('/site').expect({ heroImageId: id });
      await put(null).expect(200, { heroImageId: null });
    });

    it('only come from the owner', async () => {
      await upload('').expect(401);
      await http().put('/site').send({ heroImageId: null }).expect(401);
    });

    it('must really be photos, and must exist', async () => {
      const cookie = await signIn();
      await upload(cookie, Buffer.from('<svg onload="x()"/>')).expect(415);
      await upload(cookie, Buffer.alloc(5_000_000)).expect(413);

      const missing = '00000000-0000-4000-8000-000000000000';
      await http().get(`/images/${missing}`).expect(404);
      await http().get('/images/nonsense').expect(400);
      await http()
        .post('/posts')
        .set('Cookie', cookie)
        .send({ ...suit, imageId: missing })
        .expect(400);
    });
  });

  it('keeps sign-in off when no password is set', async () => {
    const locked = await start('');
    await http(locked).post('/auth/login').send({ password: 'x' }).expect(503);
    await http(locked).get('/posts').expect(200);
    await locked.close();
  });
});
