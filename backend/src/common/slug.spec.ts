import { slugify } from './slug.js';

describe('slugify', () => {
  it.each([
    ['A decent suit', 'a-decent-suit'],
    ["Your dad's toolbox", 'your-dads-toolbox'],
    ['Iron a shirt (properly)', 'iron-a-shirt-properly'],
    ['Café & crème', 'cafe-creme'],
    ['???', 'untitled'],
    [`${'word '.repeat(40)}`, `${'word-'.repeat(20)}`.slice(0, -1)],
  ])('turns %j into %j', (title, slug) => {
    expect(slugify(title)).toBe(slug);
  });
});
