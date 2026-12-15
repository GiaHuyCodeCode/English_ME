import type { BagKind } from './api';

/** Rows: pool of 5+ heroes, 3-4 heroes, 1-2 heroes. Columns: normal, discovery, upgrade. */
const TABLE = [
  [400, 560, 440],
  [440, 620, 480],
  [500, 700, 550],
] as const;
const COLUMN: Record<BagKind, 0 | 1 | 2> = { THUONG: 0, KHAM_PHA: 1, NANG_SAO: 2 };

export function bagPrice(kind: BagKind, poolSize: number): number {
  const row = poolSize >= 5 ? 0 : poolSize >= 3 ? 1 : 2;
  return TABLE[row][COLUMN[kind]];
}

/** The weekly school is 10% cheaper, rounded down to a multiple of 10. */
export function weeklyPrice(price: number): number {
  return Math.floor((price * 0.9) / 10) * 10;
}
