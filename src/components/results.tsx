import type { Lang } from '@/lib/lang';
import { search, type Title } from '@/lib/titles';
import type { Translate } from '@/lib/words';
import type { Mine } from '@/server/titles';

import { Grid } from './shelf';

type Props = { query: string; titles: Title[]; mine: Mine; lang: Lang; t: Translate };

export function Results({ query, titles, mine, lang, t }: Props) {
  const found = search(titles, query);
  return (
    <Grid heading={t('search.found', { count: found.length, query })} titles={found} mine={mine} lang={lang} t={t} />
  );
}

export const readQuery = async (searchParams: Promise<{ q?: string | string[] }>) => {
  const { q } = await searchParams;
  return typeof q === 'string' ? q.trim().slice(0, 60) : '';
};
