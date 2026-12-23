// Messages between the battle (main thread) and the pixel-effects worker. Effects travel by catalog name:
// modules are code and cannot be posted to a worker.
import type { PFX } from './pixel-fx-catalog';
import type { BossBody, PixelFxTuning, PixelHit, PixelSpawn } from './pixel-fx-layer';
import type { FxCue } from './hero-identity/types';
import type { HeroMove, TechniqueFx } from './combat-engine';

export type PfxName = keyof typeof PFX;

export type PixelFxCommand =
  | { t: 'init'; canvas: OffscreenCanvas; backCanvas?: OffscreenCanvas }
  | { t: 'spawn'; mod: PfxName; at: PixelSpawn; now: number; extra?: Record<string, unknown> }
  | { t: 'technique'; id?: string; move: HeroMove; fallback?: TechniqueFx; at: PixelSpawn; now: number; finisher: boolean; span?: number }
  | { t: 'cue'; cue: FxCue; at: PixelSpawn; now: number; fit: number }
  | { t: 'ultimate'; id: string; progress: number; at: PixelSpawn; now: number; still: boolean }
  | { t: 'hit'; h: PixelHit; now: number; still: boolean }
  | { t: 'reset' }
  /** The battle mode's effect budget and staggering. */
  | { t: 'tune'; tuning: PixelFxTuning }
  /** The boss's own pixels, for the effects it wears. */
  | { t: 'boss'; body: BossBody | null }
  /** Draw these effects once while idle, ahead of their first use. */
  | { t: 'warm'; names: PfxName[] }
  /** dt is the effect time to advance: hit-stop frames add none. */
  | { t: 'frame'; cssW: number; cssH: number; scale: number; dt: number; now: number };

export type PixelFxReply = { t: 'done'; paintMs: number } | { t: 'fail' };
