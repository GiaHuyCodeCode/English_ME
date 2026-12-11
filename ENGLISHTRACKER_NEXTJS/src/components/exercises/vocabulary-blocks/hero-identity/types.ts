// What makes a hero recognisably someone: the work and character it comes from, the original names of its
// techniques, the pixel effects each technique leaves, and its ultimate staged as a few timed phases.
import type { PixelFxId } from '../pixel-fx-catalog';
import type { SchoolId } from '../hero-schools';
import type { HeroMove } from '../combat-engine';
import type { StagingId } from './stagings';

export interface FxCue {
  fx: PixelFxId;
  /**
   * boss (default): on the contact point. hero: from the hero's hand (beams, breath, thrown things).
   * floor: on the floor under the boss. screen: across the arena (weather, darkness).
   */
  at?: 'boss' | 'hero' | 'floor' | 'screen';
  /** Nudge in art pixels. */
  dx?: number;
  dy?: number;
  /** Seconds after the cue is reached. */
  delay?: number;
  /** Play within this many seconds (defaults to the beat). */
  fit?: number;
  /** hero (default): the hero's color ramp. own: the effect's native palette (real fire, real water). */
  palette?: 'hero' | 'spark' | 'own';
  flip?: boolean;
  /** Fly from the hero's hand to the boss over the cue's play time (projectiles). */
  travel?: boolean;
  /** Effect-specific knobs (pixelfx meta.options). */
  opts?: Record<string, unknown>;
}

/**
 * start: 0..0.5 spans the combo before the finisher (charge, backdrop, summons), 0.5..1 the finisher beat
 * itself — so the payload always lands on the last blow whatever the combo length.
 */
export interface UltiPhase extends FxCue {
  start: number;
  /** Screen jolt in px when the phase lands. */
  shake?: number;
}

export interface TechniqueSpec {
  move: HeroMove;
  /** Callout shown over the boss: the original technique name. */
  name: string;
  cues: readonly FxCue[];
}

export interface HeroIdentity {
  school: SchoolId;
  source: { work: string; character: string };
  techniques: readonly TechniqueSpec[];
  finisher: { name: string; cues: readonly FxCue[] };
  ulti: { name: string; staging: StagingId; phases: readonly UltiPhase[] };
}

/** What a school file writes by hand; the ultimate's staging and effects come from ultimates.ts. */
export type HeroIdentityData = Omit<HeroIdentity, 'ulti'> & { ulti: { name: string } };

/** Short builders: keep 100 heroes' data readable. */
export const c = (fx: PixelFxId, o: Omit<FxCue, 'fx'> = {}): FxCue => ({ fx, ...o });
export const t = (move: HeroMove, name: string, ...cues: FxCue[]): TechniqueSpec => ({ move, name, cues });
export const u = (start: number, fx: PixelFxId, o: Omit<UltiPhase, 'fx' | 'start'> = {}): UltiPhase => ({ start, fx, ...o });
export const fin = (name: string, ...cues: FxCue[]) => ({ name, cues });
export const ult = (name: string) => ({ name });
