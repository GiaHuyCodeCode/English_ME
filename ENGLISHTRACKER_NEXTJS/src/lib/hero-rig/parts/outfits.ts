import type { PartMeta } from '../part-renderer';

const BASE = '/sprites/hero-parts/outfits';

export interface OutfitPartSet {
  chest: PartMeta;
  cape?: PartMeta;
  sleeve: PartMeta;
  boot: PartMeta;
}

export type OutfitId = 'long-coat' | 'shihakusho' | 'open-vest' | 'knight-armor' | 'samurai-hakama';

export const OUTFIT_PARTS: Record<OutfitId, OutfitPartSet> = {
  'long-coat': {
    chest: { src: `${BASE}/long-coat-chest.png`, w: 28, h: 28, pivotX: 14, pivotY: 14 },
    cape: { src: `${BASE}/long-coat-cape.png`, w: 34, h: 34, pivotX: 17, pivotY: 4 },
    sleeve: { src: `${BASE}/long-coat-sleeve.png`, w: 12, h: 16, pivotX: 6, pivotY: 3 },
    boot: { src: `${BASE}/long-coat-boot.png`, w: 12, h: 20, pivotX: 6, pivotY: 2 },
  },
  shihakusho: {
    chest: { src: `${BASE}/shihakusho-chest.png`, w: 28, h: 28, pivotX: 14, pivotY: 14 },
    cape: { src: `${BASE}/shihakusho-cape.png`, w: 32, h: 32, pivotX: 16, pivotY: 4 },
    sleeve: { src: `${BASE}/shihakusho-sleeve.png`, w: 12, h: 16, pivotX: 6, pivotY: 3 },
    boot: { src: `${BASE}/shihakusho-boot.png`, w: 12, h: 20, pivotX: 6, pivotY: 2 },
  },
  'open-vest': {
    chest: { src: `${BASE}/open-vest-chest.png`, w: 28, h: 28, pivotX: 14, pivotY: 14 },
    sleeve: { src: `${BASE}/open-vest-sleeve.png`, w: 12, h: 16, pivotX: 6, pivotY: 3 },
    boot: { src: `${BASE}/open-vest-boot.png`, w: 12, h: 20, pivotX: 6, pivotY: 2 },
  },
  'knight-armor': {
    chest: { src: `${BASE}/knight-armor-chest.png`, w: 34, h: 28, pivotX: 17, pivotY: 14 },
    cape: { src: `${BASE}/knight-armor-cape.png`, w: 36, h: 34, pivotX: 18, pivotY: 4 },
    sleeve: { src: `${BASE}/knight-armor-sleeve.png`, w: 12, h: 16, pivotX: 6, pivotY: 3 },
    boot: { src: `${BASE}/knight-armor-boot.png`, w: 12, h: 20, pivotX: 6, pivotY: 2 },
  },
  'samurai-hakama': {
    chest: { src: `${BASE}/samurai-hakama-chest.png`, w: 30, h: 28, pivotX: 15, pivotY: 14 },
    cape: { src: `${BASE}/samurai-hakama-cape.png`, w: 32, h: 30, pivotX: 16, pivotY: 4 },
    sleeve: { src: `${BASE}/samurai-hakama-sleeve.png`, w: 12, h: 16, pivotX: 6, pivotY: 3 },
    boot: { src: `${BASE}/samurai-hakama-boot.png`, w: 12, h: 20, pivotX: 6, pivotY: 2 },
  },
};
