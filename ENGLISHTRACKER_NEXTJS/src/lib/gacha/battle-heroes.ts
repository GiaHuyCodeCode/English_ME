import {
  WARRIOR_ROSTER,
  type HeroForm,
  type HeroTransformState,
  type MatchWarriors,
  type WarriorArchetypeId,
} from '../../components/exercises/vocabulary-blocks/combat-engine';
import type { GachaCard } from './api';
import type { OwnedHero } from './chest-lineup';
import type { PlayStyle } from './play-style';
import type { Star, StarState } from '../hero-progress';

/** Which heroes a battle may use, resolved from the student's chest and remembered play style. */
export interface BattleHeroSetup {
  hero: 'RANDOM' | 'FIXED';
  fixedHeroId?: WarriorArchetypeId;
  chest: (OwnedHero & { mp: number })[];
  /** True when the student owns no hero at all (e.g. a teacher preview): the old random lineup is used. */
  emptyChest: boolean;
}

/** Below this Mastery a hero counts as new, and Random mode brings it in first. */
export const NEW_HERO_MP = 30;

/** What a chest holds, as text: the same heroes at the same stars (and the same new-or-not mark) give the same string whatever the array identity. */
export function chestSignature(cards: readonly Pick<GachaCard, 'heroId' | 'star' | 'mp'>[]): string {
  return cards.map((c) => `${c.heroId}:${c.star}${c.mp < NEW_HERO_MP ? ':new' : ''}`).sort().join('|');
}

export function resolveBattleHeroes(style: PlayStyle, cards: readonly GachaCard[]): BattleHeroSetup {
  const chest = cards.map((c) => ({ id: c.heroId as WarriorArchetypeId, star: c.star, mp: c.mp }));
  const fixed = style.hero === 'FIXED' && style.fixedHeroId
    ? chest.find((h) => h.id === style.fixedHeroId)
    : undefined;
  return {
    hero: fixed ? 'FIXED' : 'RANDOM',
    fixedHeroId: fixed?.id,
    chest,
    emptyChest: chest.length === 0,
  };
}

export function permanentStar(setup: BattleHeroSetup, id: WarriorArchetypeId): Star {
  const star = setup.chest.find((h) => h.id === id)?.star ?? 1;
  return Math.min(4, Math.max(1, star)) as Star;
}

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Everyone a Random match may draw from: the chest, or the whole roster when there is no chest. */
function randomPool(setup: BattleHeroSetup): WarriorArchetypeId[] {
  return setup.emptyChest ? WARRIOR_ROSTER.map((w) => w.id) : setup.chest.map((h) => h.id);
}

/** The new heroes among these (under {@link NEW_HERO_MP}), or all of them when none is new. */
function newFirst(setup: BattleHeroSetup, ids: readonly WarriorArchetypeId[]): readonly WarriorArchetypeId[] {
  const fresh = ids.filter((id) => setup.chest.some((h) => h.id === id && h.mp < NEW_HERO_MP));
  return fresh.length ? fresh : ids;
}

/**
 * The five heroes of a new match: all the chosen hero, or a fully random lineup (legendaries included, in any slot).
 * New heroes come first. Never drawn outside the chest; with fewer than five heroes the lineup repeats them.
 */
export function drawLineup(setup: BattleHeroSetup, rng: () => number = Math.random): MatchWarriors {
  if (setup.hero === 'FIXED' && setup.fixedHeroId && !setup.emptyChest) {
    const id = setup.fixedHeroId;
    return [id, id, id, id, id];
  }
  const mixed = shuffled(randomPool(setup), rng);
  const fresh = newFirst(setup, mixed);
  const order = [...fresh, ...mixed.filter((id) => !fresh.includes(id))];
  return Array.from({ length: 5 }, (_, i) => order[i % order.length]) as unknown as MatchWarriors;
}

/**
 * Picks the hero that takes over a slot in Random mode: anyone in the pool (legendaries too, at any streak), never the
 * one leaving. {@code used} lists every hero that has already left the stage this match, once per appearance: nobody
 * comes back before the others have had as many turns, and among those the new heroes go first. A new hero comes in at
 * every milestone and every wrong answer.
 */
export function rerollLineup(
  setup: BattleHeroSetup,
  current: MatchWarriors,
  form: HeroForm,
  leaving?: WarriorArchetypeId,
  rng: () => number = Math.random,
  used: readonly WarriorArchetypeId[] = current,
): MatchWarriors {
  if (setup.hero === 'FIXED' && !setup.emptyChest) return current;
  const all = randomPool(setup);
  const others = all.filter((id) => id !== leaving && id !== current[form]);
  const candidates = others.length ? others : all;
  const turns = (id: WarriorArchetypeId) => used.filter((u) => u === id).length;
  const fewest = Math.min(...candidates.map(turns));
  const pool = newFirst(setup, candidates.filter((id) => turns(id) === fewest));
  const pick = pool[Math.floor(rng() * pool.length)];
  const next = [...current] as WarriorArchetypeId[];
  next[form] = pick;
  return next as unknown as MatchWarriors;
}

/**
 * The form the hero is drawn with. Hero chỉ định: its in-match star (★n is Form n). Random: the streak level alone
 * (slot 0-4 is ★1, ★2, ★3, ★4, ★4 awakened), so every milestone is one level up and every wrong answer one level down.
 */
export function visualForm(
  setup: BattleHeroSetup,
  transform: HeroTransformState,
  stars: StarState,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  lineup?: MatchWarriors,
): HeroForm {
  if (setup.emptyChest) return transform.form;
  if (setup.hero === 'FIXED') return stars.star as HeroForm;
  return Math.min(4, transform.form + 1) as HeroForm;
}

/** Whether the hero on stage is awakened, the level above ★4. In Random mode that is the top streak slot. */
export function stageAwakened(setup: BattleHeroSetup, transform: HeroTransformState, stars: StarState): boolean {
  if (setup.emptyChest || setup.hero === 'FIXED') return stars.awakened;
  return transform.form === 4;
}

/**
 * The hero on stage. The lineup is indexed by the streak slot (transform.form), never by the star the hero is drawn
 * with: in Random mode a ★4 hero can stand in slot 1, and lineup[4] is some other hero (the legendary slot).
 */
export function activeWarrior(lineup: MatchWarriors, transform: HeroTransformState): WarriorArchetypeId {
  return lineup[transform.form];
}

/** Records which hero fought for each correctly answered word, for Mastery points on the server. */
export function addMasteryWord(
  into: Record<string, string[]>,
  heroId: string,
  wordId: string,
): Record<string, string[]> {
  const list = into[heroId] ?? (into[heroId] = []);
  if (!list.includes(wordId)) list.push(wordId);
  return into;
}

/**
 * Maps recorded mastery word keys (assignment client UUIDs or words) to canonical backend VocabCardEntity IDs
 * from the active session, so assignment & practice battles always credit Mastery points on the server.
 */
export function resolveMasteryWordsForSession(
  wordIdsByHero: Record<string, string[]> | undefined,
  localCards?: readonly { id?: string; word: string }[],
  sessionCards?: readonly { id: string; word: string }[],
): Record<string, string[]> | undefined {
  if (!wordIdsByHero) return undefined;
  if (!sessionCards?.length) return wordIdsByHero;
  const sessionIdSet = new Set(sessionCards.map((c) => c.id));
  const sessionIdByWord = new Map(sessionCards.map((c) => [c.word.trim().toLowerCase(), c.id]));
  const localWordById = new Map<string, string>();
  for (const c of localCards ?? []) {
    if (c.id) localWordById.set(c.id, c.word.trim().toLowerCase());
  }
  const resolved: Record<string, string[]> = {};
  for (const [heroId, ids] of Object.entries(wordIdsByHero)) {
    const list: string[] = [];
    for (const rawId of ids ?? []) {
      const canonical = sessionIdSet.has(rawId)
        ? rawId
        : sessionIdByWord.get(localWordById.get(rawId) ?? rawId.trim().toLowerCase());
      if (canonical && !list.includes(canonical)) list.push(canonical);
    }
    if (list.length > 0) resolved[heroId] = list;
  }
  return Object.keys(resolved).length > 0 ? resolved : undefined;
}
