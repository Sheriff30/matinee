import { cn } from '@/lib/cn';
import type { Title } from '@/lib/titles';
import type { Translate } from '@/lib/words';

import { Mark } from './mark';

const Dot = () => <span aria-hidden="true" className="size-[3px] rounded-full bg-current opacity-65" />;

/** Year, kind and rating, in a line. */
export const TitleMeta = ({ title, t, className }: { title: Title; t: Translate; className?: string }) => (
  <p className={cn('flex items-center gap-1.5 font-light text-white/75 md:gap-2', className)}>
    <span>{title.year}</span>
    <Dot />
    <span className="flex items-center gap-1 md:gap-1.5">
      <Mark name={title.category} className="size-2.5 md:size-3" />
      {t(`kinds.${title.category}`)}
    </span>
    <Dot />
    <span>{title.rating}</span>
  </p>
);
