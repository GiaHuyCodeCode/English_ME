import {
  LEGENDARY_WARRIORS,
  WARRIOR_ROSTER,
  rollMatchWarriors,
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
