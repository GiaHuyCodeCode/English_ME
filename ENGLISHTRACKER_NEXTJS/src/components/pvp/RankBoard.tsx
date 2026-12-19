'use client';

import { useEffect, useRef, useState } from 'react';
import type { RankRow } from '@/lib/pvp/rank-board';
import styles from './RankBoard.module.css';

/** Row heights in em; the leader's row is taller and its type larger, and a row eases between the two when it climbs. */
const FIRST_H = 3;
const ROW_H = 2.1;
const GAP = 0.3;

function rowTop(index: number): number {
  return index === 0 ? 0 : FIRST_H + GAP + (index - 1) * (ROW_H + GAP);
}

/** Counts a number up to its new value so a score change reads as points arriving. */
function useCountUp(target: number): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || from.current === target) { from.current = target; setShown(target); return; }
    const start = from.current;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 450);
      setShown(Math.round(start + (target - start) * k));
      if (k < 1) raf = requestAnimationFrame(step); else from.current = target;
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); from.current = target; };
  }, [target]);
  return shown;
}

function Row({ row, index }: { row: RankRow; index: number }) {
  const score = useCountUp(row.score);
  const leader = row.rank === 1;
  return (
    <li
      className={`${styles.row} ${leader ? styles.leader : ''} ${row.self ? styles.self : ''}`}
      style={{ top: `${rowTop(index)}em`, height: `${leader ? FIRST_H : ROW_H}em` }}
    >
      <span className={styles.rank}>{row.rank}</span>
      <span className={styles.name}>{row.name}</span>
      <b className={styles.score}>{score}</b>
    </li>
  );
}

/**
 * Top of the live ranking: the leaders plus the viewer. Rows are keyed by player and positioned by rank, so when two
 * players swap, the climber slides up (and grows into the leader size) while the other eases down.
 */
export function RankBoard({ rows }: { rows: RankRow[] }) {
  const height = rows.length === 0 ? 0 : rowTop(rows.length - 1) + (rows.length === 1 ? FIRST_H : ROW_H);
  return (
    <ol className={styles.board} style={{ height: `${height}em` }} aria-label="Xếp hạng">
      {rows.map((row, i) => <Row key={row.id} row={row} index={i} />)}
    </ol>
  );
}
