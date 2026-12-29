import Link from 'next/link';

import { type Lang, to } from '@/lib/lang';

export const Logo = ({ lang, name }: { lang: Lang; name: string }) => (
  <Link href={to(lang, '/')} aria-label={name} className="shrink-0 rounded-md focus-ring">
    {/* oxlint-disable-next-line nextjs/no-img-element -- a small SVG has nothing to optimise */}
    <img src="/icons/logo.svg" alt="" width={32} height={26} className="h-5 w-6.25 md:h-6.5 md:w-8" />
  </Link>
);
