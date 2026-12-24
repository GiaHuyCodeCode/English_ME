import { familyOf } from './combat-keys-3d';
import { AIR_MOVES, type HeroMove } from '@/components/exercises/vocabulary-blocks/combat-engine';

// Odd, so one slot lands exactly on the contact (0.5). The largest kit warms 317 frames.
export const PREBAKE_SLOTS = 13;
// One warrior's warm set and a little spare (about 0.2 MB each).
export const MAX_BAKED_FRAMES = 344;
/**
 * Every act of the boss on stage, its and the hero's gathering and duelling frames, and the hero's hurt and celebrating ones. Kept apart, so a
 * long hero kit never pushes them out mid-fight.
 */
export const MAX_BODY_FRAMES = 516;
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

/**
 * While an exchange plays, a pose that was not painted ahead must not be painted on the spot: a WebGL render read back
 * into a 2D canvas stops a phone's Safari for several frames, and the hero then jumps to where it should already
 * be. The nearest painted slot of the same act stands in for as long as the exchange lasts; the warm-up paints the
 * missing one afterwards.
 */
let playing = false;
export function setExchangePlaying(on: boolean): void {
  playing = on;
}
export const isExchangePlaying = (): boolean => playing;
/** The closest slot to `slot` that `find` knows, up to `reach` away. */
export function nearestSlot<T>(slot: number, reach: number, find: (slot: number) => T | undefined): T | undefined {
  for (let d = 0; d <= reach; d++) {
    const hit = (slot >= d ? find(slot - d) : undefined) ?? find(slot + d);
    if (hit) return hit;
  }
  return undefined;
}
/** What to show for a missing pose now: a stand-in, or undefined when it has to be painted. */
export function standIn<T>(find: () => T | undefined): T | undefined {
  return playing ? find() : undefined;
}

/** Two slots a step, still on the contact: enough for a flurry's quick jabs and for the short airborne swings. */
const coarse = (move: HeroMove | null | undefined, air: boolean): boolean => air || Boolean(move && familyOf(move) === 'flurry');
const everyOther = (slot: number) => Math.round(slot / 2) * 2;

const isTravel = (pose: string): boolean => pose === 'dash' || pose === 'flip' || pose === 'backdash' || pose === 'land';

export function bakeSlotFor(pose: string, t = 0, move?: HeroMove | null, air = false): number {
  if (pose === 'land') return Math.round(Math.max(0, Math.min(1, t)) * 4) * 3;
  if (!isTravel(pose)) return coarse(move, air) ? everyOther(toBakeSlot(t)) : toBakeSlot(t);
  return toBakeSlot(Math.round(Math.max(0, Math.min(1, t)) * (TRAVEL_FRAMES - 1)) / (TRAVEL_FRAMES - 1));
}

export interface WarmJob { pose: 'idle' | 'dash' | 'flip' | 'backdash' | 'land' | 'attack'; move?: HeroMove; slot: number; glow: boolean; alt: boolean; air?: boolean }

/**
 * Every frame an exchange can ask for, ultimate (glowing) ones first. A windup is drawn from the same frames as its
 * attack, and only a flurry has a second hand. The contact of every swing comes first, then its ends, then the slots
 * between them: a hero that evolved a word or two ago then has a stand-in for each move of its ultimate (see standIn).
 */
export function ultiWarmJobs(moves: readonly HeroMove[]): WarmJob[] {
  const jobs: WarmJob[] = [{ pose: 'idle', slot: 0, glow: true, alt: false }, { pose: 'idle', slot: 0, glow: false, alt: false }];
  const travel = Array.from({ length: TRAVEL_FRAMES }, (_, i) => toBakeSlot(i / (TRAVEL_FRAMES - 1)));
  const steps = (move: HeroMove, air: boolean) => Array.from({ length: PREBAKE_SLOTS }, (_, i) => i).filter((i) => !coarse(move, air) || i % 2 === 0);
  for (const glow of [true, false]) {
    for (const pose of ['dash', 'flip', 'backdash'] as const) for (const slot of travel) jobs.push({ pose, slot, glow, alt: false });
    for (let slot = 0; slot < PREBAKE_SLOTS; slot += 3) jobs.push({ pose: 'land', slot, glow, alt: false });
    for (const move of moves) {
      // The finisher is only ever drawn glowing.
      if (!glow && bakeGlow(move)) continue;
      for (const alt of familyOf(move) === 'flurry' ? [false, true] : [false]) {
        for (const slot of steps(move, false)) jobs.push({ pose: 'attack', move, slot, glow, alt });
        if (AIR_MOVES.has(move) && move !== 'aerialRave') for (const slot of steps(move, true)) jobs.push({ pose: 'attack', move, slot, glow, alt, air: true });
      }
      if (move !== 'finisher') continue;
      // It leaps before it cleaves, and lands on the blow; fired as a beam, it is the palms of a kiBeam, glowing.
      for (const slot of steps(move, true)) if (slot <= (PREBAKE_SLOTS - 1) / 2) jobs.push({ pose: 'attack', move, slot, glow, alt: false, air: true });
      if (!moves.includes('kiBeam')) for (const slot of steps('kiBeam', false)) jobs.push({ pose: 'attack', move: 'kiBeam', slot, glow, alt: false });
    }
  }
  // One frame of every act (its contact, or the middle of a rush), then their ends, then the rest.
  const rank = ({ pose, slot }: WarmJob) => (pose === 'idle' || slot === 6 || (isTravel(pose) && slot === 5) ? 0 : slot % 6 === 0 ? 1 : 2);
  return [0, 1, 2].flatMap((r) => jobs.filter((job) => rank(job) === r));
}

/**
 * Whether the hero is drawn with glowing eyes (an ultimate) in a frame of this move. The bake key carries this flag,
 * so warming a frame with the wrong value fills a cache entry the fight never asks for and leaves the real one to be
 * rendered with WebGL in the middle of the exchange.
 */
export function bakeGlow(move: string | undefined, ultimateStart = false): boolean {
  return ultimateStart || move === 'finisher';
}
