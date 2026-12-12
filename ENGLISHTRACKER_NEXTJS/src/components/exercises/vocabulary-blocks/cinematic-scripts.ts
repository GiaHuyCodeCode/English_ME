// The cinematic moments of a battle and the scripts that play them. The scene asks `cinematicFor` once per moment: a
// null answer means "play the fight as it is", which is what simple and normal always get.
import type { BattleProfile } from './battle-mode';
import { adaptScript, type CinematicScript, type Shot } from './cinematic-director';
import { BOSS_ARCHETYPES, type BossArchetypeId } from './boss-stages';
import { HERO_IDENTITY } from './hero-identity/index';
import { HERO_PALETTE } from './hero-palettes';
import { WARRIOR_WEAPON } from '../../../lib/warrior-weapons';

/** What the audio layer can play at the start of a cut-away. */
export const STINGER_KINDS = ['intro', 'ulti', 'phase2'] as const;
export type StingerKind = (typeof STINGER_KINDS)[number];

export type CinematicMoment = 'bossIntro' | 'ulti' | 'phaseTwo';

export interface MomentContext {
  warriorId?: string | null;
  bossId?: string | null;
  keyboardOpen: boolean;
  reducedMotion: boolean;
}

const FEATURE: Record<CinematicMoment, keyof Pick<BattleProfile, 'bossIntro' | 'ultiCutaway' | 'stagingExtras'>> = {
  bossIntro: 'bossIntro',
  ulti: 'ultiCutaway',
  phaseTwo: 'stagingExtras',
};

const WHITEOUT_MS = 250;

/** Length of a hero's ultimate cut-away: its prop, closed eyes, the glow, and the flash that hands over to the fight. */
export const ULTI_CUTAWAY_MS = 1650;

const NIGHT = '#0b0714';

/**
 * The ultimate's close-up, per hero: the weapon in the dark (350), the hero with eyes shut (450), the eyes light up in
 * the hero's own colours and the room shifts to them (600), then a white flash covers the cut to the fight (250). A
 * domain (K2) washes the whole screen in the hero's colour instead of spinning the sunwheel.
 */
export function ultiCutawayScript(warriorId: string): CinematicScript {
  const identity = HERO_IDENTITY[warriorId];
  const [dark, main, hot] = HERO_PALETTE[warriorId] ?? ['#1a1033', '#fde047', '#ffffff'];
  const weapon = (WARRIOR_WEAPON as Record<string, never>)[warriorId] ?? ('sword' as never);
  const domain = identity?.ulti.staging === 'K2';
  const wheel = (color: string, spin: number) => ({ type: 'sunwheel', spin, color }) as const;
  const callout = { type: 'marquee', text: identity?.ulti.name ?? 'Tuyệt kỹ' } as const;
  const bars = { type: 'letterbox' } as const;
  const shots: Shot[] = [
    { kind: 'cutaway', ms: 350, costMs: 0, enter: 'cut', layers: [wheel(dark, 0.05), { type: 'prop', weapon }, bars] },
    { kind: 'cutaway', ms: 450, costMs: 0, layers: [wheel(dark, 0.05), { type: 'hero', scale: 3, eyes: 'closed' }, bars] },
    domain
      ? { kind: 'cutaway', ms: 600, costMs: 0, enter: 'tintFade', sfx: 'ulti', palette: { from: [dark], to: [main, hot], at: 0.3 },
          layers: [{ type: 'hero', scale: 3, eyes: 'glow' }, callout, bars], particles: { fx: 'sparkArc', count: 14 } }
      : { kind: 'cutaway', ms: 600, costMs: 0, sfx: 'ulti', palette: { from: [dark], to: [main, hot], at: 0.3 },
          layers: [wheel(main, 0.3), { type: 'hero', scale: 3, eyes: 'glow' }, callout, bars], particles: { fx: 'sparkArc', count: 14 } },
    { kind: 'transition', ms: WHITEOUT_MS, costMs: 0, enter: 'whiteout', exit: 'whiteout' },
  ];
  return { id: 'ulti:' + warriorId, shots, skippable: true };
}

/** The boss's entrance: its area, the boss dropping in, its name, then a flash that hides the cut to the fight. */
export function bossIntroScript(bossId: BossArchetypeId | string): CinematicScript {
  const boss = BOSS_ARCHETYPES[bossId as BossArchetypeId] ?? BOSS_ARCHETYPES.spectral_lich;
  const wheel = { type: 'sunwheel', spin: 0.08, color: boss.color } as const;
  const shots: Shot[] = [
    { kind: 'cutaway', ms: 650, costMs: 0, enter: 'tintFade', sfx: 'intro',
      palette: { from: ['#0b0714'], to: [boss.color], at: 0.6 },
      layers: [wheel, { type: 'marquee', text: boss.area }] },
    { kind: 'cutaway', ms: 800, costMs: 0, layers: [wheel, { type: 'boss', id: boss.id, drop: true, ripple: true }] },
    { kind: 'cutaway', ms: 700, costMs: 0, layers: [wheel, { type: 'boss', id: boss.id, drop: false, ripple: false }, { type: 'marquee', text: boss.name }] },
    { kind: 'transition', ms: WHITEOUT_MS, costMs: 0, enter: 'whiteout', exit: 'whiteout' },
  ];
  return { id: 'bossIntro:' + boss.id, shots, skippable: true };
}

/** The boss turning on you at half health: a quick shudder of its sprite and a flash. 800 ms, never more. */
export function bossPhaseTwoScript(bossId: BossArchetypeId | string): CinematicScript {
  const boss = BOSS_ARCHETYPES[bossId as BossArchetypeId] ?? BOSS_ARCHETYPES.spectral_lich;
  const wheel = { type: 'sunwheel', spin: 0.4, color: boss.color } as const;
  const shots: Shot[] = [
    { kind: 'cutaway', ms: 550, costMs: 0, enter: 'tintFade', sfx: 'phase2', palette: { from: ['#0b0714'], to: [boss.color, boss.glow], at: 0.4 },
      layers: [wheel, { type: 'boss', id: boss.id, drop: false, ripple: true }, { type: 'letterbox' }] },
    { kind: 'transition', ms: 250, costMs: 0, enter: 'whiteout', exit: 'whiteout' },
  ];
  return { id: 'phase2:' + boss.id, shots, skippable: true };
}

// Filled in as each moment is built (boss intro, ulti cut-away, phase two).
const BUILDERS: Partial<Record<CinematicMoment, (ctx: MomentContext) => CinematicScript | null>> = {
  bossIntro: (ctx) => (ctx.bossId ? bossIntroScript(ctx.bossId) : null),
  ulti: (ctx) => (ctx.warriorId ? ultiCutawayScript(ctx.warriorId) : null),
  phaseTwo: (ctx) => (ctx.bossId ? bossPhaseTwoScript(ctx.bossId) : null),
};

export function cinematicFor(profile: BattleProfile, moment: CinematicMoment, ctx: MomentContext): CinematicScript | null {
  if (!profile[FEATURE[moment]]) return null;
  const script = BUILDERS[moment]?.(ctx) ?? null;
  return script ? adaptScript(script, ctx) : null;
}
