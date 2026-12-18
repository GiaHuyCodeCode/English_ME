import {
  LEGENDARY_WARRIORS,
  rerollWarriorForForm,
  rollMatchWarriors,
  type HeroForm,
  type HeroTransformState,
  type MatchWarriors,
  type WarriorArchetypeId,
} from '../../components/exercises/vocabulary-blocks/combat-engine';
import type { GachaCard } from './api';
import { chestLineup, type OwnedHero } from './chest-lineup';
import type { PlayStyle } from './play-style';
import type { Star, StarState } from '../hero-progress';

/** Which heroes a battle may use, resolved from the student's chest and remembered play style. */
export interface BattleHeroSetup {
  hero: 'RANDOM' | 'FIXED';
  fixedHeroId?: WarriorArchetypeId;
  chest: OwnedHero[];
  /** True when the student owns no hero at all (e.g. a teacher preview): the old random lineup is used. */
  emptyChest: boolean;
}

/** What a chest holds, as text: the same heroes at the same stars give the same string whatever the array identity. */
export function chestSignature(cards: readonly Pick<GachaCard, 'heroId' | 'star'>[]): string {
  return cards.map((c) => `${c.heroId}:${c.star}`).sort().join('|');
}

export function resolveBattleHeroes(style: PlayStyle, cards: readonly GachaCard[]): BattleHeroSetup {
  const chest = cards.map((c) => ({ id: c.heroId as WarriorArchetypeId, star: c.star }));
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

/** The five heroes of a new match: all the chosen hero, or a lineup from the chest. Never drawn outside the chest. */
export function drawLineup(setup: BattleHeroSetup, rng: () => number = Math.random): MatchWarriors {
  if (setup.emptyChest) return rollMatchWarriors(rng);
  if (setup.hero === 'FIXED' && setup.fixedHeroId) {
    const id = setup.fixedHeroId;
    return [id, id, id, id, id];
  }
  return chestLineup(setup.chest, rng);
}

/** Picks the hero that takes over a slot in Random mode: a chest hero not already on stage, legendary last. */
export function rerollLineup(
  setup: BattleHeroSetup,
  current: MatchWarriors,
  form: HeroForm,
  leaving?: WarriorArchetypeId,
  rng: () => number = Math.random,
): MatchWarriors {
  if (setup.hero === 'FIXED' && !setup.emptyChest) return current;
  // No chest (a preview, or a student with no hero yet): the whole roster is in play, and a new warrior still comes
  // in every time, instead of the lineup keeping the order it was drawn in at the start of the match.
  if (setup.emptyChest) return rerollWarriorForForm(current, form, rng, leaving);
  const ids = setup.chest.map((h) => h.id);
  const legends = ids.filter((id) => LEGENDARY_WARRIORS.includes(id));
  const regulars = ids.filter((id) => !LEGENDARY_WARRIORS.includes(id));
  // Legendaries are the last step (streak 20); earlier steps draw from the other heroes whenever there are any.
  let pool = form === 4 && legends.length ? legends : regulars.length ? regulars : ids;
  const fresh = pool.filter((id) => !current.includes(id) && id !== leaving);
  const other = pool.filter((id) => id !== leaving);
  pool = fresh.length ? fresh : other.length ? other : pool;
  const pick = pool[Math.floor(rng() * pool.length)];
  const next = [...current] as WarriorArchetypeId[];
  next[form] = pick;
  return next as unknown as MatchWarriors;
}

/**
 * The form the hero is drawn with. Hero chỉ định: its in-match star (★n is Form n). Random: the hero's permanent star.
 */
export function visualForm(
  setup: BattleHeroSetup,
  transform: HeroTransformState,
  stars: StarState,
  lineup: MatchWarriors,
): HeroForm {
  if (setup.emptyChest) return transform.form;
  if (setup.hero === 'FIXED') return stars.star as HeroForm;
  return permanentStar(setup, lineup[transform.form]) as HeroForm;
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
