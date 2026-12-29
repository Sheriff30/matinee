'use client';

import { useTransition } from 'react';

import { forgetProgress } from '@/actions/titles';
import { useLanguage } from '@/lib/words-context';
import { Button, useToast } from '@/ui';

export function ForgetButton({ slug }: { slug: string }) {
  const { t } = useLanguage();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();
  const handlePress = () =>
    startTransition(async () => {
      const isDone = await forgetProgress(slug);
      toast(t(isDone ? 'watch.forgotten' : 'errors.connection'), isDone ? 'success' : 'danger');
    });
  return (
    <Button variant="ghost" className="h-12" aria-busy={isPending || undefined} onClick={handlePress}>
      {t('watch.forget')}
    </Button>
  );
}
