'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { playLockPick } from './opening/audio';

/**
 * Tap feedback shared by every chest: it rattles, sparks fly off the lock and the lock is picked at (sound).
 * `tap()` restarts the effect when tapped again mid-way; `className`/`sparks` go on the wrapper that holds the chest.
 */
export function useChestTap() {
  const [picking, setPicking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const tap = useCallback(() => {
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    playLockPick(Boolean(reduced));
    setPicking(false);
    requestAnimationFrame(() => setPicking(true));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPicking(false), 900);
  }, []);
  return {
    tap,
    className: `chest-tap ${picking ? 'chest-tap--picking' : ''}`,
    sparks: picking ? [0, 1, 2, 3, 4].map((i) => <span key={i} aria-hidden="true" className={`chest-spark chest-spark--${i}`} />) : null,
  };
}
