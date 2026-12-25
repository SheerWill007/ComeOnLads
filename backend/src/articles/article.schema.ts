import { z } from 'zod';
import { imageId, line, publishing } from '../common/publishing.js';
import { documentSchema } from './content.js';

export const articleSchema = z.object({
  ...publishing,
  title: z
    .string()
    .trim()
    .min(1, 'Give it a title')
    .max(160, 'Keep the title under 160 characters'),
  summary: line(400),
  author: line(120),
  typeId: z.number('Choose a section').int().positive(),
  categoryId: z.number().int().positive().nullable().default(null),
  imageId,
  tags: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  content: documentSchema,
});
export type ArticleInput = z.infer<typeof articleSchema>;

export const articleListSchema = z.object({
  type: z.string().max(120).optional(),
  category: z.string().max(120).optional(),
  tag: z.string().max(120).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});
export type ArticleList = z.infer<typeof articleListSchema>;
