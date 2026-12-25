import { z } from 'zod';

export const postSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Give it a title')
    .max(120, 'Keep the title under 120 characters'),
  kind: z.enum(['do', 'have'], 'Pick "do" or "have"'),
  body: z
    .string()
    .trim()
    .max(20_000, 'Keep the details under 20,000 characters')
    .default(''),
  imageId: z.uuid().nullable().default(null),
});

export type PostInput = z.infer<typeof postSchema>;

export interface PostSummary {
  slug: string;
  title: string;
  kind: 'do' | 'have';
  createdAt: Date;
  imageId: string | null;
}

export interface Post extends PostSummary {
  body: string;
}
