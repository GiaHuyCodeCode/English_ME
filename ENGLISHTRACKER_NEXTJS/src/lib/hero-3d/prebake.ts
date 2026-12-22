import { familyOf } from './combat-keys-3d';
import type { HeroMove } from '@/components/exercises/vocabulary-blocks/combat-engine';

// Odd, so one slot lands exactly on the contact (0.5). The largest kit warms 254 frames.
export const PREBAKE_SLOTS = 13;
// One warrior's warm set and a little spare (about 0.2 MB each).
export const MAX_BAKED_FRAMES = 280;
/**
 * Every act of the boss on stage and the hero's hurt and gathering frames. Kept apart, so a long hero kit never pushes them out
 * mid-fight.
 */
export const MAX_BODY_FRAMES = 186;
/** The rush and the back flip are short and share the cache with every swing: fewer frames are enough. */
const TRAVEL_FRAMES = 8;
export const MAX_LIVING_FRAMES = 96;

const bakedCache = new Map<string, HTMLCanvasElement>();
const livingCache = new Map<string, HTMLCanvasElement>();
const bodyCache = new Map<string, HTMLCanvasElement>();

export function getBodyFrame(key: string): HTMLCanvasElement | undefined {
  const hit = bodyCache.get(key);
  if (hit) {
    bodyCache.delete(key);
    bodyCache.set(key, hit);
  }
  return hit;
}

export function setBodyFrame(key: string, canvas: HTMLCanvasElement): void {
  if (!bodyCache.has(key) && bodyCache.size >= MAX_BODY_FRAMES) {
    const oldest = bodyCache.keys().next().value;
    if (oldest) bodyCache.delete(oldest);
  }
  bodyCache.set(key, canvas);
}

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
  bodyCache.clear();
}

export function bakeSlotFor(pose: string, t = 0): number {
  if (pose !== 'dash' && pose !== 'flip') return toBakeSlot(t);
  return toBakeSlot(Math.round(Math.max(0, Math.min(1, t)) * (TRAVEL_FRAMES - 1)) / (TRAVEL_FRAMES - 1));
}

export interface WarmJob { pose: 'idle' | 'dash' | 'flip' | 'attack'; move?: HeroMove; slot: number; glow: boolean; alt: boolean }

/**
 * Every frame an exchange can ask for, ultimate (glowing) ones first. A windup is drawn from the same frames as its
 * attack, and only a flurry has a second hand.
 */
export function ultiWarmJobs(moves: readonly HeroMove[]): WarmJob[] {
  const jobs: WarmJob[] = [{ pose: 'idle', slot: 0, glow: true, alt: false }];
  const travel = Array.from({ length: TRAVEL_FRAMES }, (_, i) => toBakeSlot(i / (TRAVEL_FRAMES - 1)));
  for (const glow of [true, false]) {
    for (const pose of ['dash', 'flip'] as const) for (const slot of travel) jobs.push({ pose, slot, glow, alt: false });
    for (const move of moves) {
      // The finisher is only ever drawn glowing.
      if (!glow && bakeGlow(move)) continue;
      for (const alt of familyOf(move) === 'flurry' ? [false, true] : [false]) {
        for (let slot = 0; slot < PREBAKE_SLOTS; slot++) jobs.push({ pose: 'attack', move, slot, glow, alt });
      }
    }
  }
  return jobs;
}

/**
 * Whether the hero is drawn with glowing eyes (an ultimate) in a frame of this move. The bake key carries this flag,
 * so warming a frame with the wrong value fills a cache entry the fight never asks for and leaves the real one to be
 * rendered with WebGL in the middle of the exchange.
 */
export function bakeGlow(move: string | undefined, ultimateStart = false): boolean {
  return ultimateStart || move === 'finisher';
}
