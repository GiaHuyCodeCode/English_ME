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
