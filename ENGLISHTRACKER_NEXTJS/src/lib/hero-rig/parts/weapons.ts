import type { PartMeta } from '../part-renderer';

const BASE = '/sprites/hero-parts/weapons';

export type WeaponId =
  | 'elucidator'
  | 'dark-repulser'
  | 'zangetsu'
  | 'flame-fist'
  | 'broadsword'
  | 'lunar-katana';

export const WEAPON_PARTS: Record<WeaponId, PartMeta> = {
  elucidator: { src: `${BASE}/elucidator.png`, w: 16, h: 44, pivotX: 8, pivotY: 36 },
  'dark-repulser': { src: `${BASE}/dark-repulser.png`, w: 16, h: 44, pivotX: 8, pivotY: 36 },
  zangetsu: { src: `${BASE}/zangetsu.png`, w: 20, h: 52, pivotX: 9, pivotY: 42 },
  'flame-fist': { src: `${BASE}/flame-fist.png`, w: 18, h: 18, pivotX: 9, pivotY: 9 },
  broadsword: { src: `${BASE}/broadsword.png`, w: 20, h: 50, pivotX: 10, pivotY: 41 },
  'lunar-katana': { src: `${BASE}/lunar-katana.png`, w: 14, h: 44, pivotX: 7, pivotY: 36 },
};
