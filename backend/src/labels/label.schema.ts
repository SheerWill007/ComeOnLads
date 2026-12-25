import { z } from 'zod';
import { imageId, line } from '../common/publishing.js';

export const labelSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Give it a name')
    .max(80, 'Keep the name under 80 characters'),
  slug: line(120),
  description: line(600),
  imageId,
  inMenu: z.boolean().default(true),
});
export type LabelInput = z.infer<typeof labelSchema>;

export const orderSchema = z.object({
  ids: z.array(z.number().int().positive()).max(500),
});
