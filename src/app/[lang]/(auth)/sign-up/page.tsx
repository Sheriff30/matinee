import type { Metadata } from 'next';
import Link from 'next/link';

import { signUp } from '@/actions/auth';
import { AuthHeading, HiddenFields } from '@/components/auth-heading';
import { LineField } from '@/components/line-field';
import { safeNext, to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';
import { ActionForm, SubmitButton } from '@/ui';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ next?: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/sign-up', title: t('auth.signUp.title'), isPrivate: true });
};

export default async function SignUpPage({ params, searchParams }: Props) {
  const { lang, t } = await languageOf(params);
  const next = safeNext((await searchParams).next, to(lang, '/'));
  return (
    <>
      <AuthHeading title={t('auth.signUp.title')} />
      <ActionForm action={signUp} isDoneInside className="mt-4 flex flex-col gap-6">
        <HiddenFields lang={lang} next={next} />
        <LineField name="email" type="email" autoComplete="email" dir="ltr" label={t('auth.email')} />
        <LineField name="password" type="password" autoComplete="new-password" dir="ltr" label={t('auth.password')} />
        <LineField
          name="repeatPassword"
          type="password"
          autoComplete="new-password"
          dir="ltr"
          label={t('auth.repeat')}
        />
        <SubmitButton className="h-12 w-full rounded-md bg-accent text-[15px] font-medium text-accent-fg hover:bg-white hover:text-night">
          {t('auth.signUp.submit')}
        </SubmitButton>
      </ActionForm>
      <p className="text-center text-[15px] font-light text-fg">
        {t('auth.signUp.have')}{' '}
        <Link
          href={`${to(lang, '/login')}?next=${encodeURIComponent(next)}`}
          className="rounded-sm text-accent underline decoration-1 underline-offset-4 focus-ring hover:text-fg"
        >
          {t('auth.login.title')}
        </Link>
      </p>
    </>
  );
}
