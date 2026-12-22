export const PREBAKE_SLOTS = 12;
const MAX_BAKED_FRAMES = 256;
export const MAX_LIVING_FRAMES = 96;

const bakedCache = new Map<string, HTMLCanvasElement>();
const livingCache = new Map<string, HTMLCanvasElement>();

export function toBakeSlot(moveT = 0): number {
  const t = Math.max(0, Math.min(1, moveT));
  return Math.min(PREBAKE_SLOTS - 1, Math.round(t * (PREBAKE_SLOTS - 1)));
}

export function getBakedFrame(key: string): HTMLCanvasElement | undefined {
  const hit = bakedCache.get(key);
  if (hit) {
    bakedCache.delete(key);
    bakedCache.set(key, hit);
  }
  return hit;
}

export function setBakedFrame(key: string, canvas: HTMLCanvasElement): void {
  if (bakedCache.has(key)) {
    bakedCache.delete(key);
  } else if (bakedCache.size >= MAX_BAKED_FRAMES) {
    const oldest = bakedCache.keys().next().value;
    if (oldest) bakedCache.delete(oldest);
  }
  bakedCache.set(key, canvas);
}

export function getLivingFrame(key: string): HTMLCanvasElement | undefined {
  const hit = livingCache.get(key);
  if (hit) {
    livingCache.delete(key);
    livingCache.set(key, hit);
  }
  return hit;
}

export function setLivingFrame(key: string, canvas: HTMLCanvasElement): void {
  if (livingCache.has(key)) {
    livingCache.delete(key);
  } else if (livingCache.size >= MAX_LIVING_FRAMES) {
    const oldest = livingCache.keys().next().value;
    if (oldest) livingCache.delete(oldest);
  }
  livingCache.set(key, canvas);
}

export function getLivingCacheStats(): { size: number; max: number } {
  return { size: livingCache.size, max: MAX_LIVING_FRAMES };
}

export function clearLivingCache(): void {
  livingCache.clear();
}

export function getPrebakeStats(): { size: number; max: number } {
  return { size: bakedCache.size, max: MAX_BAKED_FRAMES };
}

export function clearPrebakeCache(): void {
  bakedCache.clear();
}

/**
 * Whether the hero is drawn with glowing eyes (an ultimate) in a frame of this move. The bake key carries this flag,
 * so warming a frame with the wrong value fills a cache entry the fight never asks for and leaves the real one to be
 * rendered with WebGL in the middle of the exchange.
 */
export function bakeGlow(move: string | undefined, ultimateStart = false): boolean {
  return ultimateStart || move === 'finisher';
}
