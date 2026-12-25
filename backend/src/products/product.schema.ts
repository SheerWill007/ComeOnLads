import { z } from 'zod';
import { imageId, line, publishing } from '../common/publishing.js';

export const productSchema = z.object({
  ...publishing,
  name: z
    .string()
    .trim()
    .min(1, 'Give it a name')
    .max(160, 'Keep the name under 160 characters'),
  summary: line(400),
  reason: line(5000),
  features: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  categoryId: z.number().int().positive().nullable().default(null),
  imageId,
  merchant: line(120),
  url: z
    .url({
      protocol: /^https?$/,
      error: 'The shop link needs to be a full web address, with https://',
    })
    .max(2000)
    .nullable()
    .default(null),
  isAffiliate: z.boolean().default(false),
  price: z
    .string()
    .regex(/^\d{1,8}(\.\d{1,2})?$/, 'Write the price as a number, like 24.99')
    .nullable()
    .default(null),
  currency: z
    .string()
    .regex(/^[A-Z]{3}$/, 'Use a three-letter currency, like GBP')
    .default('GBP'),
  priceCheckedOn: z.iso.date().nullable().default(null),
  alternatives: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        tier: z.enum(['budget', 'mid-range', 'premium']),
      }),
    )
    .max(12)
    .default([]),
});
export type ProductInput = z.infer<typeof productSchema>;
