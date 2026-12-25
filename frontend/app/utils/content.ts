/** All the words inside some blocks. */
export const words = (content: Block[] = []): string =>
  content.map((block) => block.text ?? words(block.content)).join('')

export const headingId = (block: Block) =>
  words(block.content)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')

/** The main headings, for a list of what's in a long article. */
export const mainHeadings = (content: Block) =>
  (content.content ?? [])
    .filter(({ type, attrs }) => type === 'heading' && attrs?.level === 2)
    .map((block) => ({ id: headingId(block), text: words(block.content) }))
    .filter(({ id }) => id)
