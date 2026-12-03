/**
 * Extra battle systems: typing rhythm, perfect dodge, the hero's Overdrive meter, the boss's memory of the
 * player (missed words, encounters, wins), the boss card collection and the time of day. Pure functions plus a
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
// Perfect dodge
// ---------------------------------------------------------------------------------------------------------------

/** While the boss charges, typing the word's first letter this soon after the charge starts dodges the blow. */
export const DODGE_MS = 2500;

export function isDodgeInput(word: string, typed: string, sinceChargeMs: number): boolean {
  if (sinceChargeMs < 0 || sinceChargeMs > DODGE_MS) return false;
  const first = word.trim().charAt(0).toLowerCase();
  return typed.length === 1 && first !== '' && typed.toLowerCase() === first;
}

// ---------------------------------------------------------------------------------------------------------------
// Overdrive
// ---------------------------------------------------------------------------------------------------------------

/** Five first-try answers in a row fill the Overdrive meter; the player chooses when to unleash it. */
export const OVERDRIVE_MAX = 5;

export function overdriveAfter(meter: number, firstTryCorrect: boolean): number {
  if (meter >= OVERDRIVE_MAX) return OVERDRIVE_MAX; // a full meter waits for the player to unleash it
  return firstTryCorrect ? meter + 1 : 0;
}

/** The letter a combo's finisher slams into the boss: the last letter of the word. */
export function finisherGlyph(word: string): string {
  const letters = word.trim().replace(/[^a-zA-Z]/g, '');
  return letters ? letters.charAt(letters.length - 1).toUpperCase() : '';
}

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
}

const MEMORY_KEY = 'et_battle_memory_v1';
const MAX_MISSES = 300;

export function emptyMemory(): BattleMemory {
  return { misses: {}, encounters: {}, wins: {}, cards: [] };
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
      encounters: countsOf<BossArchetypeId>(raw.encounters, isBoss),
      wins: countsOf<BossArchetypeId>(raw.wins, isBoss),
      cards: Array.isArray(raw.cards) ? Array.from(new Set(raw.cards.filter(isBoss))) : [],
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
  const keys = Object.keys(misses);
  if (keys.length > MAX_MISSES) {
    // Forget the least-missed words first.
    keys.sort((a, b) => misses[a] - misses[b]).slice(0, keys.length - MAX_MISSES).forEach((k) => delete misses[k]);
  }
  return { ...memory, misses };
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

/** All eight cards collected: the last boss of each battle returns as its shadow form. */
export function hiddenBossUnlocked(memory: BattleMemory): boolean {
  return DEFAULT_BOSS_ORDER.every((id) => memory.cards.includes(id));
}

export const HIDDEN_BOSS_PREFIX = 'Ảo Ảnh Hắc Ám · ';

// ---------------------------------------------------------------------------------------------------------------
// Time of day
// ---------------------------------------------------------------------------------------------------------------

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';

export function timeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 19) return 'dusk';
  return 'night';
}
