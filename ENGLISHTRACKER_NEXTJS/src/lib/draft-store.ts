import {
  safeLocalStorageGet,
  safeLocalStorageRemove,
  safeLocalStorageSet,
} from './local-store';

const DRAFT_KEY_PREFIX = 'et_draft:';

function buildDraftKey(assignmentId: string, studentName: string): string | null {
  const id = String(assignmentId || '').trim();
  const student = String(studentName || '').trim().toLowerCase();
  if (!id || !student) return null;
  return `${DRAFT_KEY_PREFIX}${id}:${student}`;
}

export function hasAssignmentDraft(assignmentId: string, studentName: string): boolean {
  const key = buildDraftKey(assignmentId, studentName);
  if (!key) return false;
  return safeLocalStorageGet<string>(key) !== null;
}

export function markAssignmentDraft(assignmentId: string, studentName: string): boolean {
  const key = buildDraftKey(assignmentId, studentName);
  if (!key) return false;
  return safeLocalStorageSet(key, new Date().toISOString());
}

export function clearAssignmentDraft(assignmentId: string, studentName: string): boolean {
  const key = buildDraftKey(assignmentId, studentName);
  if (!key) return false;
  return safeLocalStorageRemove(key);
}

const TEXT_KEY_PREFIX = 'et_writing:';

const textKey = (assignmentId: string, studentName: string) => buildDraftKey(assignmentId, studentName)?.replace(DRAFT_KEY_PREFIX, TEXT_KEY_PREFIX) ?? null;

/** The writing itself, so that a reload does not lose an essay. Kept apart from the "started" marks above. */
export function saveDraftText(assignmentId: string, studentName: string, value: unknown): boolean {
  const key = textKey(assignmentId, studentName);
  return key ? safeLocalStorageSet(key, JSON.stringify(value)) : false;
}

export function readDraftText<T>(assignmentId: string, studentName: string): T | null {
  const key = textKey(assignmentId, studentName);
  try {
    return key ? (JSON.parse(safeLocalStorageGet<string>(key) ?? 'null') as T | null) : null;
  } catch {
    return null;
  }
}

export function clearDraftText(assignmentId: string, studentName: string): boolean {
  const key = textKey(assignmentId, studentName);
  return key ? safeLocalStorageRemove(key) : false;
}

/** Answers of an unfinished lesson. `content` is what the lesson asked: a draft of another version is dropped. */
export function saveAnswerDraft(assignmentId: string, studentName: string, content: unknown, data: unknown): boolean {
  return saveDraftText(assignmentId, studentName, { content: JSON.stringify(content), data });
}

export function readAnswerDraft<T>(assignmentId: string, studentName: string, content: unknown): T | null {
  const saved = readDraftText<{ content?: string; data?: T }>(assignmentId, studentName);
  if (!saved) return null;
  if (saved.content === JSON.stringify(content) && saved.data) return saved.data;
  clearDraftText(assignmentId, studentName);
  return null;
}

export function listDraftAssignmentIds(studentName: string): string[] {
  if (typeof window === 'undefined') return [];
  const student = String(studentName || '').trim().toLowerCase();
  if (!student) return [];
  const suffix = `:${student}`;
  const ids: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(DRAFT_KEY_PREFIX) && key.endsWith(suffix)) {
        const id = key.slice(DRAFT_KEY_PREFIX.length, key.length - suffix.length);
        if (id) ids.push(id);
      }
    }
  } catch {
    return [];
  }
  return ids;
}
