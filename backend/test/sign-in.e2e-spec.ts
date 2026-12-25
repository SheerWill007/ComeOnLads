import type { NestExpressApplication } from '@nestjs/platform-express';
import { empty, http, PASSWORD, signIn, start } from './support.js';

describe('Sign-in and photos (e2e)', () => {
  let app: NestExpressApplication;
  const guess = (password: string) =>
    http(app).post('/auth/login').send({ password });

  beforeAll(async () => {
    app = await start();
  });
  beforeEach(() => empty(app));
  afterEach(() => vi.useRealTimers());
  afterAll(() => app.close());

  it('keeps everyone else out of every private address', async () => {
    const forged = `lads_session=${Date.now() + 1e9}.${'0'.repeat(64)}`;
    const id = '00000000-0000-4000-8000-000000000000';
    for (const cookie of ['', 'lads_session=nonsense', forged]) {
      for (const [method, path] of [
        ...['articles', 'products', 'collections'].flatMap((kind) => [
          ['get', `/admin/${kind}`],
          ['get', `/admin/${kind}/1`],
          ['post', `/admin/${kind}`],
          ['put', `/admin/${kind}/1`],
          ['delete', `/admin/${kind}/1`],
        ]),
        ['get', '/admin/articles/1/preview'],
        ['get', '/admin/collections/1/preview'],
        ['get', '/admin/labels'],
        ['post', '/admin/labels/tags'],
        ['put', '/admin/labels/types/order'],
        ['put', '/admin/labels/types/1'],
        ['delete', '/admin/labels/types/1'],
        ['get', '/admin/home'],
        ['put', '/admin/home'],
        ['put', '/admin/featured/articles'],
        ['get', '/admin/subscribers'],
        ['delete', '/admin/subscribers/1'],
        ['put', '/site'],
        ['post', '/images'],
        ['put', `/images/${id}/small`],
        ['get', `/images/${id}/details`],
        ['put', `/images/${id}/details`],
      ] as ['get' | 'post' | 'put' | 'delete', string][]) {
        const { status } = await http(app)[method](path).set('Cookie', cookie);
        expect([method, path, status]).toEqual([method, path, 401]);
      }
    }
  });

  it('knows who is signed in, and forgets after 30 days', async () => {
    await http(app).get('/auth/me').expect({ signedIn: false });
    const cookie = await signIn(app);
    expect(cookie).toContain('HttpOnly');
    const me = () => http(app).get('/auth/me').set('Cookie', cookie);
    await me().expect({ signedIn: true });

    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 31 * 86_400_000 });
    await me().expect({ signedIn: false });
  });

  it('signs everyone out when the password changes', async () => {
    const cookie = await signIn(app);
    const changed = await start('another-password');
    await http(changed)
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect({ signedIn: false });
    await changed.close();
  });

  it('limits password guesses', async () => {
    for (let i = 0; i < 10; i++) await guess('nope').expect(401);
    await guess(PASSWORD).expect(429);
  });

  it('holds the limit when guesses arrive all at once', async () => {
    const guesses = await Promise.all(
      Array.from({ length: 25 }, () => guess('nope')),
    );
    const checked = guesses.filter(({ status }) => status === 401);
    expect(checked.length).toBeLessThanOrEqual(10);
  });

  it('stays off when no password is set', async () => {
    const locked = await start('');
    await http(locked).post('/auth/login').send({ password: 'x' }).expect(503);
    await http(locked).get('/articles').expect(200);
    await locked.close();
  });

  describe('photos', () => {
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    );
    const send = (cookie: string, path: string, data = png, put = false) =>
      http(app)
        [put ? 'put' : 'post'](path)
        .set('Cookie', cookie)
        .set('Content-Type', 'image/png')
        .send(data);

    it('come back unchanged, with their size and description', async () => {
      const cookie = await signIn(app);
      const { id } = (
        await send(cookie, '/images?width=3&height=2').expect(201)
      ).body;

      const image = await http(app).get(`/images/${id}`).expect(200);
      expect(image.headers['content-type']).toBe('image/png');
      expect(image.headers['cache-control']).toContain('immutable');
      expect(png.equals(image.body)).toBe(true);

      await http(app)
        .put(`/images/${id}/details`)
        .set('Cookie', cookie)
        .send({ alt: 'A dot' })
        .expect(204);
      await http(app)
        .get(`/images/${id}/details`)
        .set('Cookie', cookie)
        .expect({ id, alt: 'A dot', width: 3, height: 2 });
    });

    it('have a small copy, or the big one until there is one', async () => {
      const cookie = await signIn(app);
      const { id } = (await send(cookie, '/images')).body;
      const small = () => http(app).get(`/images/${id}/small`).expect(200);
      expect(png.equals((await small()).body)).toBe(true);

      const tiny = Buffer.concat([png, Buffer.from('small')]);
      await send(cookie, `/images/${id}/small`, tiny, true).expect(204);
      expect(tiny.equals((await small()).body)).toBe(true);
    });

    it('must really be photos, and must exist', async () => {
      const cookie = await signIn(app);
      const svg = Buffer.from('<svg onload="x()"/>');
      await send(cookie, '/images', svg).expect(415);
      await send(cookie, '/images', Buffer.alloc(5_000_000)).expect(413);
      const missing = '00000000-0000-4000-8000-000000000000';
      await http(app).get(`/images/${missing}`).expect(404);
      await http(app).get('/images/nonsense').expect(400);
    });
  });
});
