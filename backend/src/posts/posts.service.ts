import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseSync } from 'node:sqlite';
import type { Post, PostInput, PostSummary } from './post.schema.js';

const SUMMARY = 'slug, title, kind, created_at AS createdAt';
const FULL = `${SUMMARY}, body`;

@Injectable()
export class PostsService {
  constructor(private readonly db: DatabaseSync) {}

  list() {
    return this.db
      .prepare(`SELECT ${SUMMARY} FROM posts ORDER BY id DESC`)
      .all() as unknown as PostSummary[];
  }

  get(slug: string) {
    return found(
      this.db.prepare(`SELECT ${FULL} FROM posts WHERE slug = ?`).get(slug),
    );
  }

  create({ title, kind, body }: PostInput) {
    return found(
      this.db
        .prepare(
          `INSERT INTO posts (slug, title, kind, body, created_at)
           VALUES (?, ?, ?, ?, ?) RETURNING ${FULL}`,
        )
        .get(this.freeSlug(title), title, kind, body, new Date().toISOString()),
    );
  }

  // The slug never changes, so links people have shared keep working.
  update(slug: string, { title, kind, body }: PostInput) {
    return found(
      this.db
        .prepare(
          `UPDATE posts SET title = ?, kind = ?, body = ?
           WHERE slug = ? RETURNING ${FULL}`,
        )
        .get(title, kind, body, slug),
    );
  }

  remove(slug: string) {
    const { changes } = this.db
      .prepare('DELETE FROM posts WHERE slug = ?')
      .run(slug);
    if (!changes) throw new NotFoundException('No such post');
  }

  private freeSlug(title: string) {
    const base = slugify(title);
    const taken = this.db.prepare('SELECT 1 FROM posts WHERE slug = ?');
    let slug = base;
    for (let n = 2; taken.get(slug); n++) slug = `${base}-${n}`;
    return slug;
  }
}

function found(row: unknown) {
  if (!row) throw new NotFoundException('No such post');
  return row as Post;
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
