export type Vehicle = 'kart' | 'boat' | 'plane';

/** 0 road, 1 water, 2 sky: the track is split in thirds (the server uses the same rule). */
export function terrainAt(position: number, trackLength: number): 0 | 1 | 2 {
  if (position <= 0) return 0;
  return Math.min(2, Math.floor((position * 3) / trackLength)) as 0 | 1 | 2;
}

export function vehicleFor(terrain: 0 | 1 | 2): Vehicle {
  return terrain === 0 ? 'kart' : terrain === 1 ? 'boat' : 'plane';
}

export function trackProgress(position: number, trackLength: number): number {
  return Math.max(0, Math.min(1, position / trackLength));
}

export const ITEM_TEXT: Record<string, string> = {
  BOOST: 'Tăng tốc',
  SLOW_LEADER: 'Làm chậm người dẫn đầu',
  SHIELD: 'Khiên chống vấp',
};

/** Terrain of the straight that leads into `corner`: road first, then water, then sky, each a third of the corners. */
export function terrainForCorner(corner: number, corners: number): 0 | 1 | 2 {
  if (corner <= 0 || corners <= 0) return 0;
  return Math.min(2, Math.floor((3 * corner) / corners)) as 0 | 1 | 2;
}

/** The vertical bend at `corner`: where the racers come from and where the next straight takes them. */
export function cornerTransition(corner: number, corners: number): { from: 0 | 1 | 2; to: 0 | 1 | 2; changes: boolean } {
  const from = terrainForCorner(corner, corners);
  const to = corner + 1 < corners ? terrainForCorner(corner + 1, corners) : from;
  return { from, to, changes: from !== to };
}

/** Share of the track (0..1) taken by road, water and sky, in that order. */
export function zoneFractions(corners: number): [number, number, number] {
  const n = Math.max(1, corners);
  const counts: [number, number, number] = [0, 0, 0];
  for (let c = 0; c < n; c++) counts[terrainForCorner(c, n)]++;
  return [counts[0] / n, counts[1] / n, counts[2] / n];
}
