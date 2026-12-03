import {
  rollMatchWarriors,
  type MatchWarriors,
  type WarriorArchetypeId,
} from '@/components/exercises/vocabulary-blocks/combat-engine';

/**
 * Remembers on this device which warriors opened recent matches, so the next match starts with one the
 * player has not seen lately: the whole roster cycles before anyone comes back.
 */
const STORAGE_KEY = 'et-recent-warriors';
// 28 regular warriors: holding back the last 18 keeps 10+ fresh choices for every match.
const MEMORY = 18;

function readRecent(): WarriorArchetypeId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((id): id is WarriorArchetypeId => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function writeRecent(ids: readonly WarriorArchetypeId[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(0, MEMORY)));
  } catch {}
}

/** Rolls a match lineup that avoids recently seen warriors and records its opening warrior. */
export function drawMatchWarriors(): MatchWarriors {
  const recent = readRecent();
  const lineup = rollMatchWarriors(Math.random, recent);
  writeRecent([lineup[0], ...recent.filter((id) => id !== lineup[0])]);
  return lineup;
}
