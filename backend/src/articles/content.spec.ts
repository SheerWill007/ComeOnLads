import { summarise, type Block } from './content.js';

const paragraph = (...words: string[]): Block => ({
  type: 'paragraph',
  content: words.map((text) => ({ type: 'text', text })),
});

describe('summarise', () => {
  it('joins the words, keeping blocks apart but not split words', () => {
    const { text } = summarise({
      type: 'doc',
      content: [paragraph('un', 'believ', 'able'), paragraph('Next')],
    });
    expect(text).toBe('unbelievable Next');
  });

  it('collects each thing it refers to once, however deep', () => {
    const card = { type: 'productCard', attrs: { productId: 4, note: 'Good' } };
    const found = summarise({
      type: 'doc',
      content: [
        card,
        { type: 'blockquote', content: [card] },
        {
          type: 'productGroup',
          attrs: { heading: 'Kit', productIds: [4, 7], layout: 'cards' },
        },
        { type: 'photo', attrs: { imageId: 'abc', caption: 'A knot' } },
        { type: 'relatedArticles', attrs: { articleIds: [2] } },
      ],
    });
    expect(found).toMatchObject({
      productIds: [4, 7],
      imageIds: ['abc'],
      articleIds: [2],
      text: 'Good Good Kit A knot',
    });
  });

  it('never says a page takes no time to read', () => {
    expect(summarise({ type: 'doc', content: [] }).readingMinutes).toBe(1);
  });
});
