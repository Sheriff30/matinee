'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { useLanguage } from '@/lib/words-context';
import { Spinner } from '@/ui';

import { Mark } from './mark';

const WAIT_MS = 250;

/** Searches the section it is on while somebody types, and keeps the search in the address. */
export function SearchBox({ query, label }: { query: string; label: string }) {
  const { t } = useLanguage();
  const router = useRouter();
  const path = usePathname();
  const [typed, setTyped] = useState(query);
  const [isSearching, startSearch] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const handleType = (value: string) => {
    setTyped(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () =>
        startSearch(() =>
          router.replace(value.trim() ? `${path}?q=${encodeURIComponent(value.trim())}` : path, { scroll: false }),
        ),
      WAIT_MS,
    );
  };
  return (
    <search className="flex items-center gap-4 md:gap-6">
      <Mark name="search" className="size-6 text-fg md:size-8" />
      <form action={path} className="relative min-w-0 grow">
        <input
          type="search"
          name="q"
          value={typed}
          onChange={({ target }) => handleType(target.value)}
          placeholder={label}
          aria-label={label}
          className="h-9 w-full border-b border-transparent bg-transparent pb-1 text-[16px] font-light text-fg caret-accent outline-none placeholder:text-fg/60 focus:border-icon md:h-11 md:text-[24px] [&::-webkit-search-cancel-button]:hidden"
        />
        {isSearching && (
          <span className="absolute end-0 top-1/2 -translate-y-1/2 text-fg-muted">
            <Spinner />
          </span>
        )}
        <span className="sr-only" aria-live="polite">
          {isSearching ? t('search.busy') : ''}
        </span>
      </form>
    </search>
  );
}
