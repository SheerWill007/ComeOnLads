import { TaskItem, TaskList } from '@tiptap/extension-list'
import { TableKit } from '@tiptap/extension-table'
import { Placeholder } from '@tiptap/extensions'
import StarterKit from '@tiptap/starter-kit'
import { Node, VueNodeViewRenderer } from '@tiptap/vue-3'
import type { Component } from 'vue'
import PhotoBlock from './PhotoBlock.vue'
import ProductCardBlock from './ProductCardBlock.vue'
import ProductGroupBlock from './ProductGroupBlock.vue'
import RelatedArticlesBlock from './RelatedArticlesBlock.vue'

/**
 * A block with its own form inside the editor. Its attributes are what gets
 * saved, so they have to match backend/src/articles/content.ts.
 */
const block = (name: string, attributes: Record<string, unknown>, view: Component) =>
  Node.create({
    name,
    group: 'block',
    atom: true,
    draggable: true,
    // Written out as data attributes so that cutting and pasting keeps them.
    addAttributes: () =>
      Object.fromEntries(
        Object.entries(attributes).map(([key, value]) => [
          key,
          {
            default: value,
            parseHTML: (element: HTMLElement) => JSON.parse(element.getAttribute(`data-${key}`) ?? 'null') ?? value,
            renderHTML: (all: Record<string, unknown>) => ({ [`data-${key}`]: JSON.stringify(all[key]) }),
          },
        ]),
      ),
    parseHTML: () => [{ tag: `div[data-block="${name}"]` }],
    renderHTML: ({ HTMLAttributes }) => ['div', { 'data-block': name, ...HTMLAttributes }],
    addNodeView: () => VueNodeViewRenderer(view),
  })

export const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    underline: false,
    link: { openOnClick: false, defaultProtocol: 'https' },
  }),
  Placeholder.configure({ placeholder: 'Start writing…' }),
  TaskList,
  TaskItem.configure({ nested: false }),
  TableKit.configure({ table: { resizable: false } }),
  block('photo', { imageId: null, caption: '' }, PhotoBlock),
  block('productCard', { productId: null, note: '' }, ProductCardBlock),
  block('productGroup', { heading: '', productIds: [], layout: 'cards' }, ProductGroupBlock),
  block('relatedArticles', { articleIds: [] }, RelatedArticlesBlock),
]
