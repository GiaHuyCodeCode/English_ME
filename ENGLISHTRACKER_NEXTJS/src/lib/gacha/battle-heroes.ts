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

/**
 * The five heroes of a new match: all the chosen hero, or a fully random lineup (legendaries included, in any slot).
 * Never drawn outside the chest; with fewer than five heroes the lineup repeats them.
 */
export function drawLineup(setup: BattleHeroSetup, rng: () => number = Math.random): MatchWarriors {
  if (setup.hero === 'FIXED' && setup.fixedHeroId && !setup.emptyChest) {
    const id = setup.fixedHeroId;
    return [id, id, id, id, id];
  }
  const order = shuffled(randomPool(setup), rng);
  return Array.from({ length: 5 }, (_, i) => order[i % order.length]) as unknown as MatchWarriors;
}

/**
 * Picks the hero that takes over a slot in Random mode: anyone in the pool (legendaries too, at any streak), a hero not
 * already in the lineup first, never the one leaving. A new hero comes in at every milestone and every wrong answer.
 */
export function rerollLineup(
  setup: BattleHeroSetup,
  current: MatchWarriors,
  form: HeroForm,
  leaving?: WarriorArchetypeId,
  rng: () => number = Math.random,
): MatchWarriors {
  if (setup.hero === 'FIXED' && !setup.emptyChest) return current;
  let pool = randomPool(setup);
  const fresh = pool.filter((id) => !current.includes(id) && id !== leaving);
  const other = pool.filter((id) => id !== leaving);
  pool = fresh.length ? fresh : other.length ? other : pool;
  const pick = pool[Math.floor(rng() * pool.length)];
  const next = [...current] as WarriorArchetypeId[];
  next[form] = pick;
  return next as unknown as MatchWarriors;
}

/**
 * The form the hero is drawn with. Hero chỉ định: its in-match star (★n is Form n). Random: the streak level
 * (slot 0-4 is ★1, ★2, ★3, ★4, ★4), or the hero's permanent star when that is higher.
 */
export function visualForm(
  setup: BattleHeroSetup,
  transform: HeroTransformState,
  stars: StarState,
  lineup: MatchWarriors,
): HeroForm {
  if (setup.emptyChest) return transform.form;
  if (setup.hero === 'FIXED') return stars.star as HeroForm;
  const level = Math.min(4, transform.form + 1);
  return Math.max(level, permanentStar(setup, lineup[transform.form])) as HeroForm;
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
