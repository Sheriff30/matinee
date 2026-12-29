import { readQuery, Results } from '@/components/results';
import { SearchBox } from '@/components/search-box';
import { Grid } from '@/components/shelf';
import { metadataOf } from '@/server/metadata';
import { getMine, getTitles } from '@/server/titles';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string | string[] }> };

export const generateMetadata = async ({ params }: Props) => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/series', title: t('nav.nav-series'), description: t('site.description') });
};

export default async function SeriesPage({ params, searchParams }: Props) {
  const { lang, t } = await languageOf(params);
  const [query, all, mine] = await Promise.all([readQuery(searchParams), getTitles(lang), getMine()]);
  const titles = all.filter(({ category }) => category === 'series');
  const shared = { titles, mine, lang, t };
  return (
    <>
      <h1 className="sr-only">{t('nav.nav-series')}</h1>
      <SearchBox query={query} label={t('search.series')} />
      <div className="mt-6 md:mt-8">
        {query ? <Results query={query} {...shared} /> : <Grid heading={t('nav.nav-series')} {...shared} />}
      </div>
    </>
  );
}
