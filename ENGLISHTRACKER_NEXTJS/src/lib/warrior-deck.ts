import {
  LEGENDARY_WARRIORS,
  WARRIOR_ROSTER,
  rerollWarriorForForm,
  rollMatchWarriors,
  type HeroForm,
  type MatchWarriors,
  type WarriorArchetypeId,
} from '@/components/exercises/vocabulary-blocks/combat-engine';

/**
 * Remembers opening and legendary warriors separately so each pool cycles before a repeat.
 */
const STORAGE_KEY = 'et-recent-warriors';
const LEGENDARY_STORAGE_KEY = 'et-recent-legendary-warriors';
const REGULAR_MEMORY = WARRIOR_ROSTER.length - LEGENDARY_WARRIORS.length - 1;
const LEGENDARY_MEMORY = LEGENDARY_WARRIORS.length - 1;

function readRecent(key: string): WarriorArchetypeId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(window.localStorage.getItem(key) || '[]');
    return Array.isArray(raw) ? raw.filter((id): id is WarriorArchetypeId => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function writeRecent(key: string, ids: readonly WarriorArchetypeId[], limit: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(ids.slice(0, limit)));
  } catch {}
}

/** Rolls a match lineup that avoids recently seen warriors and records its opening warrior. */
export function drawMatchWarriors(): MatchWarriors {
  const recent = readRecent(STORAGE_KEY);
  const recentLegendary = readRecent(LEGENDARY_STORAGE_KEY);
  const lineup = rollMatchWarriors(Math.random, recent, recentLegendary);
  writeRecent(STORAGE_KEY, [lineup[0], ...recent.filter((id) => id !== lineup[0])], REGULAR_MEMORY);
  writeRecent(LEGENDARY_STORAGE_KEY, [lineup[4], ...recentLegendary.filter((id) => id !== lineup[4])], LEGENDARY_MEMORY);
  return lineup;
}

/** Re-rolls the warrior for a form (milestone reached or streak dropped) from the persisted deck, and remembers the pick. */
export function rerollFreshWarrior(current: MatchWarriors, form: HeroForm, leaving?: WarriorArchetypeId): MatchWarriors {
  const legendary = form === 4;
  const key = legendary ? LEGENDARY_STORAGE_KEY : STORAGE_KEY;
  const recent = readRecent(key);
  const next = rerollWarriorForForm(current, form, Math.random, leaving, recent);
  if (next[form] !== current[form]) writeRecent(key, [next[form], ...recent.filter((id) => id !== next[form])], legendary ? LEGENDARY_MEMORY : REGULAR_MEMORY);
  return next;
}

/** Hero chủ lực: one random hero holds every form of the match, so the streak upgrades it instead of swapping it. */
export function drawMainHero(): MatchWarriors {
  const hero = drawMatchWarriors()[0];
  return [hero, hero, hero, hero, hero];
}

/** The student chose "Đổi hero": a fresh hero (not the current one) takes over every form, remembered in the deck. */
export function swapMainHero(current: MatchWarriors, form: HeroForm): MatchWarriors {
  const leaving = current[form];
  const recent = readRecent(STORAGE_KEY);
  const pick = rerollWarriorForForm(current, 0, Math.random, leaving, recent)[0];
  if (pick === current[0]) return current;
  writeRecent(STORAGE_KEY, [pick, ...recent.filter((id) => id !== pick)], REGULAR_MEMORY);
  return [pick, pick, pick, pick, pick];
}
