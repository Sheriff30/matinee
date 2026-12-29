'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/cn';
import { to } from '@/lib/lang';
import { useLanguage } from '@/lib/words-context';

import { Mark } from './mark';

const PAGES = [
  { path: '/', icon: 'nav-home' },
  { path: '/movies', icon: 'nav-movies' },
  { path: '/series', icon: 'nav-series' },
  { path: '/bookmarked', icon: 'nav-bookmark' },
];

export function SiteNav({ kept }: { kept: number }) {
  const { t, lang } = useLanguage();
  const path = usePathname();
  return (
    <nav aria-label={t('site.main')} className="flex items-center gap-6 md:gap-8 lg:flex-col lg:gap-10">
      {PAGES.map(({ path: page, icon }) => {
        const isHere = path === to(lang, page);
        const label = page === '/bookmarked' && kept ? t('nav.kept', { count: kept }) : t(`nav.${icon}`);
        return (
          <Link
            key={page}
            href={to(lang, page)}
            aria-label={label}
            title={label}
            aria-current={isHere ? 'page' : undefined}
            className={cn(
              'relative rounded-sm text-icon focus-ring transition-colors hover:text-accent',
              isHere && 'text-fg hover:text-fg',
            )}
          >
            <Mark name={icon} className="size-4 md:size-5" />
            {page === '/bookmarked' && kept > 0 && (
              <span
                key={kept}
                aria-hidden="true"
                className="absolute -end-2.5 -top-2.5 flex h-4 min-w-4 animate-in items-center justify-center rounded-full bg-accent px-1 text-2xs font-semibold text-accent-fg tabular-nums zoom-in-50"
              >
                {kept}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
