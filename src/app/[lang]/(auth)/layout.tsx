import type { ReactNode } from 'react';

import { LanguageLink } from '@/components/language-link';
import { Logo } from '@/components/logo';
import { languageOf } from '@/server/words';

export default async function AuthLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang, t } = await languageOf(params);
  return (
    <div className="flex min-h-dvh flex-col items-center px-6 pt-12 pb-6 md:pt-20">
      <header>
        <Logo lang={lang} name={t('site.name')} />
      </header>
      <main className="mt-14.5 flex w-full max-w-100 flex-col gap-6 rounded-[20px] bg-surface p-6 md:mt-18 md:p-8">
        {children}
      </main>
      <footer className="mt-auto flex items-center gap-4 pt-10 text-sm font-light text-fg-muted">
        <span lang="en" dir="ltr">
          Made with love by Sherif Fouad
        </span>
        <LanguageLink />
      </footer>
    </div>
  );
}
