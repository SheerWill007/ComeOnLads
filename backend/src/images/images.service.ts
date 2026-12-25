import {
  Injectable,
  NotFoundException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { Database } from '../database/database.js';

/** Every column that can point at a photo. */
const USES = [
  ['posts', 'image_id'],
  ['site', 'hero_image_id'],
  ['articles', 'image_id'],
  ['articles', 'social_image_id'],
  ['article_images', 'image_id'],
  ['products', 'image_id'],
  ['products', 'social_image_id'],
  ['collections', 'image_id'],
  ['collections', 'social_image_id'],
  ['content_types', 'image_id'],
  ['categories', 'image_id'],
  ['product_categories', 'image_id'],
];

@Injectable()
export class ImagesService {
  constructor(private readonly db: Database) {}

  async save(data: unknown, size: { width?: number; height?: number }) {
    const photo = checked(data);
    await this.removeUnused();
    const [image] = await this.db.query<{ id: string }>(
      `INSERT INTO images (type, data, width, height)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [photo.type, photo.data, size.width ?? null, size.height ?? null],
    );
    return image;
  }

  async saveSmall(id: string, data: unknown) {
    const photo = checked(data);
    await this.change('small = $2 WHERE id = $1 AND type = $3', [
      id,
      photo.data,
      photo.type,
    ]);
  }

  describe(id: string, alt: string) {
    return this.change('alt = $2 WHERE id = $1', [id, alt]);
  }

  async details(id: string) {
    const [image] = await this.db.query(
      'SELECT id, alt, width, height FROM images WHERE id = $1',
      [id],
    );
    if (!image) throw new NotFoundException('No such photo');
    return image;
  }

  async get(id: string, small: boolean) {
    const [image] = await this.db.query<{ type: string; data: Uint8Array }>(
      `SELECT type, ${small ? 'COALESCE(small, data)' : 'data'} AS data
       FROM images WHERE id = $1`,
      [id],
    );
    if (!image) throw new NotFoundException('No such photo');
    return image;
  }

  private async change(sql: string, params: unknown[]) {
    const changed = await this.db.query(
      `UPDATE images SET ${sql} RETURNING id`,
      params,
    );
    if (!changed.length) throw new NotFoundException('No such photo');
  }

  /** Photos that were replaced, or uploaded for something never saved. */
  private removeUnused() {
    return this.db.query(`
      DELETE FROM images
      WHERE created_at < now() - interval '1 day'
        ${USES.map(
          ([table, column]) =>
            `AND NOT EXISTS (SELECT 1 FROM ${table} WHERE ${column} = images.id)`,
        ).join('\n        ')}
    `);
  }
}

function checked(data: unknown) {
  const type = Buffer.isBuffer(data) ? imageType(data) : null;
  if (!type) {
    throw new UnsupportedMediaTypeException('Use a JPEG, PNG or WebP photo');
  }
  return { type, data };
}

/** Goes by the file's own first bytes, not by what the sender says it is. */
export function imageType(data: Buffer) {
  if (data.subarray(0, 3).toString('hex') === 'ffd8ff') return 'image/jpeg';
  if (data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') {
    return 'image/png';
  }
  if (
    data.subarray(0, 4).toString('latin1') === 'RIFF' &&
    data.subarray(8, 12).toString('latin1') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}
