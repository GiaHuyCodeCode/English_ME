// How a word's cues (audio, Vietnamese meaning, phonetics) are handed to the player, and the recognition choice
// of a parry. Pure functions plus a small localStorage-backed setting: nothing here touches the network or the
// score. A cue rule changes only what is shown and the end-of-battle grade, never `attempts` or the lesson score.
import { useSyncExternalStore } from 'react';

/**
 * classic  - the meaning is always shown next to the audio (the original behaviour).
 * blind    - every word starts audio-only; the meaning is one tap away and revealing it ends the "blind" bonus.
 * adaptive - a word starts audio-only once the player typed it right first time CLEAN_TO_BLIND times in a row
 *            across battles; new and recently missed words keep their meaning.
 */
export type CueMode = 'classic' | 'blind' | 'adaptive';

export interface CueSettings {
  mode: CueMode;
  /** Bosses change how the player hears and reads (see boss-senses.ts). */
  senseRules: boolean;
}

export const DEFAULT_CUE_SETTINGS: Readonly<CueSettings> = { mode: 'adaptive', senseRules: true };

export const CUE_MODE_LABEL: Record<CueMode, string> = {
  classic: 'Cổ điển: luôn thấy nghĩa',
  blind: 'Nghe mù: ẩn nghĩa mọi từ',
  adaptive: 'Thích nghi: từ đã thuộc thì ẩn nghĩa',
};

/** First-try-correct battles in a row before an adaptive word starts blind. */
export const CLEAN_TO_BLIND = 2;

export interface CueMemory {
  misses: Record<string, number>;
  clean: Record<string, number>;
}

/** Whether a word starts audio-only. Needs the audio to play before typing, otherwise the player would have no cue. */
export function startsBlind(mode: CueMode, memory: CueMemory, word: string, canListen: boolean): boolean {
  if (!canListen || mode === 'classic') return false;
  if (mode === 'blind') return true;
  const key = word.trim().toLowerCase();
  return (memory.clean[key] ?? 0) >= CLEAN_TO_BLIND;
}

export function normalizeCueSettings(raw: unknown): CueSettings {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const mode: CueMode = src.mode === 'classic' || src.mode === 'blind' || src.mode === 'adaptive' ? src.mode : DEFAULT_CUE_SETTINGS.mode;
  const senseRules = typeof src.senseRules === 'boolean' ? src.senseRules : DEFAULT_CUE_SETTINGS.senseRules;
  return { mode, senseRules };
}

// ---------------------------------------------------------------------------------------------------------------
// Parry as a recognition choice
// ---------------------------------------------------------------------------------------------------------------

/** Time to pick the right meaning when the boss charges a blow, ms. */
export const PARRY_CHOICE_MS = 5000;

export interface MeaningChoice {
  options: string[];
  correct: number;
}

const norm = (text: string) => text.trim().toLowerCase();

/**
 * Three meanings (the right one among two others from the same lesson) for the parry's recognition choice, or null
 * when the lesson has too few distinct meanings to make a fair choice. `rand` is injectable for tests.
 */
export function buildMeaningChoice(
  card: { word: string; meaning: string },
  pool: readonly { word: string; meaning: string }[],
  rand: () => number = Math.random,
): MeaningChoice | null {
  const right = card.meaning?.trim();
  if (!right) return null;
  const seen = new Set([norm(right)]);
  const distractors: string[] = [];
  for (const other of pool) {
    const meaning = other.meaning?.trim();
    if (!meaning || norm(other.word) === norm(card.word) || seen.has(norm(meaning))) continue;
    seen.add(norm(meaning));
    distractors.push(meaning);
  }
  if (distractors.length < 2) return null;
  for (let i = distractors.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [distractors[i], distractors[j]] = [distractors[j], distractors[i]];
  }
  const options = distractors.slice(0, 2);
  const correct = Math.min(2, Math.floor(rand() * 3));
  options.splice(correct, 0, right);
  return { options, correct };
}

// ---------------------------------------------------------------------------------------------------------------
// Settings store (this device only)
// ---------------------------------------------------------------------------------------------------------------

const KEY = 'et_cue_settings_v1';
let current: CueSettings = { ...DEFAULT_CUE_SETTINGS };
let loaded = false;
const listeners = new Set<() => void>();

function load(): CueSettings {
  if (!loaded && typeof window !== 'undefined') {
    loaded = true;
    try {
      current = normalizeCueSettings(JSON.parse(window.localStorage.getItem(KEY) ?? 'null'));
    } catch {
      current = { ...DEFAULT_CUE_SETTINGS };
    }
  }
  return current;
}

export function setCueSettings(patch: Partial<CueSettings>): CueSettings {
  current = normalizeCueSettings({ ...load(), ...patch });
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage blocked: the choice lasts for this visit only.
  }
  listeners.forEach((l) => l());
  return current;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const SERVER_SETTINGS = { ...DEFAULT_CUE_SETTINGS };

export function useCueSettings(): CueSettings {
  return useSyncExternalStore(subscribe, load, () => SERVER_SETTINGS);
}
