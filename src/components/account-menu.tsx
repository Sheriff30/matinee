'use client';

import Link from 'next/link';
import { LogOut, UserPlus, UserRound } from 'lucide-react';

import { signOut } from '@/actions/auth';
import { to } from '@/lib/lang';
import { useLanguage } from '@/lib/words-context';
import { Menu, MenuItem } from '@/ui';

import { ACCOUNT_LINKS } from './account-links';

type Props = { user: { name: string; email: string; isGuest: boolean } | null };

/** Signed out: the way in. Signed in: who, their own pages, and the way out. */
export function AccountMenu({ user }: Props) {
  const { t, lang } = useLanguage();
  if (!user)
    return (
      <Link
        href={to(lang, '/login')}
        aria-label={t('auth.login.title')}
        title={t('auth.login.title')}
        className="flex size-6 items-center justify-center rounded-full border border-icon text-icon focus-ring transition-colors hover:border-fg hover:text-fg md:size-8 lg:size-10"
      >
        <UserRound aria-hidden="true" className="size-3.5 md:size-4 lg:size-5" />
      </Link>
    );

  const name = user.isGuest ? t('account.guest') : user.name || user.email;
  return (
    <Menu
      trigger={
        <button
          type="button"
          aria-label={t('account.open', { name })}
          title={name}
          className="size-6 cursor-pointer rounded-full border border-fg focus-ring md:size-8 lg:size-10"
        >
          {/* oxlint-disable-next-line nextjs/no-img-element -- already the size it is shown at */}
          <img src="/icons/avatar.webp" alt="" className="size-full rounded-full" />
        </button>
      }
    >
      {ACCOUNT_LINKS.map(({ path, label, Icon }) => (
        <MenuItem key={path}>
          <Link href={to(lang, path)}>
            <Icon aria-hidden="true" />
            {t(label)}
          </Link>
        </MenuItem>
      ))}
      {user.isGuest ? (
        <MenuItem>
          <Link href={to(lang, '/sign-up')}>
            <UserPlus aria-hidden="true" />
            {t('auth.signUp.title')}
          </Link>
        </MenuItem>
      ) : (
        <form action={signOut}>
          <input type="hidden" name="lang" value={lang} />
          <MenuItem>
            <button type="submit">
              <LogOut aria-hidden="true" className="rtl:-scale-x-100" />
              {t('account.signOut')}
            </button>
          </MenuItem>
        </form>
      )}
    </Menu>
  );
}
