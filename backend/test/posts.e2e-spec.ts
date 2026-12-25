import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

const PASSWORD = 'test-only-password';
const suit = { title: ' A decent suit ', kind: 'have', body: 'One that fits.' };

describe('Posts and sign-in (e2e)', () => {
  let app: INestApplication<App>;

  const http = () => request(app.getHttpServer());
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
    app = module.createNestApplication();
    await app.init();
  }

  beforeEach(() => start(PASSWORD));

  afterEach(async () => {
    await app.close();
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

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
    await app.close();
    await start('another-password');
    await http()
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect({ signedIn: false });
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

  it('keeps sign-in off when no password is set', async () => {
    await app.close();
    await start('');
    await http().post('/auth/login').send({ password: 'x' }).expect(503);
    await http().get('/posts').expect(200);
  });
});
