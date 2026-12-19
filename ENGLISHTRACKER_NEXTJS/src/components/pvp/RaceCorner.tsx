'use client';

import { useEffect, useState } from 'react';
import { cornerTransition, vehicleFor } from '@/lib/pvp/race';
import type { PvpRoomPlayer } from '@/lib/pvp/protocol';
import { TopVehicle } from './RaceTopVehicles';
import styles from './RaceCorner.module.css';

const TERRAIN = ['t0', 't1', 't2'] as const;
const LANE_X = (i: number) => 20 + i * 54;
const WAIT_TOP = 66;
const WAIT_SPAN = 44;
const WALL_BOTTOM = 12;

export interface CornerPop { text: string; tone: 'good' | 'bad' | 'item'; key: string }

/**
 * The vertical bend of a corner, seen from above. The racers queue in the straight below the bend; a right word
 * drifts them round it, a wrong or missed one sends them straight into the wall. A bend that changes the terrain
 * turns the vehicles into the next kind as they cross the band at the bottom.
 */
export function RaceCorner({
  players, selfId, positions, corner, corners, crash, passed, pops, wrong, wallHit,
}: {
  players: PvpRoomPlayer[];
  selfId: string;
  positions: Record<string, number>;
  corner: number;
  corners: number;
  crash: Record<string, { key: number; phase: 'hit' | 'back' }>;
  passed: Record<string, number>;
  pops: Record<string, CornerPop>;
  wrong: Record<string, true>;
  wallHit: boolean;
}) {
  const { from, to, changes } = cornerTransition(corner, corners);
  const [morphed, setMorphed] = useState(!changes);
  useEffect(() => {
    if (!changes) return;
    const t = setTimeout(() => setMorphed(true), 520);
    return () => clearTimeout(t);
  }, [changes]);

  const pos = players.map((p) => positions[p.studentId] ?? 0);
  const hi = Math.max(0, ...pos);
  const lo = Math.min(...pos, hi);
  const spread = Math.max(40, hi - lo);
  const vehicle = vehicleFor(changes && !morphed ? from : to);

  return (
    <div className={styles.view} aria-hidden="true">
      <i className={`${styles.road} ${styles[TERRAIN[to]]}`} />
      <i className={`${styles.exit} ${styles[TERRAIN[to]]}`} />
      {changes && (
        <>
          <i className={`${styles.road} ${styles[TERRAIN[from]]}`} style={{ top: 'auto', height: 28 }} />
          <span className={styles.band}>{Array.from({ length: 12 }, (_, k) => <i key={k} />)}</span>
        </>
      )}
      <i className={styles.curbL} />
      <i className={styles.curb} />
      <i className={`${styles.wall} ${wallHit ? styles.wallHit : ''}`} />
      <i className={styles.arrow} />
      {changes && morphed && (
        <span className={styles.splash} style={{ left: 120 }}>
          {[-30, -10, 10, 30].map((dx) => <i key={dx} style={{ left: dx, ['--sx' as string]: `${dx / 2}px` }} />)}
        </span>
      )}
      {players.map((p, i) => {
        const id = p.studentId;
        const home = WAIT_TOP + ((hi - (positions[id] ?? 0)) / spread) * WAIT_SPAN;
        const c = crash[id];
        const gone = passed[id] === corner;
        const top = c ? (c.phase === 'hit' ? WALL_BOTTOM : Math.min(118, home + 26)) : home;
        const x = LANE_X(i);
        const pop = pops[id];
        const color = ['#e5484d', '#2f81f7', '#f0b429', '#3fb950'][i % 4];
        return (
          <div
            key={id}
            className={`${styles.car} ${gone ? styles.out : ''} ${c && !gone ? styles.crashed : ''}`}
            style={{
              left: x, top, ['--x' as string]: `${x}px`, ['--y' as string]: `${home}px`,
              transitionDuration: c ? (c.phase === 'hit' ? '380ms' : '650ms') : '500ms',
              transitionTimingFunction: c?.phase === 'hit' ? 'ease-in' : 'ease-out',
            }}
          >
            {pop && !gone && <span key={pop.key} className={`${styles.pop} ${pop.tone === 'good' ? styles.popGood : pop.tone === 'item' ? styles.popItem : styles.popBad}`} style={{ left: 0, marginLeft: -8 }}>{pop.text}</span>}
            <span className={wrong[id] || c ? styles.shake : ''}><TopVehicle vehicle={vehicle} color={color} /></span>
            {gone && <span className={styles.fx}><i /><i /><i /></span>}
            <span className={`${styles.name} ${id === selfId ? styles.me : ''}`} style={{ left: '50%', top: '100%', marginLeft: 0, transform: 'translateX(-50%)', maxWidth: 52, overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</span>
          </div>
        );
      })}
    </div>
  );
}
