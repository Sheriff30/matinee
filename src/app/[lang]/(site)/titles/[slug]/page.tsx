import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { BookmarkButton } from '@/components/bookmark-button';
import { ForgetButton } from '@/components/forget-button';
import { Mark } from '@/components/mark';
import { Grid } from '@/components/shelf';
import { Stars } from '@/components/stars';
import { TitleMeta } from '@/components/title-meta';
import { cn } from '@/lib/cn';
import { to } from '@/lib/lang';
import { clock } from '@/lib/titles';
import { metadataOf } from '@/server/metadata';
import { getEpisodes, getMine, getScore, getTitles } from '@/server/titles';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string; slug: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { slug } = await params;
  const { lang } = await languageOf(params);
  const title = (await getTitles(lang)).find((each) => each.slug === slug);
  if (!title) return {};
  const meta = metadataOf({ lang, path: `/titles/${slug}`, title: title.name, description: title.about });
  return { ...meta, openGraph: { ...meta.openGraph, images: `/art/${slug}.webp` } };
};

export default async function TitlePage({ params }: Props) {
  const { slug } = await params;
  const { lang, t, formats } = await languageOf(params);
  const [titles, mine] = await Promise.all([getTitles(lang), getMine()]);
  const title = titles.find((each) => each.slug === slug);
  if (!title) notFound();
  const [episodes, score] = await Promise.all([
    title.category === 'series' ? getEpisodes(lang, slug) : [],
    getScore(slug),
  ]);
  const progress = mine.progress[slug];
  const isStarted = progress && !progress.isFinished;
  const alike = titles.filter((each) => each.genre === title.genre && each.slug !== slug).slice(0, 4);
  return (
    <div className="flex flex-col gap-10 md:gap-14">
      <article className="grid items-start gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
        <div className="relative overflow-hidden rounded-lg">
          {/* oxlint-disable-next-line nextjs/no-img-element -- already the size it is shown at */}
          <img
            src={title.isTrending ? `/art/wide/${slug}.webp` : `/art/${slug}.webp`}
            alt=""
            width={940}
            height={584}
            className="aspect-280/174 w-full object-cover"
          />
          <BookmarkButton
            slug={slug}
            name={title.name}
            isKept={mine.kept.includes(slug)}
            className="absolute end-4 top-4 size-10"
          />
        </div>
        <div className="flex flex-col gap-5">
          <div>
            <TitleMeta title={title} t={t} className="text-[15px]" />
            <h1 className="mt-2 text-[32px] leading-10 font-light tracking-[-0.5px] text-balance text-fg md:text-[44px] md:leading-13">
              {title.name}
            </h1>
          </div>
          <p className="text-lg leading-8 font-light text-pretty text-fg/90">{title.about}</p>
          <dl className="flex flex-wrap gap-x-8 gap-y-2 font-light text-fg-muted [&_dd]:text-md [&_dd]:text-fg">
            <div>
              <dt>{t('title.genre')}</dt>
              <dd>{t(`genres.${title.genre}`)}</dd>
            </div>
            <div>
              <dt>{t('title.length')}</dt>
              <dd>
                {title.category === 'series'
                  ? t('title.episodes', { count: episodes.length })
                  : t('title.minutes', { count: title.minutes })}
              </dd>
            </div>
            {score && (
              <div>
                <dt>{t('stars.everyone')}</dt>
                <dd>{t('stars.average', { average: formats.number(score.average), count: score.votes })}</dd>
              </div>
            )}
          </dl>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={to(lang, `/watch/${slug}`)}
              className="flex h-12 items-center gap-3 rounded-md bg-accent px-6 text-md font-medium text-accent-fg focus-ring transition-colors hover:bg-white"
            >
              <Mark name="play" className="size-6" />
              {isStarted ? t('watch.resume', { at: clock(progress.seconds) }) : t('watch.play')}
            </Link>
            {progress && <ForgetButton slug={slug} />}
          </div>
          <div className="flex items-center gap-4">
            <span className="font-light text-fg-muted">{t('stars.yours')}</span>
            <Stars slug={slug} stars={mine.stars[slug] ?? 0} />
          </div>
        </div>
      </article>
      {episodes.length > 0 && (
        <section>
          <h2 className="text-[20px] font-light text-fg md:text-[32px] md:leading-10">{t('title.all')}</h2>
          <ol className="mt-4 divide-y divide-border border-y border-border">
            {episodes.map(({ number, name, minutes }) => {
              const isHere = isStarted && progress.episode === number;
              return (
                <li key={number} className="relative flex items-center gap-5 py-4 text-md font-light hover:bg-surface">
                  <span className={cn('w-8 text-center text-xl text-fg-muted', isHere && 'text-accent')}>{number}</span>
                  <Link
                    href={to(lang, `/watch/${slug}?e=${number}`)}
                    className="min-w-0 grow truncate rounded-sm font-medium text-fg focus-ring after:absolute after:inset-0"
                  >
                    {name}
                  </Link>
                  <span className="text-fg-muted">
                    {isHere
                      ? t('watch.stopped', { at: clock(progress.seconds) })
                      : t('title.minutes', { count: minutes })}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}
      <Grid heading={t('title.alike')} titles={alike} mine={mine} lang={lang} t={t} />
    </div>
  );
}
