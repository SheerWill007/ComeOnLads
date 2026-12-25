import type { NestExpressApplication } from '@nestjs/platform-express';
import { Database } from '../src/database/database.js';
import { empty, http, owner, start } from './support.js';

const text = (words: string) => ({
  type: 'paragraph',
  content: [{ type: 'text', text: words }],
});
const doc = (...content: object[]) => ({ type: 'doc', content });
const card = (productId: number, note = '') => ({
  type: 'productCard',
  attrs: { productId, note },
});
const published = { status: 'published' };

describe('Publishing (e2e)', () => {
  let app: NestExpressApplication;
  let me: Awaited<ReturnType<typeof owner>>;
  let types: Record<string, number>;

  const read = async (path: string, status = 200) =>
    (await http(app).get(path).expect(status)).body;
  const article = (fields: object) => ({
    title: 'How to sew a button',
    typeId: types.skills,
    content: doc(text('Thread the needle.')),
    ...published,
    ...fields,
  });

  beforeAll(async () => {
    app = await start();
  });
  beforeEach(async () => {
    await empty(app);
    me = await owner(app);
    types = Object.fromEntries(
      (await read('/labels')).types.map(
        (type: { slug: string; id: number }) => [type.slug, type.id],
      ),
    );
  });
  afterAll(() => app.close());

  describe('drafts', () => {
    it('stay private everywhere until published, then again after', async () => {
      const product = { name: 'Zinc sunscreen' };
      const { id: productId } = await me.post('/admin/products', product);
      const draft = article({ title: 'Zinc and you', status: 'draft' });
      const { id } = await me.post('/admin/articles', draft);
      const collection = {
        title: 'Zinc kit',
        products: [{ productId, note: '' }],
      };
      const { id: kitId } = await me.post('/admin/collections', collection);

      const everywhere = async () => {
        const found = await read('/search?q=zinc');
        const pages: { path: string }[] = await read('/pages');
        return {
          articles: (await read('/articles')).items.length,
          products: (await read('/products')).length,
          collections: (await read('/collections')).length,
          found:
            found.articles.length +
            found.products.length +
            found.collections.length,
          pages: pages.filter(({ path }) => path.includes('zinc')).length,
        };
      };
      const nothing = {
        articles: 0,
        products: 0,
        collections: 0,
        found: 0,
        pages: 0,
      };
      expect(await everywhere()).toEqual(nothing);
      await read('/articles/zinc-and-you', 404);
      await read('/products/zinc-sunscreen', 404);
      await read('/collections/zinc-kit', 404);
      expect((await me.get(`/admin/articles/${id}/preview`)).title).toBe(
        'Zinc and you',
      );

      const all = async (status: string) => {
        await me.put(`/admin/products/${productId}`, { ...product, status });
        await me.put(`/admin/articles/${id}`, { ...draft, status });
        await me.put(`/admin/collections/${kitId}`, { ...collection, status });
      };
      await all('published');
      expect(await everywhere()).toEqual({
        articles: 1,
        products: 1,
        collections: 1,
        found: 3,
        pages: 3,
      });
      await all('draft');
      expect(await everywhere()).toEqual(nothing);
    });

    it('can be scheduled', async () => {
      const at = (ms: number) => new Date(Date.now() + ms).toISOString();
      await me.post('/admin/articles', article({ publishedAt: at(3_600_000) }));
      await read('/articles/how-to-sew-a-button', 404);
      await me.post(
        '/admin/articles',
        article({ title: 'Earlier', publishedAt: at(-3_600_000) }),
      );
      await read('/articles/earlier');
    });

    it('never leak through a published article', async () => {
      const { id } = await me.post('/admin/products', { name: 'Secret' });
      const saved = await me.post(
        '/admin/articles',
        article({ content: doc(card(id)) }),
      );
      const page = await read('/articles/how-to-sew-a-button');
      expect(page.products).toEqual([]);
      expect(JSON.stringify(page)).not.toContain('Secret');

      const preview = await me.get(`/admin/articles/${saved.id}/preview`);
      expect(preview.products[0]).toMatchObject({
        name: 'Secret',
        isPublic: false,
      });
    });
  });

  describe('products', () => {
    it('are one record: an edit shows up everywhere', async () => {
      const product = {
        name: 'Claw hammer',
        url: 'https://shop.example/hammer',
        merchant: 'A shop',
        ...published,
      };
      const { id } = await me.post('/admin/products', product);
      await me.post('/admin/articles', article({ content: doc(card(id)) }));
      await me.post(
        '/admin/articles',
        article({ title: 'Second', content: doc(card(id, 'Buy this')) }),
      );
      await me.post('/admin/collections', {
        title: 'Tools',
        products: [{ productId: id, note: 'Start here' }],
        ...published,
      });

      await me.put(`/admin/products/${id}`, {
        ...product,
        name: 'Better hammer',
        url: 'https://shop.example/better',
        slug: 'claw-hammer',
      });
      const pages = [
        await read('/articles/how-to-sew-a-button'),
        await read('/articles/second'),
        await read('/collections/tools'),
      ];
      for (const { products } of pages) {
        expect(products).toHaveLength(1);
        expect(products[0]).toMatchObject({
          name: 'Better hammer',
          url: 'https://shop.example/better',
        });
      }
      expect(pages[2].products[0].note).toBe('Start here');

      const own = await read('/products/claw-hammer');
      expect(own.articles).toHaveLength(2);
      expect(own.collections).toEqual([{ slug: 'tools', title: 'Tools' }]);
    });

    it("can't be deleted while something uses them", async () => {
      const { id } = await me.post('/admin/products', { name: 'Hammer' });
      const saved = await me.post(
        '/admin/articles',
        article({ content: doc(card(id)) }),
      );
      const { message } = await me.delete(
        `/admin/products/${id}`,
        undefined,
        409,
      );
      expect(message).toContain('How to sew a button');
      await me.put(`/admin/articles/${saved.id}`, article({}));
      await me.delete(`/admin/products/${id}`);
    });

    it('offer cheaper and dearer alternatives, in order', async () => {
      const make = async (name: string, status = 'published') =>
        (await me.post('/admin/products', { name, status })).id;
      const [dear, cheap, hidden] = [
        await make('Dear'),
        await make('Cheap'),
        await make('Hidden', 'draft'),
      ];
      await me.post('/admin/products', {
        name: 'Middle',
        ...published,
        alternatives: [
          { productId: dear, tier: 'premium' },
          { productId: hidden, tier: 'mid-range' },
          { productId: cheap, tier: 'budget' },
        ],
      });
      const { alternatives } = await read('/products/middle');
      expect(
        alternatives.map(({ name, tier }: Record<string, string>) => [
          tier,
          name,
        ]),
      ).toEqual([
        ['budget', 'Cheap'],
        ['premium', 'Dear'],
      ]);
    });

    it('keep their details, and refuse links that are not web addresses', async () => {
      const { id } = await me.post('/admin/products', {
        name: 'Plasters',
        features: ['Waterproof', 'Fabric'],
        price: '3.5',
        priceCheckedOn: '2026-01-31',
        isAffiliate: true,
      });
      expect(await me.get(`/admin/products/${id}`)).toMatchObject({
        features: ['Waterproof', 'Fabric'],
        price: '3.50',
        currency: 'GBP',
        priceCheckedOn: '2026-01-31',
        isAffiliate: true,
        status: 'draft',
        usedIn: [],
      });
      for (const bad of [
        { url: 'javascript:alert(1)' },
        { url: 'shop.example' },
        { price: 'cheap' },
        { name: ' ' },
      ]) {
        await me.post('/admin/products', { name: 'Bad', ...bad }, 400);
      }
    });
  });

  describe('articles', () => {
    it('keep every kind of block, and drop what is not allowed', async () => {
      const { id } = await me.post('/admin/products', { name: 'Needle' });
      const link = (href: string) => ({
        type: 'text',
        text: 'link',
        marks: [{ type: 'link', attrs: { href, onclick: 'x()' } }],
      });
      const content = doc(
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'First' }],
        },
        { type: 'paragraph', content: [link('https://example.com')] },
        {
          type: 'taskList',
          content: [
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [text('Thread')],
            },
          ],
        },
        { type: 'blockquote', content: [text('Measure twice.')] },
        {
          type: 'table',
          content: [
            {
              type: 'tableRow',
              content: [
                {
                  type: 'tableHeader',
                  attrs: { colspan: 1, rowspan: 1, colwidth: null },
                  content: [text('A')],
                },
                {
                  type: 'tableCell',
                  attrs: { colspan: 1, rowspan: 1 },
                  content: [text('B')],
                },
              ],
            },
          ],
        },
        {
          type: 'productGroup',
          attrs: { heading: 'Kit', productIds: [id], layout: 'table' },
        },
      );
      const saved = await me.post('/admin/articles', article({ content }));
      const kept = JSON.stringify(
        (await me.get(`/admin/articles/${saved.id}`)).content,
      );
      for (const type of [
        'heading',
        'taskItem',
        'blockquote',
        'tableCell',
        'productGroup',
      ]) {
        expect(kept).toContain(`"${type}"`);
      }
      expect(kept).toContain('https://example.com');
      expect(kept).not.toContain('onclick');

      for (const bad of [
        doc({ type: 'script', content: [text('x')] }),
        doc({ type: 'paragraph', content: [link('javascript:alert(1)')] }),
        doc(card(999_999)),
        { type: 'paragraph' },
      ]) {
        await me.post('/admin/articles', article({ content: bad }), 400);
      }
    });

    it('count words and find related reading', async () => {
      const categories: { slug: string; id: number }[] = (await read('/labels'))
        .categories;
      const categoryId = categories.find(({ slug }) => slug === 'travel')!.id;
      await me.post('/admin/articles', article({ title: 'Other' }));
      const near = await me.post(
        '/admin/articles',
        article({ title: 'Near', categoryId }),
      );
      const picked = await me.post(
        '/admin/articles',
        article({ title: 'Picked' }),
      );
      await me.post(
        '/admin/articles',
        article({
          title: 'Main',
          categoryId,
          tags: ['Sewing', 'sewing', 'Thread'],
          content: doc(text('word '.repeat(660)), {
            type: 'relatedArticles',
            attrs: { articleIds: [picked.id] },
          }),
        }),
      );
      const page = await read('/articles/main');
      expect(page.readingMinutes).toBe(3);
      expect(page.tags.map(({ slug }: { slug: string }) => slug)).toEqual([
        'sewing',
        'thread',
      ]);
      expect(page.related.map(({ id }: { id: number }) => id)).toEqual([
        picked.id,
      ]);
      expect(page.more.map(({ title }: { title: string }) => title)).toEqual([
        'Near',
        'Other',
      ]);

      // Deleting something it links to doesn't stop it being edited.
      await me.delete(`/admin/articles/${picked.id}`);
      await me.delete(`/admin/articles/${near.id}`);
      expect((await read('/articles/main')).related).toEqual([]);
    });

    it('can be browsed by section, subject and tag, a page at a time', async () => {
      for (let i = 1; i <= 13; i++) {
        await me.post(
          '/admin/articles',
          article({
            title: `Number ${i}`,
            typeId: i === 1 ? types.journal : types.skills,
            tags: i < 4 ? ['Few'] : [],
          }),
        );
      }
      const titles = async (query: string) =>
        (await read(`/articles?${query}`)).items.length;
      expect(await titles('')).toBe(12);
      expect(await titles('page=2')).toBe(1);
      expect((await read('/articles')).pages).toBe(2);
      expect(await titles('type=journal')).toBe(1);
      expect(await titles('type=nonsense')).toBe(0);
      expect(await titles('tag=few')).toBe(3);
      await read('/articles?page=0', 400);
    });

    it('keep old links working when the address changes', async () => {
      const { id } = await me.post('/admin/articles', article({}));
      await me.put(
        `/admin/articles/${id}`,
        article({ slug: 'sew a button', typeId: types.journal }),
      );
      expect(await read('/articles/how-to-sew-a-button')).toEqual({
        movedTo: '/journal/sew-a-button',
      });
      await read('/articles/sew-a-button');

      // A new article can take the old address over.
      await me.post('/admin/articles', article({}));
      expect(await read('/articles/how-to-sew-a-button')).toHaveProperty(
        'title',
      );
      const { slug } = await me.get(
        `/admin/articles/${(await me.post('/admin/articles', article({}))).id}`,
      );
      expect(slug).toBe('how-to-sew-a-button-2');
    });

    it('have their own search and sharing details', async () => {
      const seo = {
        seoTitle: 'Sew it',
        seoDescription: 'In five minutes',
        socialImageId: null,
      };
      for (const [kind, body] of [
        ['articles', article(seo)],
        ['products', { name: 'P', ...published, ...seo }],
        ['collections', { title: 'C', ...published, ...seo }],
      ] as const) {
        const { id } = await me.post(`/admin/${kind}`, body);
        const { slug } = await me.get(`/admin/${kind}/${id}`);
        expect(await read(`/${kind}/${slug}`)).toMatchObject(seo);
      }
    });
  });

  describe('search', () => {
    it('covers articles, products, collections and categories', async () => {
      const { productCategories } = await read('/labels');
      const skincare = productCategories.find(
        ({ slug }: { slug: string }) => slug === 'skincare',
      );
      await me.post('/admin/products', {
        name: 'Plain cleanser',
        summary: 'For skin',
        categoryId: skincare.id,
        ...published,
      });
      await me.post('/admin/articles', article({ title: 'Skincare, simply' }));
      await me.post('/admin/collections', { title: 'Skin kit', ...published });

      const found = await read('/search?q=skin');
      expect(found.articles[0].title).toBe('Skincare, simply');
      expect(found.products[0].name).toBe('Plain cleanser');
      expect(found.collections[0].title).toBe('Skin kit');
      expect(found.categories).toEqual([
        { name: 'Skincare Essentials', path: '/essentials/skincare' },
      ]);
      const none = {
        articles: [],
        products: [],
        collections: [],
        categories: [],
      };
      for (const q of [
        '',
        '!!!',
        'the',
        "'; DROP TABLE articles; --",
        'xyzzy',
      ]) {
        expect(await read(`/search?q=${encodeURIComponent(q)}`)).toEqual(none);
      }
    });
  });

  describe('sections and categories', () => {
    it('can be added, and new sections work like the built-in ones', async () => {
      const { id } = await me.post('/admin/labels/types', {
        name: 'Interviews',
      });
      await me.post(
        '/admin/articles',
        article({ title: 'A chat', typeId: id }),
      );
      const { types: all } = await read('/labels');
      expect(all.at(-1)).toMatchObject({
        slug: 'interviews',
        count: 1,
        inMenu: true,
      });
      expect((await read('/articles?type=interviews')).items[0].type.name).toBe(
        'Interviews',
      );

      await me.delete(`/admin/labels/types/${id}`, undefined, 409);
      await me.post('/admin/labels/types', { name: 'Search' }, 400);
      await me.post('/admin/labels/nonsense', { name: 'X' }, 404);
      await app.get(Database).exec('DELETE FROM articles');
      await me.delete(`/admin/labels/types/${id}`);
    });

    it('leave articles in place when a category goes', async () => {
      const { id } = await me.post('/admin/labels/categories', {
        name: 'Boats',
      });
      const saved = await me.post(
        '/admin/articles',
        article({ categoryId: id }),
      );
      await me.delete(`/admin/labels/categories/${id}`);
      expect(await me.get(`/admin/articles/${saved.id}`)).toMatchObject({
        categoryId: null,
        status: 'published',
      });
    });

    it('can be put in a different order', async () => {
      const slugs = async () =>
        (await read('/labels')).types.map(({ slug }: { slug: string }) => slug);
      const ids = [types.skills, types.journal, types['buying-guides']];
      await me.put('/admin/labels/types/order', { ids }, 204);
      expect(await slugs()).toEqual(['skills', 'journal', 'buying-guides']);
      await me.put(
        '/admin/labels/types/order',
        { ids: [types.journal, types['buying-guides'], types.skills] },
        204,
      );
    });
  });

  describe('homepage', () => {
    it('shows what the owner chose, and leaves out empty parts', async () => {
      const kinds = async () =>
        (await read('/home')).map(({ kind }: { kind: string }) => kind);
      expect(await kinds()).toEqual(['statement', 'newsletter']);

      const ids: number[] = [];
      for (const title of ['One', 'Two', 'Three']) {
        ids.push((await me.post('/admin/articles', article({ title }))).id);
      }
      await me.put('/admin/featured/articles', { ids: [ids[2], ids[0]] }, 204);
      const part = async (kind: string) =>
        (await read('/home')).find(
          (each: { kind: string }) => each.kind === kind,
        );
      const titles = ({ items }: { items: { title: string }[] }) =>
        items.map(({ title }) => title);
      expect(titles(await part('featured-articles'))).toEqual(['Three', 'One']);
      expect(titles(await part('latest-articles'))).toEqual(['Two']);

      const sections = await me.get('/admin/home');
      const kept = sections.filter(
        ({ kind }: { kind: string }) => kind !== 'statement',
      );
      const hidden = kept.map((each: { kind: string }) => ({
        ...each,
        visible: each.kind !== 'newsletter',
      }));
      await me.put('/admin/home', { sections: hidden });
      expect(await kinds()).not.toContain('newsletter');
      expect(await kinds()).not.toContain('statement');
      await me.put('/admin/home', { sections });
      await me.put(
        '/admin/home',
        {
          sections: [{ kind: 'articles-of-type', heading: 'X', visible: true }],
        },
        400,
      );
    });

    it('has words the owner can change', async () => {
      const site = await read('/site');
      expect(site).toMatchObject({
        heroImageId: null,
        heroLine: 'Make something of yourself.',
      });
      await me.put('/site', { ...site, heroLine: 'Get on with it.' });
      expect((await read('/site')).heroLine).toBe('Get on with it.');
      await me.put('/site', { ...site, disclosure: '' }, 400);
      await me.put('/site', site);
    });
  });

  it('collects newsletter addresses once each, and only the owner sees them', async () => {
    const join = (body: object) => http(app).post('/subscribers').send(body);
    await join({ email: ' Someone@Example.com ' }).expect(204);
    await join({ email: 'someone@example.com' }).expect(204);
    await join({ email: 'bot@example.com', website: 'spam' }).expect(204);
    await join({ email: 'nonsense' }).expect(400);
    const list = await me.get('/admin/subscribers');
    expect(list.map(({ email }: { email: string }) => email)).toEqual([
      'someone@example.com',
    ]);
    await me.delete(`/admin/subscribers/${list[0].id}`);
  });
});
