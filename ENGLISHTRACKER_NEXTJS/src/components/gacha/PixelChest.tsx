'use client';

import { useEffect, useRef } from 'react';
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

const PALETTE: Record<BagKind, Record<string, string>> = {
  THUONG: { m: '#0b0d18', k: '#f1c583', B: '#8a5a34', L: '#a8713f', t: '#64707e', s: '#3d2514' },
  KHAM_PHA: { m: '#0b0d18', k: '#f1c583', B: '#1d6b66', L: '#27867f', t: '#dba536', s: '#0d3532' },
  NANG_SAO: { m: '#0b0d18', k: '#fff1b8', B: '#b5832a', L: '#f6cf6b', t: '#fff1b8', s: '#5e4010' },
};

/** The chest as hand-placed pixels: 16 x 11 cells scaled up crisp, so each tier keeps its own colours and trim. */
export function PixelChest({ kind, className }: { kind: BagKind; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, 16, 11);
    GRID.forEach((row, y) => row.split("").forEach((c, x) => {
      const col = PALETTE[kind][c];
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }));
  }, [kind]);
  return <canvas ref={ref} width={16} height={11} aria-hidden="true" className={className} style={{ imageRendering: 'pixelated' }} />;
}
