'use client';

import { useEffect, useRef } from 'react';
import styles from './RhythmBar.module.css';

/**
 * The time bar above the answer box. A square marker travels left to right over the time allowed for the word, so
 * the player can see how long is left; the sooner the right word is sent, the better it scores. It moves every frame
 * on its own so it stays smooth without re-rendering the stage, and stops where it was when the answer is judged.
 */
export function RhythmBar({ startedAt, timeoutMs, active = true }: { startedAt: number; timeoutMs: number; active?: boolean }) {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const tick = () => {
      const pct = Math.min(100, Math.max(0, ((Date.now() - startedAt) / timeoutMs) * 100));
      if (marker.current) marker.current.style.left = `${pct}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [startedAt, timeoutMs, active]);

  return (
    <div className={styles.bar} aria-hidden="true">
      <span ref={marker} className={styles.marker} />
    </div>
  );
}
