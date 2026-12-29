import Link from 'next/link';

import { cn } from '@/lib/cn';
import { type Lang, to } from '@/lib/lang';
import type { Title } from '@/lib/titles';
import type { Translate } from '@/lib/words';
import type { Progress } from '@/server/titles';

import { BookmarkButton } from './bookmark-button';
import { Mark } from './mark';
import { TitleMeta } from './title-meta';

type Props = {
  title: Title;
  isKept: boolean;
  lang: Lang;
  t: Translate;
  progress?: Progress;
  isWide?: boolean;
  isFirst?: boolean;
};

/** A picture that leads to a title, with a way to keep it and, under a pointer, a way to play it. */
export function TitleCard({ title, isKept, lang, t, progress, isWide, isFirst }: Props) {
  const { slug, name, minutes } = title;
  const watched = progress && !progress.isFinished ? Math.min(100, (progress.seconds / (minutes * 60)) * 100) : 0;
  return (
    <article className={cn('group relative', isWide && 'h-35 w-60 md:h-57.5 md:w-117.5')}>
      <div
        className={cn(
          'relative overflow-hidden rounded-lg bg-surface',
          isWide ? 'size-full' : 'aspect-164/110 md:aspect-220/140 xl:aspect-280/174',
        )}
      >
        {/* oxlint-disable-next-line nextjs/no-img-element -- already the size it is shown at */}
        <img
          src={isWide && title.isTrending ? `/art/wide/${slug}.webp` : `/art/${slug}.webp`}
          alt=""
          width={isWide ? 940 : 560}
          height={isWide ? 460 : 348}
          loading={isFirst ? 'eager' : 'lazy'}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-103 motion-reduce:transition-none"
        />
        {isWide && <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/75 to-transparent" />}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-night/50 opacity-0 transition-opacity group-hover:opacity-100"
        />
        {watched > 0 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/30">
            <div className="h-full bg-accent" style={{ width: `${watched}%` }} />
          </div>
        )}
      </div>
      <div className={cn(isWide ? 'absolute inset-x-4 bottom-4 md:inset-x-6 md:bottom-5' : 'mt-2')}>
        <TitleMeta
          title={title}
          t={t}
          className={isWide ? 'text-[12px] md:text-[15px]' : 'text-[11px]/3.5 md:text-[13px]/4'}
        />
        <h3
          className={cn(
            'font-medium text-white',
            isWide
              ? 'mt-1 text-[15px] md:mt-2 md:text-[24px]/7.5'
              : 'mt-1 text-[14px]/4.5 md:mt-1.5 md:text-[18px]/5.75',
          )}
        >
          {/* The whole card is the link. */}
          <Link
            href={to(lang, `/titles/${slug}`)}
            className="rounded-lg outline-offset-2 after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
          >
            {name}
          </Link>
        </h3>
      </div>
      <Link
        href={to(lang, `/watch/${slug}`)}
        prefetch={false}
        aria-label={t('watch.playName', { name })}
        className={cn(
          'absolute start-1/2 flex h-12 -translate-x-1/2 items-center gap-4 rounded-full bg-white/25 ps-2 pe-6 text-[18px] font-medium text-white opacity-0 focus-ring transition hover:bg-white/50 focus-visible:opacity-100 rtl:translate-x-1/2 pointer-coarse:hidden pointer-fine:group-hover:opacity-100',
          isWide ? 'top-1/2 -translate-y-1/2' : 'top-[calc(50%-1.65rem)] -translate-y-1/2',
        )}
      >
        <Mark name="play" className="size-7.5" />
        {t('watch.play')}
      </Link>
      <BookmarkButton slug={slug} name={name} isKept={isKept} className="absolute end-2 top-2 md:end-4 md:top-4" />
    </article>
  );
}
