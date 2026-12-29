export type Title = {
  slug: string;
  name: string;
  /** Its name in both languages, to be found by either. */
  names: string;
  year: number;
  category: 'movie' | 'series';
  rating: 'E' | 'PG' | '18+';
  genre: string;
  minutes: number;
  about: string;
  isTrending: boolean;
};
export type Section = 'all' | Title['category'] | 'bookmarked';

/** Letters as they are typed in a hurry: no accents, one kind of alef, no vowel marks. */
export const plain = (text: string) =>
  text
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f\u064b-\u0655’']/g, '')
    .replaceAll(/[أإآ]/g, 'ا')
    .replaceAll('ة', 'ه')
    .replaceAll('ى', 'ي')
    .toLowerCase()
    .trim();

export const search = (titles: Title[], query: string) => {
  const asked = plain(query);
  return asked ? titles.filter(({ names }) => plain(names).includes(asked)) : titles;
};

type Taste = { kept: string[]; stars: Record<string, number> };

/** The order for one person: what is like the things they kept and liked goes first. Nothing known, nothing moved. */
export const recommend = (titles: Title[], { kept, stars }: Taste) => {
  const likes: Record<string, number> = {};
  for (const { slug, genre } of titles) {
    const liked = (kept.includes(slug) ? 1 : 0) + (stars[slug] ? stars[slug] - 3 : 0);
    if (liked) likes[genre] = (likes[genre] ?? 0) + liked;
  }
  // Stable: equals keep the order they came in.
  return titles.toSorted((a, b) => (likes[b.genre] ?? 0) - (likes[a.genre] ?? 0));
};

/** "1:42:07", or "42:07" for less than an hour. */
export const clock = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  const [hours, minutes, rest] = [Math.floor(whole / 3600), Math.floor(whole / 60) % 60, whole % 60];
  const two = (value: number) => String(value).padStart(2, '0');
  return hours ? `${hours}:${two(minutes)}:${two(rest)}` : `${two(minutes)}:${two(rest)}`;
};
