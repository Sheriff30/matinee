import { describe, expect, it } from 'vitest';

import { clock, plain, recommend, search, type Title } from './titles';

const title = (slug: string, genre: string, names = slug): Title => ({
  slug,
  names,
  genre,
  name: slug,
  year: 2020,
  category: 'movie',
  rating: 'E',
  minutes: 90,
  about: '',
  isTrending: false,
});
const ALL = [
  title('a', 'drama', 'Earth’s Untouched أرض لم تُمس'),
  title('b', 'space', 'Below Echo تحت الصدى'),
  title('c', 'comedy', 'Dogs كلاب'),
  title('d', 'space', 'Beyond Earth ما وراء الأرض'),
];

describe('searching', () => {
  it('finds a name in either language, however it is typed', () => {
    expect(search(ALL, ' EARTHS').map(({ slug }) => slug)).toEqual(['a']);
    expect(search(ALL, 'earth').map(({ slug }) => slug)).toEqual(['a', 'd']);
    expect(search(ALL, 'الارض').map(({ slug }) => slug)).toEqual(['d']);
    expect(search(ALL, 'الصدي').map(({ slug }) => slug)).toEqual(['b']);
  });

  it('gives everything for nothing', () => expect(search(ALL, '  ')).toHaveLength(4));
  it('drops marks', () => expect(plain('تُمَس')).toBe('تمس'));
});

describe('recommending', () => {
  it('leaves the order alone for somebody new', () => {
    expect(recommend(ALL, { kept: [], stars: {} })).toEqual(ALL);
  });

  it('puts what is like the kept ones first, and the disliked last', () => {
    expect(recommend(ALL, { kept: ['b'], stars: { a: 1 } }).map(({ slug }) => slug)).toEqual(['b', 'd', 'c', 'a']);
  });
});

it.each([
  [0, '00:00'],
  [75.9, '01:15'],
  [6127, '1:42:07'],
])('writes %d seconds as %s', (seconds, written) => expect(clock(seconds)).toBe(written));
