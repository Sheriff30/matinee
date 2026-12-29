'use client';

import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Maximize, Pause, Play, RotateCcw, RotateCw, SkipForward } from 'lucide-react';

import { saveProgress } from '@/actions/titles';
import { cn } from '@/lib/cn';
import { to } from '@/lib/lang';
import { clock } from '@/lib/titles';
import { useLanguage } from '@/lib/words-context';

type Props = {
  slug: string;
  name: string;
  about: string;
  image: string;
  episode: { number: number; name: string } | null;
  next: number | null;
  /** In seconds. */
  length: number;
  start: number;
};

const SAVE_EVERY = 10;
const SKIP = 10;
const LINE_LASTS = 6;
const HIDE_MS = 3000;

/** There is no film behind it: a still that moves, its story as subtitles, and everything around them for real. */
export function Player({ slug, name, about, image, episode, next, length, start }: Props) {
  const { t, lang } = useLanguage();
  const [at, setAt] = useState(start);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isIdle, setIsIdle] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const place = useRef(start);
  const hide = useRef<ReturnType<typeof setTimeout>>(undefined);
  const number = episode?.number ?? 1;
  const isOver = at >= length;

  const save = useCallback(
    () =>
      void saveProgress({
        title: slug,
        episode: number,
        seconds: Math.floor(place.current),
        isFinished: place.current >= length && next === null,
      }),
    [slug, number, length, next],
  );
  const seek = useCallback(
    (seconds: number) => {
      place.current = Math.min(length, Math.max(0, seconds));
      setAt(place.current);
    },
    [length],
  );

  useEffect(() => {
    if (!isPlaying || isOver) return;
    let last = performance.now();
    let sinceSaved = 0;
    const timer = setInterval(() => {
      const now = performance.now();
      const passed = (now - last) / 1000;
      last = now;
      seek(place.current + passed);
      sinceSaved += passed;
      if (sinceSaved < SAVE_EVERY && place.current < length) return;
      sinceSaved = 0;
      save();
    }, 250);
    // Leaving or pausing is a good moment to remember.
    return () => {
      clearInterval(timer);
      save();
    };
  }, [isPlaying, isOver, length, save, seek]);

  const wake = useCallback(() => {
    setIsIdle(false);
    clearTimeout(hide.current);
    hide.current = setTimeout(() => setIsIdle(true), HIDE_MS);
  }, []);
  useEffect(() => {
    hide.current = setTimeout(() => setIsIdle(true), HIDE_MS);
    return () => clearTimeout(hide.current);
  }, []);

  const toggle = useCallback(() => {
    if (place.current >= length) seek(0);
    setIsPlaying((was) => (place.current === 0 && isOver ? true : !was));
  }, [isOver, length, seek]);
  const fill = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void screen.current?.requestFullscreen?.();
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const onControl = event.target instanceof HTMLElement && event.target.closest('button, a, input');
      const forward = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight';
      const back = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft';
      if (event.key === ' ' && !onControl) toggle();
      else if (event.key === 'k') toggle();
      else if (event.key === 'f') fill();
      else if (event.key === forward && !onControl) seek(place.current + SKIP);
      else if (event.key === back && !onControl) seek(place.current - SKIP);
      else return;
      event.preventDefault();
      wake();
    };
    addEventListener('keydown', handleKey);
    return () => removeEventListener('keydown', handleKey);
  }, [fill, lang, seek, toggle, wake]);

  const lines = about.match(/[^.!?؟]+[.!?؟]+/g) ?? [about];
  // Two lines, then a breath.
  const beat = Math.floor(at / LINE_LASTS);
  const line = isOver ? null : beat % 3 === 2 ? null : lines[(beat - Math.floor(beat / 3)) % lines.length];
  const areHidden = isIdle && isPlaying && !isOver;
  const control =
    'focus-ring cursor-pointer rounded-full p-2.5 text-white transition-colors hover:bg-white/20 [&>svg]:size-6';
  return (
    <div
      ref={screen}
      onPointerMove={wake}
      onFocus={wake}
      className={cn(
        'fixed inset-0 flex flex-col justify-between overflow-hidden bg-black text-white',
        areHidden && 'cursor-none',
      )}
    >
      {/* oxlint-disable-next-line nextjs/no-img-element -- it is panned over, not laid out */}
      <img
        src={image}
        alt=""
        className="still absolute inset-0 size-full object-cover"
        style={{ animationPlayState: isPlaying && !isOver ? 'running' : 'paused' }}
      />
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 bg-linear-to-t from-black/90 via-black/10 to-black/60 transition-opacity',
          areHidden && 'opacity-40',
        )}
      />
      {/* Pressing the picture plays and pauses; the button below does it for a keyboard. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={toggle}
        className="absolute inset-0 cursor-[inherit]"
      />

      <header
        className={cn('relative flex items-center gap-4 p-4 transition-opacity md:p-8', areHidden && 'opacity-0')}
      >
        <Link href={to(lang, `/titles/${slug}`)} aria-label={t('watch.back')} className={control}>
          <ArrowLeft aria-hidden="true" className="rtl:-scale-x-100" />
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-medium md:text-2xl">{name}</h1>
          {episode && (
            <p className="truncate font-light text-white/80">
              {t('watch.episode', { number: episode.number, name: episode.name })}
            </p>
          )}
        </div>
      </header>

      <div className="pointer-events-none relative flex flex-col gap-5 p-4 md:p-8">
        {isOver ? (
          <div className="pointer-events-auto flex flex-wrap items-center gap-4">
            <p className="text-2xl font-light">{t('watch.end')}</p>
            {next !== null && (
              <Link
                href={to(lang, `/watch/${slug}?e=${next}`)}
                className="flex h-12 items-center gap-2 rounded-md bg-accent px-6 text-md font-medium text-accent-fg focus-ring hover:bg-white"
              >
                <SkipForward aria-hidden="true" className="size-5 rtl:-scale-x-100" />
                {t('watch.next')}
              </Link>
            )}
          </div>
        ) : (
          <p
            key={line}
            className="min-h-16 max-w-3xl animate-in self-center text-center text-lg font-light text-balance fade-in-0 text-shadow-md md:text-2xl"
          >
            {line}
          </p>
        )}
        <div
          className={cn(
            'pointer-events-auto flex flex-col gap-2 transition-opacity focus-within:opacity-100',
            areHidden && 'opacity-0',
          )}
        >
          <input
            type="range"
            min={0}
            max={length}
            value={Math.floor(at)}
            onChange={({ target }) => seek(Number(target.value))}
            aria-label={t('watch.place')}
            aria-valuetext={t('watch.of', { at: clock(at), length: clock(length) })}
            className="scrub"
            style={{ '--done': `${(at / length) * 100}%` } as CSSProperties}
          />
          <div className="flex items-center gap-1 md:gap-3">
            <button
              type="button"
              onClick={toggle}
              aria-label={t(isPlaying && !isOver ? 'watch.pause' : 'watch.play')}
              className={control}
            >
              {isPlaying && !isOver ? (
                <Pause aria-hidden="true" className="fill-current" />
              ) : (
                <Play aria-hidden="true" className="fill-current rtl:-scale-x-100" />
              )}
            </button>
            <button type="button" onClick={() => seek(at - SKIP)} aria-label={t('watch.rewind')} className={control}>
              <RotateCcw aria-hidden="true" />
            </button>
            <button type="button" onClick={() => seek(at + SKIP)} aria-label={t('watch.forward')} className={control}>
              <RotateCw aria-hidden="true" />
            </button>
            <span dir="ltr" className="ms-2 text-md font-light tabular-nums">
              {clock(at)} / {clock(length)}
            </span>
            <div className="ms-auto flex items-center gap-1">
              {next !== null && (
                <Link
                  href={to(lang, `/watch/${slug}?e=${next}`)}
                  aria-label={t('watch.next')}
                  title={t('watch.next')}
                  className={control}
                >
                  <SkipForward aria-hidden="true" className="rtl:-scale-x-100" />
                </Link>
              )}
              <button type="button" onClick={fill} aria-label={t('watch.full')} className={control}>
                <Maximize aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
