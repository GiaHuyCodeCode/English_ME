// The cinematic moments of a battle and the scripts that play them. The scene asks `cinematicFor` once per moment: a
// null answer means "play the fight as it is", which is what simple and normal always get.
import type { BattleProfile } from './battle-mode';
import { adaptScript, type CinematicScript, type Shot } from './cinematic-director';
import { HERO_IDENTITY } from './hero-identity/index';
import { heroUltiAt } from './hero-identity/ulti-evolution';
import { HERO_PALETTE } from './hero-palettes';

/** Only the hero's ultimate has a cut-away: bosses fight without one. */
export type CinematicMoment = 'ulti';

export interface MomentContext {
  warriorId?: string | null;
  /** The hero's star, so an evolved form's ultimate is announced by its own name. */
  form?: number;
  keyboardOpen: boolean;
  reducedMotion: boolean;
}

const FEATURE: Record<CinematicMoment, keyof Pick<BattleProfile, 'ultiCutaway'>> = {
  ulti: 'ultiCutaway',
};

const WHITEOUT_MS = 250;

/** Length of a hero's ultimate cut-away: closed eyes, the glow and the domain, and the flash that hands over to the fight. */
export const ULTI_CUTAWAY_MS = 1650;

const NIGHT = '#0b0714';

/**
 * The ultimate's close-up, per hero, in two beats: the hero's face with eyes shut (700), then the eyes light up in the
 * hero's own colours and the domain opens (700, the room is tinted to the hero's palette and the name slams in), and a
 * white flash covers the cut to the fight (250). There is no weapon shot: the camera goes straight to the face.
 */
export function ultiCutawayScript(warriorId: string, form = 1): CinematicScript {
  const identity = HERO_IDENTITY[warriorId];
  const [dark, main, hot] = HERO_PALETTE[warriorId] ?? ['#1a1033', '#fde047', '#ffffff'];
  const callout = { type: 'marquee', text: heroUltiAt(warriorId, form)?.name ?? identity?.ulti.name ?? 'Tuyệt kỹ' } as const;
  const bars = { type: 'letterbox' } as const;
  const shots: Shot[] = [
    { kind: 'cutaway', ms: 700, costMs: 0, enter: 'cut', layers: [{ type: 'sunwheel', spin: 0.05, color: dark }, { type: 'hero', scale: 3, eyes: 'closed' }, bars] },
    { kind: 'cutaway', ms: 700, costMs: 0, enter: 'tintFade', sfx: 'ulti', palette: { from: [dark], to: [main, hot], at: 0.3 },
      layers: [{ type: 'hero', scale: 3, eyes: 'glow' }, callout, bars], particles: { fx: 'sparkArc', count: 14 } },
    { kind: 'transition', ms: WHITEOUT_MS, costMs: 0, enter: 'whiteout', exit: 'whiteout' },
  ];
  return { id: 'ulti:' + warriorId, shots, skippable: true };
}

const BUILDERS: Record<CinematicMoment, (ctx: MomentContext) => CinematicScript | null> = {
  ulti: (ctx) => (ctx.warriorId ? ultiCutawayScript(ctx.warriorId, ctx.form) : null),
};

/**
 * Moments that still play over an open phone keyboard. On a phone the keyboard is open the whole time the student
 * types, so a cut-away dropped for it never played there at all. The ultimate's close-up only covers the arena (the
 * input stays where it is) and comes right after an answer, so it plays.
 */
const PLAYS_OVER_KEYBOARD: ReadonlySet<CinematicMoment> = new Set<CinematicMoment>(['ulti']);

export function cinematicFor(profile: BattleProfile, moment: CinematicMoment, ctx: MomentContext): CinematicScript | null {
  if (!profile[FEATURE[moment]]) return null;
  const script = BUILDERS[moment](ctx);
  if (!script) return null;
  const adapted = adaptScript(script, PLAYS_OVER_KEYBOARD.has(moment) ? { ...ctx, keyboardOpen: false } : ctx);
  // Nothing left to show: no overlay at all (an empty one still mounted, played its sting and held the fight a frame).
  return adapted.shots.length > 0 ? adapted : null;
}
