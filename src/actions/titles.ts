'use server';

import { refresh } from 'next/cache';
import { z } from 'zod';

import { supabase } from '@/server/supabase';
import { ensureUser } from '@/server/user';

const slug = z.string().regex(/^[a-z0-9-]{1,60}$/);

/** True when it went through. No account is needed: a visitor becomes a guest. */
export const setBookmark = async (title: string, isKept: boolean): Promise<boolean> => {
  if (!slug.safeParse(title).success) return false;
  await ensureUser();
  const bookmarks = (await supabase()).from('bookmarks');
  const { error } = await (isKept ? bookmarks.insert({ title }) : bookmarks.delete().eq('title', title));
  // Kept already, from another tab.
  if (error && error.code !== '23505') return false;
  refresh();
  return true;
};

export const setStars = async (title: string, stars: number): Promise<boolean> => {
  const parsed = z.object({ title: slug, stars: z.number().int().min(0).max(5) }).safeParse({ title, stars });
  if (!parsed.success) return false;
  const user_id = await ensureUser();
  const table = (await supabase()).from('stars');
  const { error } = await (stars === 0 ? table.delete().eq('title', title) : table.upsert({ user_id, title, stars }));
  if (error) return false;
  refresh();
  return true;
};

const place = z.object({
  title: slug,
  episode: z.number().int().min(1).max(99),
  seconds: z.number().int().min(0).max(86_400),
  isFinished: z.boolean(),
});

/** Where the person is, saved while they watch. Nothing is refreshed: they are still watching. */
export const saveProgress = async (input: z.input<typeof place>): Promise<void> => {
  const parsed = place.safeParse(input);
  if (!parsed.success) return;
  const { title, episode, seconds, isFinished } = parsed.data;
  const user_id = await ensureUser();
  await (
    await supabase()
  )
    .from('progress')
    .upsert({ user_id, title, episode, seconds, is_finished: isFinished, at: new Date().toISOString() });
};

export const forgetProgress = async (title: string): Promise<boolean> => {
  if (!slug.safeParse(title).success) return false;
  const { error } = await (await supabase()).from('progress').delete().eq('title', title);
  if (error) return false;
  refresh();
  return true;
};
