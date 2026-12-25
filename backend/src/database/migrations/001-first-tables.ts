// "IF NOT EXISTS" because databases older than these updates have the tables.
export default `
  CREATE TABLE IF NOT EXISTS posts (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug       TEXT NOT NULL UNIQUE,
    title      TEXT NOT NULL,
    kind       TEXT NOT NULL CHECK (kind IN ('do', 'have')),
    body       TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS images (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type       TEXT NOT NULL,
    data       BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  ALTER TABLE posts ADD COLUMN IF NOT EXISTS
    image_id UUID REFERENCES images (id);
  CREATE TABLE IF NOT EXISTS site (
    only_row      BOOLEAN PRIMARY KEY DEFAULT true CHECK (only_row),
    hero_image_id UUID REFERENCES images (id)
  );
  INSERT INTO site DEFAULT VALUES ON CONFLICT DO NOTHING;
  CREATE TABLE IF NOT EXISTS login_attempts (
    at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
`;
