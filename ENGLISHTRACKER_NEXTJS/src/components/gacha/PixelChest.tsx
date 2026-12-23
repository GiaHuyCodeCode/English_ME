'use client';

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

/**
 * Distinct Japanese lacquerware (tebako) silhouette for the Waifu chest:
 * blossom-pearl crest on a vaulted lid, rose-gold clasp frame, tapered waist and raised feet.
 */
const WAIFU_GRID = [
  '.....mcppcm.....',
  '..mmmtLLLLtmmm..',
  '.mLLtLLLLLLtLLm.',
  'mLLhLLLLLLLLhLLm',
  'mttttttkkttttttm',
  'mBBBtBkkkkBtBBBm',
  'mBBBtBkppkBtBBBm',
  'mBBBtBkkkkBtBBBm',
  'mBBBBBBBBBBBBBBm',
  '.mBBsBBBBBBsBBm.',
  '..mmm......mmm..',
];

/** Rows 0 to 4 are the lid (with its rim band); the rest is the body. */
const LID_ROWS = 5;

const PALETTE: Record<BagKind, Record<string, string>> = {
  THUONG: { m: '#0b0d18', k: '#f1c583', B: '#8a5a34', L: '#a8713f', t: '#64707e', s: '#3d2514' },
  KHAM_PHA: { m: '#0b0d18', k: '#f1c583', B: '#1d6b66', L: '#27867f', t: '#dba536', s: '#0d3532' },
  WAIFU: {
    m: '#0b0d18',
    B: '#8f244c',
    L: '#bf396b',
    h: '#e66c99',
    t: '#f5c2a8',
    c: '#ffd9c2',
    k: '#fff0f6',
    p: '#ff8fb8',
    s: '#4a1026',
  },
};

function resolveKind(kind: string): BagKind {
  return kind === 'KHAM_PHA' || kind === 'WAIFU' ? kind : 'THUONG';
}

/** Runs of one colour per row, so a chest is a few dozen rects, not 176. */
function runs(kind: BagKind, from: number, to: number) {
  const grid = kind === 'WAIFU' ? WAIFU_GRID : GRID;
  const pal = PALETTE[kind];
  const out: { x: number; y: number; w: number; fill: string }[] = [];
  for (let y = from; y < to; y++) {
    const row = grid[y];
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      let w = 1;
      while (x + w < row.length && row[x + w] === c) w++;
      const fill = pal[c];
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
  const safeKind = resolveKind(kind);
  const grid = safeKind === 'WAIFU' ? WAIFU_GRID : GRID;
  const beamOuter = safeKind === 'WAIFU' ? '#ffd6e8' : '#fff3b0';
  const beamCore = safeKind === 'WAIFU' ? '#fff4f9' : '#fffbe6';
  const gapFill = safeKind === 'WAIFU' ? '#240814' : '#1a1006';

  return (
    <svg viewBox="0 -3 16 14.667" className={className} aria-hidden="true" focusable="false" shapeRendering="crispEdges" style={{ overflow: 'visible' }}>
      {lift > 0.8 && (
        <g>
          <path d="M1 5 L15 5 L19 -3 L-3 -3 Z" fill={beamOuter} opacity=".5" />
          <path d="M2 5 L14 5 L16 -3 L0 -3 Z" fill={beamOuter} opacity=".5" />
          <path d="M4 5 L12 5 L13 -3 L3 -3 Z" fill={beamCore} opacity=".75" />
        </g>
      )}
      {lift > 0.05 && <rect x="1" y="4" width="14" height="1.4" fill={gapFill} />}
      {runs(safeKind, LID_ROWS, grid.length).map((r) => <rect key={`b${r.y}-${r.x}`} x={r.x} y={r.y} width={r.w} height="1" fill={r.fill} />)}
      <g style={{
        transformOrigin: '8px 5px',
        transform: `translateY(${-lift * 3}px) rotate(${-lift * 7}deg)`,
        transition: 'transform .42s cubic-bezier(.2,1.6,.4,1)',
      }}>
        {runs(safeKind, 0, LID_ROWS).map((r) => <rect key={`l${r.y}-${r.x}`} x={r.x} y={r.y} width={r.w} height="1" fill={r.fill} />)}
      </g>
    </svg>
  );
}

/** The colours a chest lends to what surrounds it (the opening corridor, its light): the body tone and the bright trim. */
export const CHEST_LOOK: Record<BagKind, { wall: string; neon: string }> = {
  THUONG: { wall: '#a8713f', neon: '#f0b970' },
  KHAM_PHA: { wall: '#27867f', neon: '#7ff0d0' },
  WAIFU: { wall: '#9d2b57', neon: '#ff9ec6' },
};
