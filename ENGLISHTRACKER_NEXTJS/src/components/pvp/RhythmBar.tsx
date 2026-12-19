'use client';

import { useEffect, useRef } from 'react';
import styles from './RhythmBar.module.css';

export type RhythmLevel = 'perfect' | 'good' | 'miss';

/** What an answer sent with the marker centred at `centre` (percent of the window) would score. */
export function levelAt(centre: number, zone: { from: number; to: number; marker: number }): RhythmLevel {
  const half = zone.marker / 2;
  if (centre - half >= zone.from && centre + half <= zone.to) return 'perfect';
  if (centre + half >= zone.from && centre - half <= zone.to) return 'good';
  return 'miss';
}

/**
 * The bar above the answer box. A square marker travels left to right over the time allowed for the word. The zone
 * is three markers wide: with the whole marker inside it an answer is PERFECT, with the marker only partly over it
 * GOOD, and clear of it a MISS. The marker moves every frame on its own so it stays smooth without re-rendering the
 * stage, and tells the answer box around it (`data-live`) which of the three an answer would be right now.
 */
export function RhythmBar({
  startedAt,
  timeoutMs,
  zone,
  active = true,
}: {
  startedAt: number;
  timeoutMs: number;
  zone: { from: number; to: number; marker: number };
  active?: boolean;
}) {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const dock = marker.current?.closest<HTMLElement>('[data-dock]') ?? null;
    if (!active) { dock?.removeAttribute('data-live'); return; }
    let raf = 0;
    const tick = () => {
      const pct = Math.min(100, Math.max(0, ((Date.now() - startedAt) / timeoutMs) * 100));
      const el = marker.current;
      if (el) {
        el.style.left = `${pct}%`;
        const level = levelAt(pct, zone);
        el.dataset.level = level;
        if (dock && dock.dataset.live !== level) dock.dataset.live = level;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); dock?.removeAttribute('data-live'); };
  }, [startedAt, timeoutMs, zone.from, zone.to, zone.marker, active]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={styles.wrap} aria-hidden="true">
      <div className={styles.bar} style={{ ['--m' as string]: zone.marker }}>
        <span className={styles.zone} style={{ left: `${zone.from}%`, width: `${zone.to - zone.from}%` }} />
        <span ref={marker} className={styles.marker} />
      </div>
    </div>
  );
}
