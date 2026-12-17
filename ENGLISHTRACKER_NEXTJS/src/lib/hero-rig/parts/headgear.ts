import type { PartMeta } from '../part-renderer';

const BASE = '/sprites/hero-parts/headgear';

export type HeadgearId = 'straw-hat' | 'hollow-mask' | 'red-headband';

export interface HeadgearMeta extends PartMeta {
  /** If set, clips any hair pixels above (head.y + clipsHairAboveOffset) so hats sit cleanly over hair. */
  clipsHairAboveOffset?: number;
}

export const HEADGEAR_PARTS: Record<HeadgearId, HeadgearMeta> = {
  'straw-hat': { src: `${BASE}/straw-hat.png`, w: 48, h: 24, pivotX: 24, pivotY: 23, clipsHairAboveOffset: -7 },
  'hollow-mask': { src: `${BASE}/hollow-mask.png`, w: 20, h: 24, pivotX: 16, pivotY: 10 },
  'red-headband': { src: `${BASE}/red-headband.png`, w: 38, h: 16, pivotX: 19, pivotY: 14 },
};
