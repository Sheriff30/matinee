import type { ReactNode } from 'react';

import type { Lang } from '@/lib/lang';
import type { Title } from '@/lib/titles';
import type { Translate } from '@/lib/words';
import type { Mine } from '@/server/titles';

import { TitleCard } from './title-card';

type Shared = { heading: ReactNode; titles: Title[]; mine: Mine; lang: Lang; t: Translate };
const HEADING =
  'text-[20px] leading-[25px] font-light tracking-[-0.3px] text-fg md:text-[32px] md:leading-10 md:tracking-[-0.5px]';

/** Titles in rows, as many as fit. */
export const Grid = ({ heading, titles, mine, lang, t }: Shared) => (
  <section>
    <h2 className={HEADING}>{heading}</h2>
    <ul className="mt-6 grid grid-cols-2 gap-x-3.75 gap-y-4 md:mt-6 md:grid-cols-3 md:gap-x-7.5 md:gap-y-6 lg:mt-8 xl:grid-cols-4 xl:gap-x-10 xl:gap-y-8">
      {titles.map((title, index) => (
        <li key={title.slug}>
          <TitleCard
            title={title}
            isKept={mine.kept.includes(title.slug)}
            progress={mine.progress[title.slug]}
            lang={lang}
            t={t}
            isFirst={index < 8}
          />
        </li>
      ))}
    </ul>
  </section>
);

/** Wide pictures that slide sideways, off the edge of the page. */
export const Reel = ({ heading, titles, mine, lang, t }: Shared) => (
  <section>
    <h2 className={HEADING}>{heading}</h2>
    <ul className="no-bar -me-4 mt-4 flex snap-x snap-mandatory scroll-ps-0 gap-4 overflow-x-auto py-1 pe-4 md:-me-6.25 md:mt-5 md:gap-10 md:pe-6.25 lg:-me-8 lg:pe-8">
      {titles.map((title) => (
        <li key={title.slug} className="shrink-0 snap-start">
          <TitleCard
            isWide
            isFirst
            title={title}
            isKept={mine.kept.includes(title.slug)}
            progress={mine.progress[title.slug]}
            lang={lang}
            t={t}
          />
        </li>
      ))}
    </ul>
  </section>
);
