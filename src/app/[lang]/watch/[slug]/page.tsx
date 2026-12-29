import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Player } from '@/components/player';
import { metadataOf } from '@/server/metadata';
import { getEpisodes, getMine, getTitles } from '@/server/titles';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<{ e?: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { slug } = await params;
  const { lang } = await languageOf(params);
  const title = (await getTitles(lang)).find((each) => each.slug === slug);
  return title ? metadataOf({ lang, path: `/watch/${slug}`, title: title.name, isPrivate: true }) : {};
};

export default async function WatchPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { lang } = await languageOf(params);
  const [titles, mine, { e }] = await Promise.all([getTitles(lang), getMine(), searchParams]);
  const title = titles.find((each) => each.slug === slug);
  if (!title) notFound();
  const episodes = title.category === 'series' ? await getEpisodes(lang, slug) : [];
  const progress = mine.progress[slug];
  // The one asked for; otherwise the one they were on.
  const number = Number(e) || (progress && !progress.isFinished ? progress.episode : 1);
  const episode = episodes.find((each) => each.number === number) ?? episodes[0] ?? null;
  const length = (episode?.minutes ?? title.minutes) * 60;
  const isSame = progress && !progress.isFinished && progress.episode === (episode?.number ?? 1);
  return (
    <main>
      <Player
        key={episode?.number ?? 0}
        slug={slug}
        name={title.name}
        about={title.about}
        image={title.isTrending ? `/art/wide/${slug}.webp` : `/art/${slug}.webp`}
        episode={episode}
        next={episodes.find((each) => each.number === (episode?.number ?? 0) + 1)?.number ?? null}
        length={length}
        start={isSame && progress.seconds < length ? progress.seconds : 0}
      />
    </main>
  );
}
