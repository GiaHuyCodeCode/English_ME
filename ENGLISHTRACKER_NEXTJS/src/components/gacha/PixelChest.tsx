'use client';

import { useId } from 'react';
import type { BagKind } from '@/lib/gacha/api';

const GRID = [
  '..mmmmmmmmmmmm..',
  '.mLLLLLLLLLLLLm.',
  'mLLLLLLLLLLLLLLm',
  'mLLsLLLLLLLLsLLm',
  'mttttttttttttttm',
  'mBBBBBttBBBBBBBm',
  'mBBsBBkkBBBBsBBm',
  'mBBBBBkkBBBBBBBm',
  'mBBBBBBBBBBBBBBm',
  'mBBsBBBBBBBBsBBm',
  '.mmmmmmmmmmmmmm.',
];
/** Rows 0 to 4 are the lid (with its rim band); the rest is the body. */
const LID_ROWS = 5;

const PALETTE: Record<BagKind, Record<string, string>> = {
  THUONG: { m: '#0b0d18', k: '#f1c583', B: '#8a5a34', L: '#a8713f', t: '#64707e', s: '#3d2514' },
  KHAM_PHA: { m: '#0b0d18', k: '#f1c583', B: '#1d6b66', L: '#27867f', t: '#dba536', s: '#0d3532' },
  NANG_SAO: { m: '#0b0d18', k: '#fff1b8', B: '#b5832a', L: '#f6cf6b', t: '#fff1b8', s: '#5e4010' },
};

/** Runs of one colour per row, so a chest is a few dozen rects, not 176. */
function runs(kind: BagKind, from: number, to: number) {
  const out: { x: number; y: number; w: number; fill: string }[] = [];
  for (let y = from; y < to; y++) {
    const row = GRID[y];
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      let w = 1;
      while (x + w < row.length && row[x + w] === c) w++;
      const fill = PALETTE[kind][c];
      if (fill) out.push({ x, y, w, fill });
      x += w;
    }
  }
  return out;
}

/**
 * The chest as hand-placed pixels (16 x 11 cells). `lift` opens the lid the same way the old drawn chest did:
 * 0 shut, 1 the lid thrown back with a shaft of light coming out of the gap.
 */
export function PixelChest({ kind, className, lift = 0 }: { kind: BagKind; className?: string; lift?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 -3 16 14.667" className={className} aria-hidden="true" focusable="false" shapeRendering="crispEdges" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`${uid}-beam`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff3b0" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff3b0" stopOpacity="0" />
        </linearGradient>
      </defs>
      {lift > 0.8 && <path d="M1 5 L15 5 L21 -16 L-5 -16 Z" fill={`url(#${uid}-beam)`} opacity=".85" />}
      {lift > 0.05 && <rect x="1" y="4" width="14" height="1.4" fill="#1a1006" />}
      {runs(kind, LID_ROWS, GRID.length).map((r) => <rect key={`b${r.y}-${r.x}`} x={r.x} y={r.y} width={r.w} height="1" fill={r.fill} />)}
      <g style={{
        transformOrigin: '8px 5px',
        transform: `translateY(${-lift * 3}px) rotate(${-lift * 7}deg)`,
        transition: 'transform .42s cubic-bezier(.2,1.6,.4,1)',
      }}>
        {runs(kind, 0, LID_ROWS).map((r) => <rect key={`l${r.y}-${r.x}`} x={r.x} y={r.y} width={r.w} height="1" fill={r.fill} />)}
      </g>
    </svg>
  );
}

/** The colours a chest lends to what surrounds it (the opening corridor, its light): the body tone and the bright trim. */
export const CHEST_LOOK: Record<BagKind, { wall: string; neon: string }> = {
  THUONG: { wall: '#a8713f', neon: '#f0b970' },
  KHAM_PHA: { wall: '#27867f', neon: '#7ff0d0' },
  NANG_SAO: { wall: '#dba536', neon: '#ffe066' },
};
