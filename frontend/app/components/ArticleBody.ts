import { h, type PropType, type VNodeChild } from 'vue'
import { ArticleCard, NuxtLink, ProductFeature, ProductTable, ProductTile, SitePhoto } from '#components'

/**
 * Draws an article's blocks. Nothing in an article is ever treated as HTML:
 * each block becomes one of the elements below, or nothing at all.
 *
 * Products are looked up by number in what the backend sent, so they're always
 * as they are now, and one that isn't published is left out.
 */
export default defineComponent({
  props: {
    content: { type: Object as PropType<Block>, required: true },
    products: { type: Array as PropType<Product[]>, default: () => [] },
    images: { type: Array as PropType<Image[]>, default: () => [] },
    related: { type: Array as PropType<ArticleSummary[]>, default: () => [] },
  },
  setup(props) {
    const pick = <T extends { id: unknown }>(all: T[], ids: unknown) =>
      ((ids as unknown[]) ?? []).flatMap((id) => all.find((each) => each.id === id) ?? [])

    const inline = ({ text, marks = [] }: Block): VNodeChild =>
      marks.reduce<VNodeChild>((inner, { type, attrs }) => {
        if (type === 'bold') return h('strong', [inner])
        if (type === 'italic') return h('em', [inner])
        if (type === 'strike') return h('s', [inner])
        if (type !== 'link') return inner
        const to = String(attrs?.href)
        return h(NuxtLink, { to, ...(to.startsWith('http') && { rel: 'noopener' }) }, () => [inner])
      }, text ?? '')

    const cell = (tag: 'th' | 'td', { attrs = {}, content }: Block) =>
      h(tag, { colspan: attrs.colspan, rowspan: attrs.rowspan }, draw(content))

    const blocks: Record<string, (block: Block, key: number) => VNodeChild> = {
      text: inline,
      hardBreak: () => h('br'),
      paragraph: ({ content }) => h('p', draw(content)),
      heading: (block) => h(`h${block.attrs?.level}`, { id: headingId(block) }, draw(block.content)),
      bulletList: ({ content }) => h('ul', draw(content)),
      orderedList: ({ content, attrs }) => h('ol', { start: attrs?.start }, draw(content)),
      listItem: ({ content }) => h('li', draw(content)),
      taskList: ({ content }) => h('ul', { class: 'checklist' }, draw(content)),
      taskItem: ({ content, attrs }) =>
        h('li', [
          h('label', [
            h('input', { type: 'checkbox', checked: attrs?.checked, 'aria-label': words(content) }),
            h('div', draw(content)),
          ]),
        ]),
      blockquote: ({ content }) => h('blockquote', draw(content)),
      horizontalRule: () => h('hr'),
      table: ({ content }) =>
        h('div', { class: 'table', role: 'region', 'aria-label': 'Table', tabindex: 0 }, [
          h('table', [h('tbody', draw(content))]),
        ]),
      tableRow: ({ content }) => h('tr', draw(content)),
      tableHeader: (block) => cell('th', block),
      tableCell: (block) => cell('td', block),
      photo: ({ attrs }) => {
        const [image] = pick(props.images, [attrs?.imageId])
        if (!image) return null
        return h('figure', { class: 'wide' }, [
          h('div', { class: 'mounted' }, [h(SitePhoto, { image, sizes: '(max-width: 56rem) 92vw, 52rem' })]),
          attrs?.caption ? h('figcaption', String(attrs.caption)) : null,
        ])
      },
      productCard: ({ attrs }) => {
        const [product] = pick(props.products, [attrs?.productId])
        return product ? h(ProductFeature, { product, note: String(attrs?.note ?? ''), class: 'wide' }) : null
      },
      productGroup: ({ attrs }) => {
        const products = pick(props.products, attrs?.productIds)
        if (!products.length) return null
        const heading = String(attrs?.heading ?? '')
        return h('section', { class: 'group wide' }, [
          heading ? h('h3', heading) : null,
          attrs?.layout === 'table'
            ? h(ProductTable, { products, caption: heading })
            : h('div', { class: 'tiles' }, products.map((product) => h(ProductTile, { product, key: product.id }))),
        ])
      },
      relatedArticles: ({ attrs }) => {
        const articles = pick(props.related, attrs?.articleIds)
        if (!articles.length) return null
        return h('section', { class: 'group' }, [
          h('h3', 'Read next'),
          ...articles.map((article) => h(ArticleCard, { article, look: 'row', key: article.id })),
        ])
      },
    }

    const draw = (content: Block[] = []): VNodeChild[] =>
      content.map((block, index) => blocks[block.type]?.(block, index))

    return () => h('div', { class: 'prose' }, draw(props.content.content))
  },
})
