import type { AssignmentType } from './types';

export const OFFLINE_BANNER_TEXT = 'Đang offline, kết quả sẽ không được lưu';
export const NEEDS_NETWORK_LABEL = 'Cần mạng';

const NETWORK_ONLY_TYPES: ReadonlySet<AssignmentType> = new Set<AssignmentType>(['grammar', 'shadowing']);

export function requiresNetwork(type: AssignmentType): boolean {
  return NETWORK_ONLY_TYPES.has(type);
}

export function getPracticeAvailability(type: AssignmentType, online: boolean): 'ready' | 'needs-network' {
  return !online && requiresNetwork(type) ? 'needs-network' : 'ready';
}

/** True for a failed/aborted fetch; an HTTP error response (BffRequestError) is not a network failure. */
export function isNetworkFailure(err: unknown): boolean {
  // By name, not instanceof: errors may come from another realm (iframes, test sandboxes).
  const name = (err as { name?: string } | null)?.name;
  return name === 'TypeError' || name === 'TimeoutError' || name === 'AbortError';
}

export function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

/**
 * The backend cannot answer for now: cold-starting (502/503/504) or the host is limiting requests (429).
 * Treat like no network so the signed-in student and cached practice keep working.
 */
export function isServerWaking(err: unknown): boolean {
  const status = (err as { status?: unknown } | null)?.status;
  return status === 429 || status === 502 || status === 503 || status === 504;
}

/** Local-only student used to practice with no network and no signed-in student. Never valid on the server. */
export const OFFLINE_GUEST_USERNAME = 'offline-guest';

export function isOfflineGuest(user: { username?: string } | null | undefined): boolean {
  return user?.username === OFFLINE_GUEST_USERNAME;
}
