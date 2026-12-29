import { readQuery, Results } from '@/components/results';
import { SearchBox } from '@/components/search-box';
import { Grid } from '@/components/shelf';
import { metadataOf } from '@/server/metadata';
import { getMine, getTitles } from '@/server/titles';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string | string[] }> };

export const generateMetadata = async ({ params }: Props) => {
  const { lang, t } = await languageOf(params);
  return metadataOf({
    lang,
    path: '/bookmarked',
    title: t('account.bookmarked'),
    description: t('site.description'),
    isPrivate: true,
  });
};

export default async function BookmarkedPage({ params, searchParams }: Props) {
  const { lang, t } = await languageOf(params);
  const [query, all, mine] = await Promise.all([readQuery(searchParams), getTitles(lang), getMine()]);
  const kept = mine.kept.flatMap((slug) => all.find((title) => title.slug === slug) ?? []);
  const shared = { mine, lang, t };
  const movies = kept.filter(({ category }) => category === 'movie');
  const series = kept.filter(({ category }) => category === 'series');
  return (
    <>
      <h1 className="sr-only">{t('account.bookmarked')}</h1>
      <SearchBox query={query} label={t('search.kept')} />
      <div className="mt-6 flex flex-col gap-6 md:mt-8 md:gap-10">
        {query && <Results query={query} titles={kept} {...shared} />}
        {!query && kept.length === 0 && (
          <div className="flex flex-col items-start gap-3 py-10">
            <p className="text-[20px] font-light text-fg md:text-[32px]">{t('bookmark.none')}</p>
            <p className="max-w-lg text-md font-light text-fg-muted">{t('bookmark.noneText')}</p>
          </div>
        )}
        {!query && movies.length > 0 && <Grid heading={t('bookmark.movies')} titles={movies} {...shared} />}
        {!query && series.length > 0 && <Grid heading={t('bookmark.series')} titles={series} {...shared} />}
      </div>
    </>
  );
}
