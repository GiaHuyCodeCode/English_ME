import type { PartMeta } from '../part-renderer';

const BASE = '/sprites/hero-parts/body';

export const BODY_HEAD_PARTS: Record<'light' | 'tan', { front: PartMeta; side: PartMeta }> = {
  light: {
    front: { src: `${BASE}/head-light-front.png`, w: 32, h: 30, pivotX: 16, pivotY: 16 },
    side: { src: `${BASE}/head-light-side.png`, w: 32, h: 30, pivotX: 16, pivotY: 16 },
  },
  tan: {
    front: { src: `${BASE}/head-tan-front.png`, w: 32, h: 30, pivotX: 16, pivotY: 16 },
    side: { src: `${BASE}/head-tan-side.png`, w: 32, h: 30, pivotX: 16, pivotY: 16 },
  },
};

export const EYE_OVERLAY_PARTS: Record<'cyan' | 'gold' | 'dark' | 'ice', { front: PartMeta; side: PartMeta }> = {
  cyan: {
    front: { src: `${BASE}/eyes-cyan-front.png`, w: 24, h: 10, pivotX: 12, pivotY: 3 },
    side: { src: `${BASE}/eyes-cyan-side.png`, w: 14, h: 10, pivotX: 2, pivotY: 3 },
  },
  gold: {
    front: { src: `${BASE}/eyes-gold-front.png`, w: 24, h: 10, pivotX: 12, pivotY: 3 },
    side: { src: `${BASE}/eyes-gold-side.png`, w: 14, h: 10, pivotX: 2, pivotY: 3 },
  },
  dark: {
    front: { src: `${BASE}/eyes-dark-front.png`, w: 24, h: 10, pivotX: 12, pivotY: 3 },
    side: { src: `${BASE}/eyes-dark-side.png`, w: 14, h: 10, pivotX: 2, pivotY: 3 },
  },
  ice: {
    front: { src: `${BASE}/eyes-ice-front.png`, w: 24, h: 10, pivotX: 12, pivotY: 3 },
    side: { src: `${BASE}/eyes-ice-side.png`, w: 14, h: 10, pivotX: 2, pivotY: 3 },
  },
};

export const SCAR_PART: PartMeta = {
  src: `${BASE}/scar-luffy.png`,
  w: 10,
  h: 8,
  pivotX: 8,
  pivotY: -3,
};
