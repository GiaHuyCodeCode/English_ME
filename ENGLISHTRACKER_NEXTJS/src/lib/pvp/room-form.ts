const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_LENGTH = 4;

export function normalizeRoomCode(input: string): string {
  return input.replace(/\s+/g, '').toUpperCase().slice(0, ROOM_CODE_LENGTH);
}

export function isValidRoomCode(code: string): boolean {
  return code.length === ROOM_CODE_LENGTH && code.split("").every((c) => ALPHABET.includes(c));
}

export function canCreateRoom(sel: { all: boolean; assignmentIds: string[] }): boolean {
  return sel.all || sel.assignmentIds.length > 0;
}
