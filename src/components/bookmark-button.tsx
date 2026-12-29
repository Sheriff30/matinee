'use client';

import { useOptimistic, useTransition } from 'react';

import { setBookmark } from '@/actions/titles';
import { cn } from '@/lib/cn';
import { useLanguage } from '@/lib/words-context';
import { useToast } from '@/ui';

import { Mark } from './mark';

type Props = { slug: string; name: string; isKept: boolean; className?: string };

/** Kept or not, at once: the server is told afterwards, and it goes back if that fails. */
export function BookmarkButton({ slug, name, isKept, className }: Props) {
  const { t } = useLanguage();
  const toast = useToast();
  const [, startTransition] = useTransition();
  const [isOn, setIsOn] = useOptimistic(isKept);
  const handlePress = () =>
    startTransition(async () => {
      setIsOn(!isOn);
      if (!(await setBookmark(slug, !isOn))) toast(t('errors.connection'), 'danger');
    });
  return (
    <button
      type="button"
      aria-pressed={isOn}
      aria-label={t('bookmark.keep', { name })}
      onClick={handlePress}
      className={cn(
        'flex size-8 cursor-pointer items-center justify-center rounded-full bg-night/50 text-white focus-ring transition-colors hover:bg-white hover:text-night',
        className,
      )}
    >
      <Mark
        key={String(isOn)}
        name={isOn ? 'bookmark-full' : 'bookmark-empty'}
        className={cn('h-3.5 w-3', isOn && 'pop')}
      />
    </button>
  );
}
