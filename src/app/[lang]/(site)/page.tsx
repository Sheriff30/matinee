import { readQuery, Results } from '@/components/results';
import { SearchBox } from '@/components/search-box';
import { Grid, Reel } from '@/components/shelf';
import { recommend } from '@/lib/titles';
import { metadataOf } from '@/server/metadata';
import { getMine, getTitles } from '@/server/titles';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string | string[] }> };

export const generateMetadata = async ({ params }: Props) => {
  const { lang, t } = await languageOf(params);
  return {
    ...metadataOf({ lang, path: '/', title: t('site.name'), description: t('site.description') }),
    title: { absolute: `${t('site.name')} · ${t('home.title')}` },
  };
};

export default async function HomePage({ params, searchParams }: Props) {
  const { lang, t } = await languageOf(params);
  const [query, titles, mine] = await Promise.all([readQuery(searchParams), getTitles(lang), getMine()]);
  const shared = { mine, lang, t };
  const watching = mine.watching.flatMap((slug) => titles.find((title) => title.slug === slug) ?? []);
  return (
    <>
      <h1 className="sr-only">{t('home.title')}</h1>
      <SearchBox query={query} label={t('search.all')} />
      <div className="mt-6 flex flex-col gap-6 md:mt-8 md:gap-10">
        {query ? (
          <Results query={query} titles={titles} {...shared} />
        ) : (
          <>
            {watching.length > 0 && <Reel heading={t('home.continue')} titles={watching} {...shared} />}
            <Reel heading={t('home.trending')} titles={titles.filter(({ isTrending }) => isTrending)} {...shared} />
            <Grid
              heading={t('home.recommended')}
              titles={recommend(titles, mine).filter(({ isTrending }) => !isTrending)}
              {...shared}
            />
          </>
        )}
      </div>
    </>
  );
}
