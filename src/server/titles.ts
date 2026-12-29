import 'server-only';

import { cache } from 'react';

import type { Lang } from '@/lib/lang';
import type { Title } from '@/lib/titles';

import { supabase } from './supabase';
import { getUser } from './user';

export const getTitles = cache(async (lang: Lang): Promise<Title[]> => {
  const { data, error } = await (await supabase()).from('titles').select('*').order('position');
  if (error) throw error;
  return data.map(
    ({ slug, title_en, title_ar, year, category, rating, genre, minutes, about_en, about_ar, is_trending }) => ({
      slug,
      name: lang === 'ar' ? title_ar : title_en,
      names: `${title_en} ${title_ar}`,
      year,
      category: category as Title['category'],
      rating: rating as Title['rating'],
      genre,
      minutes,
      about: lang === 'ar' ? about_ar : about_en,
      isTrending: is_trending,
    }),
  );
});

export type Episode = { number: number; name: string; minutes: number };
export const getEpisodes = async (lang: Lang, title: string): Promise<Episode[]> => {
  const { data, error } = await (
    await supabase()
  )
    .from('episodes')
    .select('number, name_en, name_ar, minutes')
    .eq('title', title)
    .order('number');
  if (error) throw error;
  return data.map(({ number, name_en, name_ar, minutes }) => ({
    number,
    name: lang === 'ar' ? name_ar : name_en,
    minutes,
  }));
};

export type Progress = { episode: number; seconds: number; isFinished: boolean };
export type Mine = {
  kept: string[];
  stars: Record<string, number>;
  progress: Record<string, Progress>;
  watching: string[];
};

/** Everything this person has done here: what they kept, how they rated it, and where they stopped. */
export const getMine = cache(async (): Promise<Mine> => {
  if (!(await getUser())) return { kept: [], stars: {}, progress: {}, watching: [] };
  const client = await supabase();
  const [kept, stars, progress] = await Promise.all([
    client.from('bookmarks').select('title').order('at', { ascending: false }),
    client.from('stars').select('title, stars'),
    client.from('progress').select('title, episode, seconds, is_finished').order('at', { ascending: false }),
  ]);
  const failed = kept.error ?? stars.error ?? progress.error;
  if (failed) throw failed;
  return {
    kept: (kept.data ?? []).map(({ title }) => title),
    stars: Object.fromEntries((stars.data ?? []).map((each) => [each.title, each.stars])),
    progress: Object.fromEntries(
      (progress.data ?? []).map(({ title, episode, seconds, is_finished }) => [
        title,
        { episode, seconds, isFinished: is_finished },
      ]),
    ),
    watching: (progress.data ?? []).filter(({ is_finished }) => !is_finished).map(({ title }) => title),
  };
});

export const getScore = async (title: string) => {
  const { data, error } = await (await supabase()).rpc('scores');
  if (error) throw error;
  return data.find((each) => each.title === title) ?? null;
};
