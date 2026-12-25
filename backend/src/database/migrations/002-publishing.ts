/** What articles, products and collections all have. */
const publishable = `
  status            TEXT NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft', 'published')),
  published_at      TIMESTAMPTZ,
  featured_position INT,
  seo_title         TEXT NOT NULL DEFAULT '',
  seo_description   TEXT NOT NULL DEFAULT '',
  social_image_id   UUID REFERENCES images (id),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (status = 'draft' OR published_at IS NOT NULL)
`;

const label = `
  id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_id    UUID REFERENCES images (id),
  position    INT NOT NULL DEFAULT 0
`;

export default `
  ALTER TABLE images
    ADD COLUMN alt    TEXT NOT NULL DEFAULT '',
    ADD COLUMN width  INT,
    ADD COLUMN height INT,
    ADD COLUMN small  BYTEA;

  CREATE TABLE content_types (${label},
    in_menu BOOLEAN NOT NULL DEFAULT true
  );
  CREATE TABLE categories (${label});
  CREATE TABLE product_categories (${label});
  CREATE TABLE tags (
    id   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL
  );

  CREATE TABLE products (
    id               INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug             TEXT NOT NULL UNIQUE,
    name             TEXT NOT NULL,
    summary          TEXT NOT NULL DEFAULT '',
    reason           TEXT NOT NULL DEFAULT '',
    features         TEXT[] NOT NULL DEFAULT '{}',
    category_id      INT REFERENCES product_categories (id) ON DELETE SET NULL,
    image_id         UUID REFERENCES images (id),
    merchant         TEXT NOT NULL DEFAULT '',
    url              TEXT,
    is_affiliate     BOOLEAN NOT NULL DEFAULT false,
    price            NUMERIC(10, 2) CHECK (price >= 0),
    currency         TEXT NOT NULL DEFAULT 'GBP',
    price_checked_on DATE,
    ${publishable},
    search TSVECTOR GENERATED ALWAYS AS (
      setweight(to_tsvector('english', name), 'A') ||
      setweight(to_tsvector('english', summary || ' ' || merchant), 'B') ||
      to_tsvector('english', reason)
    ) STORED
  );
  CREATE INDEX products_search ON products USING gin (search);
  CREATE INDEX products_category ON products (category_id);

  CREATE TABLE product_alternatives (
    product_id     INT NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    alternative_id INT NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    tier           TEXT NOT NULL
                   CHECK (tier IN ('budget', 'mid-range', 'premium')),
    position       INT NOT NULL,
    PRIMARY KEY (product_id, alternative_id),
    CHECK (product_id <> alternative_id)
  );

  CREATE TABLE articles (
    id              INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type_id         INT NOT NULL REFERENCES content_types (id),
    category_id     INT REFERENCES categories (id) ON DELETE SET NULL,
    slug            TEXT NOT NULL UNIQUE,
    title           TEXT NOT NULL,
    summary         TEXT NOT NULL DEFAULT '',
    author          TEXT NOT NULL DEFAULT '',
    image_id        UUID REFERENCES images (id),
    content         JSONB NOT NULL DEFAULT '{"type": "doc", "content": []}',
    body_text       TEXT NOT NULL DEFAULT '',
    reading_minutes INT NOT NULL DEFAULT 1,
    ${publishable},
    search TSVECTOR GENERATED ALWAYS AS (
      setweight(to_tsvector('english', title), 'A') ||
      setweight(to_tsvector('english', summary), 'B') ||
      to_tsvector('english', body_text)
    ) STORED
  );
  CREATE INDEX articles_search ON articles USING gin (search);
  CREATE INDEX articles_type ON articles (type_id, published_at DESC);
  CREATE INDEX articles_category ON articles (category_id);

  CREATE TABLE article_tags (
    article_id INT NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
    tag_id     INT NOT NULL REFERENCES tags (id) ON DELETE CASCADE,
    PRIMARY KEY (article_id, tag_id)
  );
  CREATE INDEX article_tags_tag ON article_tags (tag_id);

  -- What each article's content refers to. Refilled every time it is saved.
  -- Products and photos can't be deleted while an article still uses them.
  CREATE TABLE article_products (
    article_id INT NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
    product_id INT NOT NULL REFERENCES products (id),
    PRIMARY KEY (article_id, product_id)
  );
  CREATE INDEX article_products_product ON article_products (product_id);
  CREATE TABLE article_images (
    article_id INT NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
    image_id   UUID NOT NULL REFERENCES images (id),
    PRIMARY KEY (article_id, image_id)
  );
  CREATE TABLE article_related (
    article_id INT NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
    related_id INT NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
    PRIMARY KEY (article_id, related_id)
  );

  CREATE TABLE collections (
    id       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug     TEXT NOT NULL UNIQUE,
    title    TEXT NOT NULL,
    summary  TEXT NOT NULL DEFAULT '',
    intro    TEXT NOT NULL DEFAULT '',
    image_id UUID REFERENCES images (id),
    ${publishable},
    search TSVECTOR GENERATED ALWAYS AS (
      setweight(to_tsvector('english', title), 'A') ||
      setweight(to_tsvector('english', summary), 'B') ||
      to_tsvector('english', intro)
    ) STORED
  );
  CREATE INDEX collections_search ON collections USING gin (search);
  CREATE TABLE collection_products (
    collection_id INT NOT NULL REFERENCES collections (id) ON DELETE CASCADE,
    product_id    INT NOT NULL REFERENCES products (id),
    position      INT NOT NULL,
    note          TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (collection_id, product_id)
  );
  CREATE INDEX collection_products_product ON collection_products (product_id);

  -- Where something used to live, so links people have shared keep working.
  CREATE TABLE old_addresses (
    kind          TEXT NOT NULL,
    slug          TEXT NOT NULL,
    article_id    INT REFERENCES articles (id) ON DELETE CASCADE,
    product_id    INT REFERENCES products (id) ON DELETE CASCADE,
    collection_id INT REFERENCES collections (id) ON DELETE CASCADE,
    PRIMARY KEY (kind, slug),
    CHECK (num_nonnulls(article_id, product_id, collection_id) = 1)
  );

  ALTER TABLE site
    ADD COLUMN hero_title TEXT NOT NULL DEFAULT 'Come on, lads.',
    ADD COLUMN hero_line  TEXT NOT NULL DEFAULT 'Make something of yourself.',
    ADD COLUMN hero_text  TEXT NOT NULL DEFAULT
      'Learn useful things. Discover what is worth owning. Build the skills to live independently.',
    ADD COLUMN author     TEXT NOT NULL DEFAULT 'ComeOnLads',
    ADD COLUMN disclosure TEXT NOT NULL DEFAULT
      'Some links to shops are affiliate links. If you buy through one, ComeOnLads may earn a commission, at no extra cost to you.';

  CREATE TABLE home_sections (
    id       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kind     TEXT NOT NULL CHECK (kind IN (
               'statement', 'featured-articles', 'latest-articles',
               'articles-of-type', 'featured-products', 'collections',
               'categories', 'newsletter'
             )),
    type_id  INT REFERENCES content_types (id) ON DELETE CASCADE,
    heading  TEXT NOT NULL,
    intro    TEXT NOT NULL DEFAULT '',
    visible  BOOLEAN NOT NULL DEFAULT true,
    position INT NOT NULL,
    CHECK ((kind = 'articles-of-type') = (type_id IS NOT NULL))
  );

  CREATE TABLE subscribers (
    id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email      TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  INSERT INTO content_types (position, slug, name, description) VALUES
    (1, 'journal', 'Journal', 'Articles and explainers on the things worth understanding.'),
    (2, 'buying-guides', 'Buying Guides', 'What to buy, what to skip, and how to tell the difference.'),
    (3, 'skills', 'Skills & Knowledge', 'Practical things every man should be able to do for himself.');

  INSERT INTO categories (position, slug, name) VALUES
    (1, 'personal-finance', 'Personal Finance'),
    (2, 'health-and-fitness', 'Health & Fitness'),
    (3, 'skincare-and-grooming', 'Skincare & Grooming'),
    (4, 'clothing-and-style', 'Clothing & Style'),
    (5, 'home-and-maintenance', 'Home & Maintenance'),
    (6, 'tools-and-diy', 'Tools & DIY'),
    (7, 'kitchen-and-cooking', 'Kitchen & Cooking'),
    (8, 'technology', 'Technology'),
    (9, 'travel', 'Travel'),
    (10, 'books-and-knowledge', 'Books & Knowledge'),
    (11, 'personal-development', 'Personal Development'),
    (12, 'everyday-skills', 'Everyday Skills');

  INSERT INTO product_categories (position, slug, name) VALUES
    (1, 'skincare', 'Skincare Essentials'),
    (2, 'grooming', 'Grooming Essentials'),
    (3, 'first-aid', 'First Aid & Emergency Kits'),
    (4, 'home-tools', 'Home Tool Kits'),
    (5, 'kitchen', 'Kitchen Essentials'),
    (6, 'wardrobe', 'Wardrobe Essentials'),
    (7, 'everyday-carry', 'Everyday Carry'),
    (8, 'technology', 'Technology & Gadgets'),
    (9, 'fitness', 'Fitness Equipment'),
    (10, 'travel', 'Travel Essentials'),
    (11, 'books', 'Books Worth Reading');

  INSERT INTO home_sections (position, kind, type_id, heading, intro) VALUES
    (1, 'statement', NULL, 'A better way to live.',
      'Learn what matters. Know what is worth owning. Become better at living.'),
    (2, 'featured-articles', NULL, 'Start here', ''),
    (3, 'latest-articles', NULL, 'Recently published', ''),
    (4, 'featured-products', NULL, 'Worth owning', 'Fewer, better things.'),
    (5, 'articles-of-type', (SELECT id FROM content_types WHERE slug = 'skills'),
      'Learn to do it yourself', ''),
    (6, 'collections', NULL, 'Collections', 'Everything you need for one thing, in one place.'),
    (7, 'articles-of-type', (SELECT id FROM content_types WHERE slug = 'buying-guides'),
      'Before you buy', ''),
    (8, 'categories', NULL, 'Browse by subject', ''),
    (9, 'newsletter', NULL, 'Letters from ComeOnLads',
      'One useful thing to learn or own, now and then.');
`;
