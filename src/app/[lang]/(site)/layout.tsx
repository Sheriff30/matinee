import type { ReactNode } from 'react';

import { AccountMenu } from '@/components/account-menu';
import { LanguageLink } from '@/components/language-link';
import { Logo } from '@/components/logo';
import { SiteNav } from '@/components/site-nav';
import { getMine } from '@/server/titles';
import { getUser } from '@/server/user';
import { languageOf } from '@/server/words';

export default async function SiteLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang, t } = await languageOf(params);
  const [user, mine] = await Promise.all([getUser(), getMine()]);
  return (
    <div className="mx-auto min-h-dvh max-w-400 md:p-6.25 md:pb-0 lg:flex lg:gap-9 lg:p-8 lg:pb-0">
      <a href="#main" className="sr-only z-50 rounded-md bg-surface p-3 focus-ring focus:not-sr-only focus:absolute">
        {t('site.skip')}
      </a>
      <header className="z-30 flex h-14 items-center justify-between bg-surface px-4 max-lg:sticky max-lg:top-0 md:h-18 md:rounded-lg md:px-5 max-lg:md:top-6.25 lg:sticky lg:top-8 lg:h-[calc(100dvh-4rem)] lg:max-h-240 lg:w-24 lg:shrink-0 lg:flex-col lg:rounded-[20px] lg:px-0 lg:py-8.5">
        <div className="flex items-center lg:flex-col lg:gap-18">
          <Logo lang={lang} name={t('site.name')} />
          <div className="max-lg:absolute max-lg:start-1/2 max-lg:-translate-x-1/2 max-lg:rtl:translate-x-1/2">
            <SiteNav kept={mine.kept.length} />
          </div>
        </div>
        <AccountMenu user={user} />
      </header>
      <div className="flex min-w-0 grow flex-col">
        <main id="main" className="grow px-4 pt-6 md:px-0 md:pt-8">
          {children}
        </main>
        <footer className="mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pb-8 text-sm font-light text-fg-muted md:px-0">
          <p>{t('footer.sample')}</p>
          <p lang="en" dir="ltr">
            Made with love by Sherif Fouad
          </p>
          <LanguageLink />
        </footer>
      </div>
    </div>
  );
}
