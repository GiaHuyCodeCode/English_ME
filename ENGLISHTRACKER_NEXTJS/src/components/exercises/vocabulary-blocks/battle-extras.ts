/**
 * Extra battle systems: typing rhythm, the boss's memory of the
 * player (missed words, encounters, wins) and the boss card collection. Pure functions plus a
 * small localStorage wrapper (this device only), like the loot box: nothing here touches the network.
 */
import { DEFAULT_BOSS_ORDER, type BossArchetypeId } from './boss-stages';

// ---------------------------------------------------------------------------------------------------------------
// Typing rhythm
// ---------------------------------------------------------------------------------------------------------------

/**
 * Keystroke timestamps of one word -> 'perfect' when the player typed it in one steady flow (fast, even gaps,
 * no long pause). Short words (fewer than 4 keys) never count.
 */
export function typingRhythm(times: readonly number[]): 'perfect' | null {
  if (times.length < 4) return null;
  const gaps: number[] = [];
  for (let i = 1; i < times.length; i++) gaps.push(times[i] - times[i - 1]);
  if (gaps.some((gap) => gap > 1600 || gap < 0)) return null;
  const mean = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
  if (mean > 340) return null;
  const variance = gaps.reduce((sum, gap) => sum + (gap - mean) ** 2, 0) / gaps.length;
  const cv = Math.sqrt(variance) / Math.max(1, mean);
  return cv <= 0.6 ? 'perfect' : null;
}

/** A combo typed in rhythm flows faster on screen. */
export const RHYTHM_SPEEDUP = 0.82;

// ---------------------------------------------------------------------------------------------------------------
// The boss remembers the player
// ---------------------------------------------------------------------------------------------------------------

export interface BattleMemory {
  /** Words the player got wrong, across sessions. */
  misses: Record<string, number>;
  /** How many times each boss has been faced / beaten. */
  encounters: Partial<Record<BossArchetypeId, number>>;
  wins: Partial<Record<BossArchetypeId, number>>;
  /** Boss cards collected (an S-grade battle earns the card of every boss in it, an A the last boss's). */
  cards: BossArchetypeId[];
  /** Battles in a row each word was typed right first time (reset by a miss): decides which words start audio-only. */
  clean: Record<string, number>;
  /** Winning battles (grade B or better) since the last new card: the pity timer's count. */
  pity: number;
}

const MEMORY_KEY = 'et_battle_memory_v1';
const MAX_MISSES = 300;

export function emptyMemory(): BattleMemory {
  return { misses: {}, clean: {}, encounters: {}, wins: {}, cards: [], pity: 0 };
}

const isBoss = (id: unknown): id is BossArchetypeId => typeof id === 'string' && (DEFAULT_BOSS_ORDER as readonly string[]).includes(id);

function countsOf<K extends string>(raw: unknown, keep: (key: string) => boolean): Partial<Record<K, number>> {
  const out: Partial<Record<K, number>> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (keep(key) && typeof value === 'number' && Number.isFinite(value) && value > 0) out[key as K] = Math.floor(value);
  }
  return out;
}

export function loadMemory(): BattleMemory {
  if (typeof window === 'undefined') return emptyMemory();
  try {
    const raw = JSON.parse(window.localStorage.getItem(MEMORY_KEY) ?? 'null') as Partial<BattleMemory> | null;
    if (!raw || typeof raw !== 'object') return emptyMemory();
    return {
      misses: countsOf<string>(raw.misses, () => true) as Record<string, number>,
      clean: countsOf<string>(raw.clean, () => true) as Record<string, number>,
      encounters: countsOf<BossArchetypeId>(raw.encounters, isBoss),
      wins: countsOf<BossArchetypeId>(raw.wins, isBoss),
      cards: Array.isArray(raw.cards) ? Array.from(new Set(raw.cards.filter(isBoss))) : [],
      pity: typeof raw.pity === 'number' && Number.isFinite(raw.pity) && raw.pity > 0 ? Math.min(PITY_BATTLES, Math.floor(raw.pity)) : 0,
    };
  } catch {
    return emptyMemory();
  }
}

export function saveMemory(memory: BattleMemory): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MEMORY_KEY, JSON.stringify(memory));
  } catch {
    // Storage blocked or full: the boss simply forgets.
  }
}

export function recordMiss(memory: BattleMemory, word: string): BattleMemory {
  const key = word.trim().toLowerCase();
  if (!key) return memory;
  const misses = { ...memory.misses, [key]: (memory.misses[key] ?? 0) + 1 };
  const clean = { ...memory.clean };
  delete clean[key];
  const keys = Object.keys(misses);
  if (keys.length > MAX_MISSES) {
    // Forget the least-missed words first.
    keys.sort((a, b) => misses[a] - misses[b]).slice(0, keys.length - MAX_MISSES).forEach((k) => delete misses[k]);
  }
  return { ...memory, misses, clean };
}

/** The word was typed right first time: one more clean battle for it (capped, oldest forgotten past MAX_MISSES). */
export function recordClean(memory: BattleMemory, word: string): BattleMemory {
  const key = word.trim().toLowerCase();
  if (!key) return memory;
  const clean = { ...memory.clean, [key]: Math.min(9, (memory.clean[key] ?? 0) + 1) };
  const keys = Object.keys(clean);
  if (keys.length > MAX_MISSES) keys.slice(0, keys.length - MAX_MISSES).forEach((k) => delete clean[k]);
  return { ...memory, clean };
}

export function recordEncounter(memory: BattleMemory, boss: BossArchetypeId): BattleMemory {
  return { ...memory, encounters: { ...memory.encounters, [boss]: (memory.encounters[boss] ?? 0) + 1 } };
}

export function recordWin(memory: BattleMemory, boss: BossArchetypeId): BattleMemory {
  return { ...memory, wins: { ...memory.wins, [boss]: (memory.wins[boss] ?? 0) + 1 } };
}

export type GreetingKind = 'greetWeakness' | 'greetRival' | 'greetReturn';

/**
 * How the boss greets the player when it steps in (before this encounter is recorded): it names a word of the
 * stage the player has missed at least twice before, else it remembers being beaten, else it recognises a
 * returning challenger (third meeting on). Null for a first meeting.
 */
export function pickGreeting(memory: BattleMemory, boss: BossArchetypeId, stageWords: readonly string[]): { kind: GreetingKind; word?: string } | null {
  let worst = '';
  for (const word of stageWords) {
    const key = word.trim().toLowerCase();
    if ((memory.misses[key] ?? 0) >= 2 && (memory.misses[key] ?? 0) > (memory.misses[worst] ?? 0)) worst = key;
  }
  if (worst) return { kind: 'greetWeakness', word: worst };
  if ((memory.wins[boss] ?? 0) >= 2) return { kind: 'greetRival' };
  if ((memory.encounters[boss] ?? 0) >= 2) return { kind: 'greetReturn' };
  return null;
}

// ---------------------------------------------------------------------------------------------------------------
// Boss cards and the hidden boss
// ---------------------------------------------------------------------------------------------------------------

export function cardsEarned(grade: 'S' | 'A' | 'B' | 'C', bosses: readonly BossArchetypeId[]): BossArchetypeId[] {
  if (grade === 'S') return Array.from(new Set(bosses));
  if (grade === 'A' && bosses.length > 0) return [bosses[bosses.length - 1]];
  return [];
}

export function addCards(memory: BattleMemory, cards: readonly BossArchetypeId[]): { memory: BattleMemory; added: BossArchetypeId[] } {
  const added = cards.filter((id) => !memory.cards.includes(id));
  return { memory: added.length ? { ...memory, cards: [...memory.cards, ...added] } : memory, added: Array.from(new Set(added)) };
}

/** Pity timer: this many B-or-better battles in a row without a new card guarantee one. */
export const PITY_BATTLES = 4;

/**
 * The cards a finished battle awards, with the pity timer: a battle of grade B or better that earns nothing new
 * counts toward the timer; at PITY_BATTLES the last boss of the battle that is still missing is granted (a card the
 * player has not met cannot be granted, so with none missing the timer just waits). A C leaves the timer alone, so
 * the guarantee rewards winning with some skill, not just showing up. Any new card resets it.
 */
export function awardBattleCards(
  memory: BattleMemory,
  grade: 'S' | 'A' | 'B' | 'C',
  bosses: readonly BossArchetypeId[],
): { memory: BattleMemory; added: BossArchetypeId[]; byPity: boolean } {
  const earned = addCards(memory, cardsEarned(grade, bosses));
  if (earned.added.length > 0) return { memory: { ...earned.memory, pity: 0 }, added: earned.added, byPity: false };
  if (grade === 'C') return { memory, added: [], byPity: false };
  const pity = Math.min(PITY_BATTLES, memory.pity + 1);
  if (pity >= PITY_BATTLES) {
    const missing = [...bosses].reverse().find((id) => !memory.cards.includes(id));
    if (missing) return { memory: { ...memory, cards: [...memory.cards, missing], pity: 0 }, added: [missing], byPity: true };
  }
  return { memory: { ...memory, pity }, added: [], byPity: false };
}

/** All eight cards collected: the last boss of each battle returns as its shadow form. */
export function hiddenBossUnlocked(memory: BattleMemory): boolean {
  return DEFAULT_BOSS_ORDER.every((id) => memory.cards.includes(id));
}

export const HIDDEN_BOSS_PREFIX = 'Ảo Ảnh Hắc Ám · ';
