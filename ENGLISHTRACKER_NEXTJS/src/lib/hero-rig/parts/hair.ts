import type { PartMeta } from '../part-renderer';

const BASE = '/sprites/hero-parts/hair';

export type HairId = 'spiky-black' | 'spiky-orange' | 'messy-black' | 'messy-brown' | 'topknot-indigo';

export const HAIR_PARTS: Record<HairId, PartMeta> = {
  'spiky-black': { src: `${BASE}/spiky-black.png`, w: 40, h: 36, pivotX: 20, pivotY: 24 },
  'spiky-orange': { src: `${BASE}/spiky-orange.png`, w: 40, h: 36, pivotX: 20, pivotY: 24 },
  'messy-black': { src: `${BASE}/messy-black.png`, w: 38, h: 32, pivotX: 19, pivotY: 22 },
  'messy-brown': { src: `${BASE}/messy-brown.png`, w: 38, h: 34, pivotX: 19, pivotY: 23 },
  'topknot-indigo': { src: `${BASE}/topknot-indigo.png`, w: 38, h: 38, pivotX: 19, pivotY: 26 },
};
