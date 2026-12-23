const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_LENGTH = 4;

export function normalizeRoomCode(input: string): string {
  return input.replace(/\s+/g, '').toUpperCase().slice(0, ROOM_CODE_LENGTH);
}

export function isValidRoomCode(code: string): boolean {
  return code.length === ROOM_CODE_LENGTH && code.split("").every((c) => ALPHABET.includes(c));
}

export function canCreateRoom(sel: { all: boolean; assignmentIds: string[]; hints?: string[] }): boolean {
  if (sel.hints && sel.hints.length === 0) return false;
  return sel.all || sel.assignmentIds.length > 0;
}

export const HINT_OPTIONS = [
  { kind: 'EXAMPLE_BLANK', label: 'Câu ví dụ (điền từ)' },
  { kind: 'SYNONYMS', label: 'Từ đồng nghĩa' },
  { kind: 'MEANING', label: 'Nghĩa tiếng Việt' },
  { kind: 'PHONETIC', label: 'Phiên âm' },
  { kind: 'AUDIO', label: 'Âm thanh phát âm' },
] as const;

export const DEFAULT_HINTS: string[] = HINT_OPTIONS.map((o) => o.kind);

/** Adds or removes a hint kind; the result always follows the menu order. */
export function toggleHint(current: string[], kind: string): string[] {
  const next = current.includes(kind) ? current.filter((k) => k !== kind) : [...current, kind];
  return DEFAULT_HINTS.filter((k) => next.includes(k));
}

/** The song choice that lets the app pick one when the room is created. */
export const RANDOM_SONG = 'random';

interface SongChoice { id: string; url: string }

/**
 * The track a room will use: the chosen one, or for "random" one of the tracks that have audio (the silent demo only
 * when nothing else exists). An id that no longer exists counts as random.
 */
export function pickSong<T extends SongChoice>(tracks: T[], songId: string, rand: () => number = Math.random): T | undefined {
  const chosen = tracks.find((t) => t.id === songId);
  if (chosen) return chosen;
  return draw(randomSongPool(tracks), rand);
}

/** The tracks a random song is drawn from. */
export function randomSongPool<T extends SongChoice>(tracks: T[]): T[] {
  const playable = tracks.filter((t) => t.url);
  return playable.length > 0 ? playable : tracks;
}

function draw<T>(pool: T[], rand: () => number): T | undefined {
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}

/** The hero choice that gives the player another of their heroes for every game. */
export const RANDOM_HERO = 'random';

/** One of the owned heroes, and not the one just played when there is another. */
export function pickRandomHero(owned: string[], current: string | null = null, rand: () => number = Math.random): string | null {
  const others = owned.filter((id) => id !== current);
  return draw(others.length > 0 ? others : owned, rand) ?? null;
}

export type RoomPace = 'FAST' | 'NORMAL' | 'SLOW';
export const PACE_OPTIONS: readonly (readonly [RoomPace, string])[] = [['FAST', 'Fast'], ['NORMAL', 'Normal'], ['SLOW', 'Slow']];

/** About how long one word lasts, for the hint under the pace choice. Audition rounds up to whole bars of the song. */
export function paceSeconds(mode: 'DUEL' | 'AUDITION' | 'RACING', pace: RoomPace): number {
  const table = mode === 'DUEL' ? { FAST: 15, NORMAL: 30, SLOW: 45 } : { FAST: 6, NORMAL: 9, SLOW: 14 };
  return table[pace];
}

/** The host may type their own seconds per word; the server accepts the same range. */
export const WORD_SECONDS_MIN = 5;
export const WORD_SECONDS_MAX = 90;

/** Keeps a typed or stepped value inside the range; anything that is not a number falls back to `fallback`. */
export function clampSeconds(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(WORD_SECONDS_MAX, Math.max(WORD_SECONDS_MIN, Math.round(value)));
}

/** The theme choice that lets the server pick the stage when the room is created. */
export const RANDOM_THEME = 'random';

/** Fewest words an Audition or Race can be set to. */
export const QUESTION_COUNT_MIN = 5;

/** Keeps a typed number of questions between the minimum and the words available; anything else becomes the maximum. */
export function clampQuestionCount(value: number, total: number): number {
  const max = Math.max(QUESTION_COUNT_MIN, total);
  if (!Number.isFinite(value)) return max;
  return Math.min(max, Math.max(QUESTION_COUNT_MIN, Math.round(value)));
}
