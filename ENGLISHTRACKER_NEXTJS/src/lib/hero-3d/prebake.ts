export const PREBAKE_SLOTS = 12;
const MAX_BAKED_FRAMES = 128;

const bakedCache = new Map<string, HTMLCanvasElement>();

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

export function getPrebakeStats(): { size: number; max: number } {
  return { size: bakedCache.size, max: MAX_BAKED_FRAMES };
}

export function clearPrebakeCache(): void {
  bakedCache.clear();
}
