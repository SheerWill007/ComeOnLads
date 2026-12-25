import {
  Injectable,
  NotFoundException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { Database } from '../database.module.js';

@Injectable()
export class ImagesService {
  constructor(private readonly db: Database) {}

  async save(data: unknown) {
    const type = Buffer.isBuffer(data) ? imageType(data) : null;
    if (!type) {
      throw new UnsupportedMediaTypeException('Use a JPEG, PNG or WebP photo');
    }
    await this.removeUnused();
    const [image] = await this.db.query<{ id: string }>(
      'INSERT INTO images (type, data) VALUES ($1, $2) RETURNING id',
      [type, data],
    );
    return image;
  }

  async get(id: string) {
    const [image] = await this.db.query<{ type: string; data: Uint8Array }>(
      'SELECT type, data FROM images WHERE id = $1',
      [id],
    );
    if (!image) throw new NotFoundException('No such photo');
    return image;
  }

  /** Photos that were replaced, or uploaded for a post that was never saved. */
  private removeUnused() {
    return this.db.query(`
      DELETE FROM images
      WHERE created_at < now() - interval '1 day'
        AND NOT EXISTS (SELECT 1 FROM posts WHERE image_id = images.id)
        AND NOT EXISTS (SELECT 1 FROM site WHERE hero_image_id = images.id)
    `);
  }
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
