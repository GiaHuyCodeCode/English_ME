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
  { kind: 'EXAMPLE_BLANK', label: 'Ví dụ có chỗ trống' },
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
