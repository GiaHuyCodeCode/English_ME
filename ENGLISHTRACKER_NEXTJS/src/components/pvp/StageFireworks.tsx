'use client';

import { useEffect, useMemo, useState } from 'react';
import styles from './AuditionStage.module.css';

const COLORS = ['#fbbf24', '#fb7185', '#38bdf8', '#a3e635', '#c084fc', '#f97316'];
const BURSTS = [
  { x: 22, y: 26, delay: 0 }, { x: 74, y: 22, delay: 0.25 }, { x: 48, y: 14, delay: 0.55 },
  { x: 12, y: 44, delay: 0.9 }, { x: 86, y: 42, delay: 1.1 }, { x: 36, y: 34, delay: 1.45 }, { x: 62, y: 30, delay: 1.7 },
];
const SPARKS = 16;
const SHOW_MS = 3600;

/** A volley of fireworks over the stage each time `seq` goes up; gone again after a few seconds. */
export function StageFireworks({ seq }: { seq: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (seq <= 0) return;
    setShown(seq);
    const t = setTimeout(() => setShown((cur) => (cur === seq ? 0 : cur)), SHOW_MS);
    return () => clearTimeout(t);
  }, [seq]);
  const sparks = useMemo(() => Array.from({ length: SPARKS }, (_, i) => (i / SPARKS) * Math.PI * 2), []);
  if (shown === 0) return null;
  return (
    <div className={styles.fireworks} aria-hidden="true" key={shown}>
      {BURSTS.map((b, n) => (
        <span key={n} className={styles.burst} style={{ left: `${b.x}%`, top: `${b.y}%`, animationDelay: `${b.delay}s` }}>
          {sparks.map((a, i) => (
            <i key={i} className={styles.spark}
              style={{ ['--dx' as string]: `${Math.cos(a) * 15}cqw`, ['--dy' as string]: `${Math.sin(a) * 15}cqw`, background: COLORS[(n + i) % COLORS.length], animationDelay: `${b.delay}s` }} />
          ))}
        </span>
      ))}
    </div>
  );
}
