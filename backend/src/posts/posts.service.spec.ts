import { slugify } from './posts.service.js';

describe('slugify', () => {
  it.each([
    ['A decent suit', 'a-decent-suit'],
    ["Your dad's toolbox", 'your-dads-toolbox'],
    ['Iron a shirt (properly)', 'iron-a-shirt-properly'],
    ['Café & crème', 'cafe-creme'],
    ['???', 'post'],
  ])('turns %j into %j', (title, slug) => {
    expect(slugify(title)).toBe(slug);
  });
});
