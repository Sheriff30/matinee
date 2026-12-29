import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { saveProgress } from '@/actions/titles';
import { renderWith } from '@/testing/render';

import { Player } from './player';

vi.mock('@/actions/titles', () => ({ saveProgress: vi.fn() }));
const PROPS = {
  slug: 'dogs',
  name: 'Dogs',
  about: 'One. Two.',
  image: '/x.webp',
  episode: { number: 1, name: 'Sit' },
  next: 2,
  length: 60,
  start: 30,
};

describe('the player', () => {
  beforeEach(() =>
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance'] }),
  );
  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('starts where it was left, and saves on a pause', () => {
    renderWith(<Player {...PROPS} />);
    expect(screen.getByText('00:30 / 01:00')).toBeTruthy();
    act(() => void vi.advanceTimersByTime(2000));
    expect(screen.getByText('00:32 / 01:00')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(saveProgress).toHaveBeenLastCalledWith({ title: 'dogs', episode: 1, seconds: 32, isFinished: false });
  });

  it('skips with the arrows, never past the end, and offers the next one', () => {
    renderWith(<Player {...PROPS} />);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText('00:40 / 01:00')).toBeTruthy();
    fireEvent.change(screen.getByRole('slider'), { target: { value: '60' } });
    expect(screen.getByText('The end')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Next episode' })[0]?.getAttribute('href')).toBe('/en/watch/dogs?e=2');
  });

  it('turns the arrows around in Arabic', () => {
    renderWith(<Player {...PROPS} />, 'ar');
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText('00:20 / 01:00')).toBeTruthy();
  });
});
