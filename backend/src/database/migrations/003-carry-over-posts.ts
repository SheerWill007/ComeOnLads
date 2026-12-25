/**
 * Things to do become skills, and things to have become products. They were
 * already public, so they stay public. The posts themselves are left alone.
 */
export default String.raw`
  INSERT INTO articles (
    type_id, slug, title, author, image_id, content, body_text,
    reading_minutes, status, published_at, created_at
  )
  SELECT
    (SELECT id FROM content_types WHERE slug = 'skills'),
    slug, title, (SELECT author FROM site), image_id,
    jsonb_build_object('type', 'doc', 'content', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'type', 'paragraph',
          'content', jsonb_build_array(
            jsonb_build_object('type', 'text', 'text', btrim(words))
          )
        ) ORDER BY place
      )
      FROM regexp_split_to_table(body, '\n+') WITH ORDINALITY AS t (words, place)
      WHERE btrim(words) <> ''
    ), '[]')),
    body,
    greatest(1, round(array_length(regexp_split_to_array(btrim(body), '\s+'), 1) / 220.0)),
    'published', created_at, created_at
  FROM posts WHERE kind = 'do' ORDER BY id;

  INSERT INTO products (
    slug, name, reason, image_id, status, published_at, created_at
  )
  SELECT slug, title, body, image_id, 'published', created_at, created_at
  FROM posts WHERE kind = 'have' ORDER BY id;
`;
