import { Injectable, NotFoundException } from '@nestjs/common';
import { Database } from '../database.module.js';
import type { Post, PostInput, PostSummary } from './post.schema.js';

const SUMMARY =
  'slug, title, kind, created_at AS "createdAt", image_id AS "imageId"';
const FULL = `${SUMMARY}, body`;

@Injectable()
export class PostsService {
  constructor(private readonly db: Database) {}

  list() {
    return this.db.query<PostSummary>(
      `SELECT ${SUMMARY} FROM posts ORDER BY id DESC`,
    );
  }

  async get(slug: string) {
    return found(
      await this.db.query<Post>(`SELECT ${FULL} FROM posts WHERE slug = $1`, [
        slug,
      ]),
    );
  }

  async create({ title, kind, body, imageId }: PostInput) {
    const base = slugify(title);
    for (let n = 1; ; n++) {
      const [post] = await this.db.query<Post>(
        `INSERT INTO posts (slug, title, kind, body, image_id)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (slug) DO NOTHING RETURNING ${FULL}`,
        [n === 1 ? base : `${base}-${n}`, title, kind, body, imageId],
      );
      if (post) return post;
    }
  }

  // The slug never changes, so links people have shared keep working.
  async update(slug: string, { title, kind, body, imageId }: PostInput) {
    return found(
      await this.db.query<Post>(
        `UPDATE posts SET title = $1, kind = $2, body = $3, image_id = $4
         WHERE slug = $5 RETURNING ${FULL}`,
        [title, kind, body, imageId, slug],
      ),
    );
  }

  async remove(slug: string) {
    found(
      await this.db.query('DELETE FROM posts WHERE slug = $1 RETURNING slug', [
        slug,
      ]),
    );
  }
}

function found<Row>([row]: Row[]) {
  if (!row) throw new NotFoundException('No such post');
  return row;
}

export function slugify(title: string) {
  return (
    title
      .normalize('NFKD')
      .replace(/[\u0300-\u036f'’]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'post'
  );
}
