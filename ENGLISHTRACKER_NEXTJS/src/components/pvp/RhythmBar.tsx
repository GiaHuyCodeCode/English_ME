'use client';

import { useEffect, useRef } from 'react';
import styles from './RhythmBar.module.css';

/**
 * The bar above the answer box. A square marker travels left to right over the time allowed for the word; the one
 * bright zone is where pressing Enter with the right word scores PERFECT. The marker moves every frame on its own so it
 * stays smooth without re-rendering the stage.
 */
export function RhythmBar({
  startedAt,
  timeoutMs,
  zone,
  active = true,
}: {
  startedAt: number;
  timeoutMs: number;
  zone: { from: number; to: number };
  active?: boolean;
}) {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const tick = () => {
      const pct = Math.min(100, Math.max(0, ((Date.now() - startedAt) / timeoutMs) * 100));
      const el = marker.current;
      if (el) {
        el.style.left = `${pct}%`;
        el.dataset.inZone = pct >= zone.from && pct <= zone.to ? 'true' : 'false';
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [startedAt, timeoutMs, zone.from, zone.to, active]);

  return (
    <div className={styles.bar} aria-hidden="true">
      <span className={styles.zone} style={{ left: `${zone.from}%`, width: `${zone.to - zone.from}%` }}>Perfect</span>
      <span ref={marker} className={styles.marker} />
    </div>
  );
}
