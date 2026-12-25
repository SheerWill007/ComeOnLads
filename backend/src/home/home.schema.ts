import { z } from 'zod';
import { imageId, line } from '../common/publishing.js';

export const siteSchema = z.object({
  heroImageId: imageId,
  heroTitle: z.string().trim().min(1, 'The hero needs a title').max(60),
  heroLine: line(120),
  heroText: line(400),
  author: line(120),
  disclosure: z
    .string()
    .trim()
    .min(1, 'Readers have to be told about affiliate links')
    .max(1000),
});
export type Site = z.infer<typeof siteSchema>;

export const homeSchema = z.object({
  sections: z
    .array(
      z
        .object({
          kind: z.enum([
            'statement',
            'featured-articles',
            'latest-articles',
            'articles-of-type',
            'featured-products',
            'collections',
            'categories',
            'newsletter',
          ]),
          typeId: z.number().int().positive().nullable().default(null),
          heading: z
            .string()
            .trim()
            .min(1, 'Every part needs a heading')
            .max(120),
          intro: line(600),
          visible: z.boolean(),
        })
        .refine(
          ({ kind, typeId }) => (kind === 'articles-of-type') === !!typeId,
          'Choose which section to show articles from',
        ),
    )
    .max(30),
});
export type Home = z.infer<typeof homeSchema>;
export type HomeSection = Home['sections'][number];
