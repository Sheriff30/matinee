'use client';

import { type ComponentProps, useId } from 'react';

import { cn } from '@/lib/cn';
import { useLanguage } from '@/lib/words-context';
import { useFormState } from '@/ui';

/** The sign-in card's fields: a line, its name in place of a label, and what is wrong at the end of it. */
export function LineField({ name, label, ...props }: { name: string; label: string } & ComponentProps<'input'>) {
  const id = useId();
  const { t } = useLanguage();
  const { errors, values } = useFormState();
  const error = errors?.[name];
  return (
    <div
      className={cn(
        'flex items-end gap-3 border-b border-icon pb-4 transition-colors focus-within:border-fg',
        error && 'border-accent',
      )}
    >
      <input
        {...props}
        key={values?.[name]}
        name={name}
        defaultValue={values?.[name]}
        placeholder={label}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id : undefined}
        className="min-w-0 grow bg-transparent ps-4 text-[15px] font-light text-fg caret-accent outline-none placeholder:text-fg/60 rtl:text-end rtl:placeholder:text-end"
      />
      {error && (
        <p id={id} className="max-w-1/2 shrink-0 text-end text-[13px] font-light text-accent">
          {t(error)}
        </p>
      )}
    </div>
  );
}
