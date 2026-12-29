'use client';

import { useOptimistic, useTransition } from 'react';
import { Star } from 'lucide-react';

import { setStars } from '@/actions/titles';
import { cn } from '@/lib/cn';
import { useLanguage } from '@/lib/words-context';
import { useToast } from '@/ui';

const ALL = [1, 2, 3, 4, 5];

/** One to five, and pressing the same one again takes it back. */
export function Stars({ slug, stars }: { slug: string; stars: number }) {
  const { t } = useLanguage();
  const toast = useToast();
  const [, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(stars);
  const handlePress = (value: number) =>
    startTransition(async () => {
      const next = value === shown ? 0 : value;
      setShown(next);
      if (!(await setStars(slug, next))) toast(t('errors.connection'), 'danger');
    });
  return (
    <fieldset className="flex items-center gap-0.5">
      <legend className="sr-only">{t('stars.yours')}</legend>
      {ALL.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === shown}
          aria-label={t('stars.give', { count: value })}
          onClick={() => handlePress(value)}
          className="cursor-pointer rounded-md p-1 text-icon focus-ring hover:text-fg"
        >
          <Star
            aria-hidden="true"
            className={cn('size-6 transition-colors', value <= shown && 'fill-accent text-accent')}
          />
        </button>
      ))}
    </fieldset>
  );
}
