import { HERO_ULTI_CAST } from '../../exercises/vocabulary-blocks/hero-identity/ultimates';
import { SCHOOLS } from '../../exercises/vocabulary-blocks/hero-schools';
import { PFX } from '../../exercises/vocabulary-blocks/pixel-fx-catalog';
import { PFX_COST_MS } from '../../exercises/vocabulary-blocks/pixel-fx-cost';
import type { PfxName } from '../../exercises/vocabulary-blocks/pixel-fx-protocol';
import { HERO_CATALOG, heroesByWork, type HeroCatalogEntry } from '../../../lib/gacha/catalog';
import type { Fact, Text } from '../../../lib/gacha/facts';
import { FACTION_COLORS } from '../../../lib/gacha/factions';
import { RANKS, rankOfSchool, type RankId } from '../../../lib/gacha/rank';
import { isHandWeapon, type WeaponKind } from '../../../lib/warrior-weapons';
import type { BeatKind } from './timeline';

export const BASE_OPENING_PFX = ['hitSpark', 'confetti', 'fireworkBurst'] as const satisfies readonly PfxName[];
export const ULTI_PFX_MAX_COST_MS = 4.0;
export const VI_STAGGER_SECONDS = 0.55;

export type StageTone = 'normal' | 'gold';

export interface FactStageFxPlan {
  weaponFx: PfxName;
  ultiFx: PfxName;
}

const TRANSITION_FX = new Set<string>([
  'blinds',
  'burnAway',
  'crtOff',
  'diamondWipe',
  'glitchWipe',
  'iris',
  'pixelDissolve',
  'shatterWipe',
  'slashWipe',
  'starIris',
]);

const WEAPON_FX_BY_KIND: Readonly<Record<WeaponKind, PfxName>> = {
  sword: 'swordSlash',
  twin: 'doubleSlash',
  cleaver: 'heavyCleave',
  fist: 'fistRush',
  greatsword: 'heavyCleave',
  katana: 'swordSlash',
  buster: 'cannonball',
  zsaber: 'laserBolt',
  nodachi: 'crescentWave',
  scythe: 'scytheReap',
  lance: 'spearSweep',
  kunai: 'daggerFlurry',
  ki: 'kiBeam',
  nichirin: 'swordSlash',
  triple: 'slashBarrage',
  odm: 'doubleSlash',
  seal: 'runeCircle',
  automail: 'sparkArc',
  wand: 'magicCircle',
  flamekatana: 'flamePillar',
  claw: 'clawSwipe',
  chokuto: 'zapHit',
  glove: 'meleeUppercut',
  frostfire: 'frostNova',
  starfist: 'starFall',
  dagger: 'daggerFlurry',
  spear: 'spearStreak',
  staff: 'manaBurst',
  jian: 'meleeThrust',
  cards: 'arcaneMissiles',
  chainblade: 'whipCrack',
  beastclaw: 'clawSwipe',
  gauntlet: 'bluntHit',
  mic: 'spellCharge',
  brush: 'shadowTendrils',
  dragonblade: 'dragonCoil',
  rapier: 'meleeThrust',
  fan: 'tornado',
  demonblade: 'darkExplosion',
  vine: 'vineWhip',
  ladle: 'bluntHit',
  book: 'magicCircle',
  talisman: 'hexSigil',
  paw: 'zapHit',
  blueprint: 'hologram',
  pincer: 'parry',
  dreamblade: 'spinSlash',
  chainsaw: 'heavyCleave',
  wraps: 'fistRush',
  battleaxe: 'hammerSmash',
  nanoblade: 'empBlast',
  throwingstar: 'daggerFlurry',
  hoe: 'earthSpike',
};

const HERO_BY_ID = new Map<string, HeroCatalogEntry>(HERO_CATALOG.map((h) => [h.id, h]));

function isSafeFactFx(id: string | null | undefined): id is PfxName {
  if (!id || !Object.hasOwn(PFX, id) || TRANSITION_FX.has(id)) return false;
  const mod = PFX[id as PfxName] as { meta?: { tags?: readonly string[]; actor?: unknown } };
  if (mod.meta?.tags?.includes('transition')) return false;
  if (mod.meta?.actor) return false;
  const cost = PFX_COST_MS[id as PfxName];
  return typeof cost === 'number' && cost <= ULTI_PFX_MAX_COST_MS;
}

function firstSafeFx(candidates: ReadonlyArray<string | null | undefined>): PfxName {
  for (const id of candidates) {
    if (isSafeFactFx(id)) return id;
  }
  return 'hitSpark';
}

export function factStageFxPlan(
  hero: Pick<HeroCatalogEntry, 'id' | 'school' | 'weapon' | 'unarmed'>,
): FactStageFxPlan {
  const school = SCHOOLS[hero.school];
  const weaponCandidate =
    hero.unarmed && !isHandWeapon(hero.weapon)
      ? 'bluntHit'
      : WEAPON_FX_BY_KIND[hero.weapon];

  const weaponFx = firstSafeFx([weaponCandidate, school?.slash, school?.hitFx, 'hitSpark']);

  const cast = HERO_ULTI_CAST[hero.id];
  const castParts = cast ? [cast[3], cast[1], cast[2]] : [];
  const castCandidates = castParts.map((part) => (typeof part === 'string' ? part : part?.fx));
  const ultiFx = firstSafeFx([...castCandidates, school?.entry, school?.hitFx, 'hitSpark']);

  return { weaponFx, ultiFx };
}

export function buildOpeningWarmList(
  heroId: string,
  legendary: boolean,
  companionFxName?: string,
): PfxName[] {
  const set = new Set<PfxName>(BASE_OPENING_PFX);
  if (legendary && companionFxName && Object.hasOwn(PFX, companionFxName)) {
    set.add(companionFxName as PfxName);
  }
  const hero = HERO_BY_ID.get(heroId);
  if (hero) {
    const plan = factStageFxPlan(hero);
    set.add(plan.weaponFx);
    set.add(plan.ultiFx);
  }
  return Array.from(set);
}

export function resolveStageTone({
  kind,
  factIndex,
  legendary,
  pityHit,
}: {
  kind: 'bag' | BeatKind;
  factIndex?: number;
  legendary: boolean;
  pityHit: boolean;
}): StageTone {
  if (pityHit) return 'gold';
  if (!legendary) return 'normal';
  if (kind === 'bag' || kind === 'tear') return 'normal';
  if (kind === 'fact') return (factIndex ?? 0) >= 2 ? 'gold' : 'normal';
  return 'gold';
}

export function factAccentHue(
  hero: Pick<HeroCatalogEntry, 'rank' | 'school' | 'legendary'>,
  factIndex: number,
  tone: StageTone,
  main: string,
  hot: string,
): string {
  if (factIndex === 0) {
    if (tone === 'gold') return '#ffd24a';
    if (hero.legendary) return RANKS[rankOfSchool(hero.school)].hue;
    return RANKS[hero.rank].hue;
  }
  if (factIndex === 1) {
    return tone === 'gold' ? '#ffd24a' : main;
  }
  return tone === 'gold' ? '#ffd24a' : hot;
}

export function shouldRevealVi({
  speed,
  isNew,
  reducedMotion,
  beatElapsed,
}: {
  speed: number;
  isNew: boolean;
  reducedMotion: boolean;
  beatElapsed: number;
}): boolean {
  if (speed > 1 || !isNew || reducedMotion) return true;
  return beatElapsed >= VI_STAGGER_SECONDS;
}

export function canFastForward(
  phase: 'bag' | 'play' | 'done',
  stepKind: BeatKind | null,
): boolean {
  if (phase !== 'play' || !stepKind || stepKind === 'toChest') return false;
  return true;
}

export function openingAriaLabel(heroName: string, revealed: boolean): string {
  return revealed ? `Mở túi: ${heroName}` : 'Mở rương anh hùng';
}

export interface ResolvedFactDisplay {
  value: Text;
  note?: Text;
  rankIcon: string;
  /** The rank the first fact lights on the ladder. */
  rankId: RankId;
}

export function resolveFactDisplay(
  fact: Pick<Fact, 'value' | 'note'>,
  hero: Pick<HeroCatalogEntry, 'rank' | 'school' | 'legendary'>,
  factIndex: number,
  tone: StageTone,
): ResolvedFactDisplay {
  if (factIndex === 0 && hero.legendary && tone === 'normal') {
    const r = RANKS[rankOfSchool(hero.school)];
    return {
      value: { en: r.en, ...(fact.value.vi !== undefined ? { vi: r.vi } : {}) },
      note: { en: r.blurb.en, ...(fact.note?.vi !== undefined ? { vi: r.blurb.vi } : {}) },
      rankIcon: r.icon,
      rankId: r.id,
    };
  }
  return {
    value: fact.value,
    note: fact.note,
    rankIcon: RANKS[hero.rank].icon,
    rankId: hero.rank,
  };
}

const INK = '#101808';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Text colour for a button or badge filled with the hero's accent: whichever of ink and white reads better. */
export function onAccent(accent: string): string {
  const l = luminance(accent);
  return 1.05 / (l + 0.05) > (l + 0.05) / (luminance(INK) + 0.05) ? '#ffffff' : INK;
}

const GOLD = '#ffd24a';

export interface FactTheme {
  /** The room's own colour: the plate behind the picture and the walls. */
  plate: string;
  /** The door frame, the carpet and the sign. */
  frame: string;
  /** Text on the plate. */
  ink: string;
  /** Text on the sign. */
  frameInk: string;
}

/**
 * Every fact is a room with its own colours: the rank's hue, the faction's pair, the hero's own colour, then a dark
 * screening room lit by the posters. Gold takes the room over once the scene may tell that the hero is a legend.
 */
export function factTheme(
  hero: Pick<HeroCatalogEntry, 'rank' | 'school' | 'legendary'>,
  factIndex: number,
  tone: StageTone,
  [dark, main, hot]: readonly [string, string, string],
): FactTheme {
  const gold = tone === 'gold';
  let plate: string;
  let frame: string;
  if (factIndex === 0) {
    plate = factAccentHue(hero, 0, tone, main, hot);
    frame = gold ? '#fff3b0' : main;
  } else if (factIndex === 1) {
    [plate, frame] = FACTION_COLORS[hero.school];
    if (gold) frame = GOLD;
  } else if (factIndex === 2) {
    plate = gold ? GOLD : main;
    frame = hot;
  } else {
    plate = dark;
    frame = gold ? GOLD : main;
  }
  return { plate, frame, ink: onAccent(plate), frameInk: onAccent(frame) };
}

/**
 * The posters of the series room, at most four. Only heroes the student already owns are shown; the others are
 * counted as locked cards and never named, so the room gives nothing away.
 */
export function seriesPosters(
  hero: Pick<HeroCatalogEntry, 'id' | 'work'>,
  ownedIds: ReadonlySet<string>,
): { owned: HeroCatalogEntry[]; locked: number } {
  const mates = heroesByWork(hero.work).filter((h) => h.id !== hero.id);
  const owned = mates.filter((h) => ownedIds.has(h.id)).slice(0, 4);
  return { owned, locked: Math.min(4, mates.length) - owned.length };
}

/** Heroes the student has already seen: the chest, minus the new ones still waiting in this batch of openings. */
export function revealedHeroIds(
  cards: readonly { heroId: string }[],
  waiting: readonly { heroId: string; isNew: boolean }[],
): Set<string> {
  const ids = new Set(cards.map((c) => c.heroId));
  for (const r of waiting) if (r.isNew) ids.delete(r.heroId);
  return ids;
}
