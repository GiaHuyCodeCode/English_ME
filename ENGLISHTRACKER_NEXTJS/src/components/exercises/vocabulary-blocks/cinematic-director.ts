// A cinematic moment as data: a list of shots, each with a length and what it shows. Pure functions say which shot a
// moment falls in, where a skip lands, and how a script bends to the device (keyboard open, reduced motion).
// Nothing here draws; the cut-away renderer reads these.
import type { WeaponKind } from '../../../lib/warrior-weapons';
import type { PixelFxId } from './pixel-fx-catalog';

/** cutaway: the game is hidden behind stills. transition: a flash that hides the change. arena: the fight itself. */
export type ShotKind = 'cutaway' | 'transition' | 'arena';

export type CutawayLayer =
  /** The patterned wheel behind everything; spins by `spin` turns per second. */
  | { type: 'sunwheel'; spin: number; color: string }
  /** A close-up of the hero's weapon. */
  | { type: 'prop'; weapon: WeaponKind }
  | { type: 'hero'; scale: number; eyes: 'closed' | 'open' | 'glow' }
  | { type: 'boss'; id?: string; drop: boolean; ripple: boolean }
  /** A name running along the lower band. */
  | { type: 'marquee'; text: string }
  | { type: 'letterbox' };

export interface Shot {
  kind: ShotKind;
  ms: number;
  layers?: readonly CutawayLayer[];
  /** The scene's colours change from `from` to `to` at this fraction of the shot. */
  palette?: { from: readonly string[]; to: readonly string[]; at: number };
  /** Pixel-effect sprites drifting over the shot (drawn ahead of time, moved with transform). */
  particles?: { fx: PixelFxId; count: number };
  enter?: 'whiteout' | 'tintFade' | 'cut';
  exit?: 'whiteout' | 'cut';
  sfx?: string;
  /** What the shot asks of the effects worker at its busiest, ms (the budget test adds these up). */
  costMs: number;
}

export interface CinematicScript {
  id: string;
  shots: readonly Shot[];
  skippable: boolean;
}

export function scriptMs(script: CinematicScript, kind?: ShotKind): number {
  return script.shots.reduce((sum, shot) => (kind === undefined || shot.kind === kind ? sum + shot.ms : sum), 0);
}

/** The shot a moment (ms from the script's start) falls in, and how far into it (0..1); null once it is over. */
export function shotAt(script: CinematicScript, tMs: number): { index: number; shot: Shot; localU: number } | null {
  let start = 0;
  const t = Math.max(0, tMs);
  for (let index = 0; index < script.shots.length; index++) {
    const shot = script.shots[index];
    if (t < start + shot.ms) return { index, shot, localU: (t - start) / shot.ms };
    start += shot.ms;
  }
  return null;
}

/** Where a skip lands: the start of the closing transition, so the flash still hides the cut. Never backwards. */
export function skipTarget(script: CinematicScript, tMs: number): number {
  let start = 0;
  let lastTransition = -1;
  for (const shot of script.shots) {
    if (shot.kind === 'transition') lastTransition = start;
    start += shot.ms;
  }
  return Math.max(tMs, lastTransition >= 0 ? lastTransition : start);
}

/** The script as this device should play it. An open keyboard leaves only the fight; reduced motion stills the art. */
export function adaptScript(script: CinematicScript, env: { keyboardOpen: boolean; reducedMotion: boolean }): CinematicScript {
  if (!env.keyboardOpen && !env.reducedMotion) return script;
  const shots = script.shots
    .filter((shot) => !env.keyboardOpen || shot.kind === 'arena')
    .map((shot) => {
      if (!env.reducedMotion) return shot;
      const { particles: _particles, ...rest } = shot;
      return {
        ...rest,
        layers: shot.layers?.map((layer) => (layer.type === 'sunwheel' ? { ...layer, spin: 0 } : layer)),
      };
    });
  return { ...script, shots };
}
