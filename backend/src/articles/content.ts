import { z } from 'zod';

/**
 * An article is a tree of blocks, saved as JSON. Only what's listed here is
 * accepted, and anything else in a block is dropped.
 *
 * To add a kind of block: add it to this list, to the editor's extensions
 * (frontend/app/editor) and to ArticleBody.ts, which draws it for readers.
 */
export interface Block {
  type: string;
  attrs?: Record<string, unknown>;
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: Block[];
}

const SAFE_LINK = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;
const id = z.number().int().positive();
const span = z.number().int().min(1).max(20).default(1);

const mark = z.discriminatedUnion('type', [
  z.object({ type: z.enum(['bold', 'italic', 'strike']) }),
  z.object({
    type: z.literal('link'),
    attrs: z.object({
      href: z.string().regex(SAFE_LINK, 'Links need to start with https://'),
    }),
  }),
]);

const blocks: z.ZodType<Block[]> = z.lazy(() => z.array(block).max(2000));

const plain = <Name extends string>(...names: Name[]) =>
  z.object({ type: z.enum(names), content: blocks.optional() });

const withAttrs = <Name extends string, Attrs extends z.ZodRawShape>(
  name: Name,
  attrs: Attrs,
) =>
  z.object({
    type: z.literal(name),
    attrs: z.object(attrs),
    content: blocks.optional(),
  });

const cell = { colspan: span, rowspan: span };

const block = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('text'),
    text: z.string().max(50_000),
    marks: z.array(mark).optional(),
  }),
  plain(
    'paragraph',
    'bulletList',
    'listItem',
    'taskList',
    'blockquote',
    'horizontalRule',
    'hardBreak',
    'table',
    'tableRow',
  ),
  withAttrs('heading', { level: z.union([z.literal(2), z.literal(3)]) }),
  withAttrs('orderedList', { start: z.number().int().default(1) }),
  withAttrs('taskItem', { checked: z.boolean().default(false) }),
  withAttrs('tableHeader', cell),
  withAttrs('tableCell', cell),
  withAttrs('photo', { imageId: z.uuid(), caption: z.string().max(500) }),
  withAttrs('productCard', { productId: id, note: z.string().max(1000) }),
  withAttrs('productGroup', {
    heading: z.string().max(200),
    productIds: z.array(id).max(24),
    layout: z.enum(['cards', 'table']),
  }),
  withAttrs('relatedArticles', { articleIds: z.array(id).max(12) }),
]);

export const documentSchema = z.object({
  type: z.literal('doc'),
  content: blocks.default([]),
});
export type Document = z.infer<typeof documentSchema>;

const WORDS_PER_MINUTE = 220;

/** The words in an article, and the ids of everything it refers to. */
export function summarise(document: Document) {
  const words: string[] = [];
  const products = new Set<number>();
  const images = new Set<string>();
  const articles = new Set<number>();

  const visit = ({ type, text, attrs, content }: Block) => {
    if (text) words.push(text);
    if (type === 'photo') {
      images.add(attrs!.imageId as string);
      words.push(attrs!.caption as string);
    } else if (type === 'productCard') {
      products.add(attrs!.productId as number);
      words.push(attrs!.note as string);
    } else if (type === 'productGroup') {
      words.push(attrs!.heading as string);
      for (const each of attrs!.productIds as number[]) products.add(each);
    } else if (type === 'relatedArticles') {
      for (const each of attrs!.articleIds as number[]) articles.add(each);
    }
    content?.forEach(visit);
    // Bold text in the middle of a word isn't a new word, but a new block is.
    if (type !== 'text') words.push(' ');
  };
  document.content.forEach(visit);

  const text = words.join('').replace(/\s+/g, ' ').trim();
  const count = text ? text.split(' ').length : 0;
  return {
    text,
    readingMinutes: Math.max(1, Math.round(count / WORDS_PER_MINUTE)),
    productIds: [...products],
    imageIds: [...images],
    articleIds: [...articles],
  };
}
