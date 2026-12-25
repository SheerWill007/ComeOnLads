import { z } from 'zod';
import { imageId, line, publishing } from '../common/publishing.js';

export const collectionSchema = z.object({
  ...publishing,
  title: z
    .string()
    .trim()
    .min(1, 'Give it a title')
    .max(160, 'Keep the title under 160 characters'),
  summary: line(400),
  intro: line(5000),
  imageId,
  products: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        note: line(1000),
      }),
    )
    .max(100)
    .default([]),
});
export type CollectionInput = z.infer<typeof collectionSchema>;
