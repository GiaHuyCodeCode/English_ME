import { bffFetch } from '../api-client';
import { updateBootstrapCacheSnapshot } from '../bootstrap-cache';
import type { OnboardingPatch, StudentOnboardingState, UserSession } from '../types';

const STORAGE_PREFIX = 'et-onboarding:v1:';
const SESSION_KEY = 'et_session';
const GUIDE_ID_REGEX = /^[a-z0-9_:-]{1,64}$/;
const MAX_DISMISSED_GUIDES = 32;

export const DEFAULT_ONBOARDING_STATE: StudentOnboardingState = {
  onboardingVersion: 1,
  lobbyTourCompleted: false,
  lobbyTourDismissed: false,
  sandboxCompleted: false,
  sandboxDismissed: false,
  dismissedGuides: [],
  updatedAt: null,
};

let activeStudentId: string | null = null;
let state: StudentOnboardingState = DEFAULT_ONBOARDING_STATE;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function storageKey(studentId: string): string {
  return `${STORAGE_PREFIX}${studentId}`;
}

function readLocal(studentId: string): StudentOnboardingState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = globalThis.localStorage?.getItem(storageKey(studentId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StudentOnboardingState>;
    return normalizeState(parsed);
  } catch {
    return null;
  }
}

function writeLocal(studentId: string, next: StudentOnboardingState): void {
  if (typeof window === 'undefined') return;
  try {
    globalThis.localStorage?.setItem(storageKey(studentId), JSON.stringify(next));
  } catch {}
}

function readCachedUser(): { username?: string; role?: string; studentId?: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = globalThis.localStorage?.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserSession;
  } catch {
    return null;
  }
}

function normalizeGuides(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  for (const entry of raw) {
    if (typeof entry !== 'string') continue;
    const trimmed = entry.trim();
    if (!GUIDE_ID_REGEX.test(trimmed)) continue;
    seen.add(trimmed);
    if (seen.size >= MAX_DISMISSED_GUIDES) break;
  }
  return Array.from(seen);
}

function normalizeState(raw: Partial<StudentOnboardingState> | null | undefined): StudentOnboardingState {
  if (!raw) return DEFAULT_ONBOARDING_STATE;
  const version = typeof raw.onboardingVersion === 'number' && raw.onboardingVersion >= 1 && raw.onboardingVersion <= 100
    ? Math.trunc(raw.onboardingVersion)
    : 1;
  return {
    onboardingVersion: version,
    lobbyTourCompleted: Boolean(raw.lobbyTourCompleted),
    lobbyTourDismissed: Boolean(raw.lobbyTourDismissed),
    sandboxCompleted: Boolean(raw.sandboxCompleted),
    sandboxDismissed: Boolean(raw.sandboxDismissed),
    dismissedGuides: normalizeGuides(raw.dismissedGuides),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
  };
}

function mergePatch(prev: StudentOnboardingState, patch: OnboardingPatch): StudentOnboardingState {
  const resetAll = patch.resetAll === true;
  const version = typeof patch.onboardingVersion === 'number'
    ? Math.max(1, Math.min(100, Math.trunc(patch.onboardingVersion)))
    : prev.onboardingVersion;

  const guides = resetAll ? [] : [...prev.dismissedGuides];
  if (!resetAll && typeof patch.dismissGuide === 'string') {
    const trimmed = patch.dismissGuide.trim();
    if (GUIDE_ID_REGEX.test(trimmed) && !guides.includes(trimmed)) {
      if (guides.length >= MAX_DISMISSED_GUIDES) {
        guides.shift();
      }
      guides.push(trimmed);
    }
  }

  return {
    onboardingVersion: version,
    lobbyTourCompleted: resetAll ? false : (patch.lobbyTourCompleted ?? prev.lobbyTourCompleted),
    lobbyTourDismissed: resetAll ? false : (patch.lobbyTourDismissed ?? prev.lobbyTourDismissed),
    sandboxCompleted: resetAll ? false : (patch.sandboxCompleted ?? prev.sandboxCompleted),
    sandboxDismissed: resetAll ? false : (patch.sandboxDismissed ?? prev.sandboxDismissed),
    dismissedGuides: guides,
    updatedAt: new Date().toISOString(),
  };
}

export function subscribeOnboarding(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getOnboardingState(): StudentOnboardingState {
  return state;
}

export function getActiveOnboardingStudentId(): string | null {
  return activeStudentId;
}

export function hydrateOnboardingFromLocal(studentId: string | null | undefined): StudentOnboardingState {
  if (!studentId) {
    resetLocalOnboarding();
    return state;
  }
  activeStudentId = studentId;
  state = readLocal(studentId) ?? DEFAULT_ONBOARDING_STATE;
  emit();
  return state;
}

export function applyBootstrapOnboarding(
  studentId: string | null | undefined,
  onboarding: Partial<StudentOnboardingState> | null | undefined,
): void {
  if (!studentId) {
    resetLocalOnboarding();
    return;
  }
  activeStudentId = studentId;
  if (onboarding) {
    state = normalizeState(onboarding);
    writeLocal(studentId, state);
  } else {
    state = readLocal(studentId) ?? DEFAULT_ONBOARDING_STATE;
  }
  emit();
}

export function isGuideDismissed(guideId: string): boolean {
  return state.dismissedGuides.includes(guideId);
}

export async function updateOnboarding(
  patch: OnboardingPatch,
  options?: { studentId?: string | null; cacheUser?: { username?: string; role?: string } | null },
): Promise<StudentOnboardingState> {
  const sid = options?.studentId ?? activeStudentId ?? readCachedUser()?.studentId ?? null;
  if (sid) activeStudentId = sid;

  const optimistic = mergePatch(state, patch);
  state = optimistic;
  if (sid) writeLocal(sid, optimistic);
  emit();

  const saved = await bffFetch<StudentOnboardingState>('/api/students/me/onboarding', {
    method: 'PUT',
    body: JSON.stringify(patch),
  });
  const normalized = normalizeState(saved);
  state = normalized;
  if (sid) writeLocal(sid, normalized);
  emit();

  const cacheUser = options?.cacheUser ?? readCachedUser();
  if (cacheUser) {
    void updateBootstrapCacheSnapshot(cacheUser, (prev) => ({
      ...prev,
      onboarding: normalized,
    }));
  }
  return normalized;
}

export function resetLocalOnboarding(): void {
  activeStudentId = null;
  state = DEFAULT_ONBOARDING_STATE;
  emit();
}
