import { EMPTY_CATCHUP, type CatchupState } from './catchup';
import { BffRequestError, bffFetch, getLastMutationAt } from './api-client';
import { applyBootstrapConfig, applyBootstrapHeroGate, resetGachaState } from './gacha/store';
import { applyBootstrapOnboarding, resetLocalOnboarding } from './onboarding/store';
import { peekMastery } from './gacha/mastery-buffer';
import { isNetworkFailure, isOffline, isOfflineGuest, isServerWaking, OFFLINE_GUEST_USERNAME } from './offline';
import { bootstrapCacheKey, clearBootstrapCache, readBootstrapCache, readOfflineLibrary, updateBootstrapCacheSnapshot, writeBootstrapCache, writeOfflineLibrary } from './bootstrap-cache';
import type { VocabularySessionAnswer } from './vocab-review';
import type { WritingAnswer } from './writing-grade';
import type { WritingMark } from './writing-marks';
import { displayInitials, identityForName, mascotSkin, nextFreeIdentity, type MascotIdentity } from './mascot-identity';
import {
  ASSIGNMENT_VALIDATION_RULES,
  REVIEW_INTERVALS,
  STAGE_CONFIG,
  generateTeacherSyncAnswers,
  getLocalDateString,
  getSRRoundForDiff,
  isFuzzyMatch,
  parseBoolean,
  resolveSubmissionAnswers,
  validateAssignmentData,
} from './domain-utils';
import type {
  Assignment,
  AssignmentClassProgress,
  AssignmentLeaderboardEntry,
  AssignmentLeaderboardResponse,
  AssignmentType,
  BadgeDef,
  CatchupSummaryRow,
  StudentInsights,
  ClassAssignmentProgressResponse,
  ClassDailyBar,
  ClassLeaderboardPlayer,
  ClassLeaderboardResponse,
  ClassOverview,
  ClassRadarAxes,
  ClassRankChallenge,
  CompletedStudentInfo,
  DailyTracking,
  DictationResult,
  DictationSentence,
  GamificationProfile,
  GhostPaceConfig,
  HeroGateSnapshot,
  ClassRaid,
  OnboardingPatch,
  PeerEncouragement,
  QuizAnswerResult,
  QuizQuestion,
  RewriteAnswerResult,
  SRPreviewItem,
  SRPreviewResult,
  ShadowingResult,
  Student,
  StudentOnboardingState,
  Submission,
  TrackCategory,
  UserRole,
  UserSession,
  VocabAnswerResult,
  VocabCard,
  VocabGamificationStats,
  VocabKeyword,
  VocabProgress,
} from './types';
import { generateUUID, parseCustomDate, toLocalDateString } from './utils';
import { clampTypingAdvanceMs, normalizeTypingAdvance } from './typing-advance';
import { normalizeBattleTuning, setBattleTuning, type BattleTuning } from '../components/exercises/vocabulary-blocks/battle-tuning';

export {
  ASSIGNMENT_VALIDATION_RULES,
  REVIEW_INTERVALS,
  STAGE_CONFIG,
  generateTeacherSyncAnswers,
  getLocalDateString,
  getSRRoundForDiff,
  isFuzzyMatch,
  parseBoolean,
  resolveSubmissionAnswers,
  updateBootstrapCacheSnapshot,
  validateAssignmentData,
};

export type {
  Assignment,
  AssignmentClassProgress,
  AssignmentLeaderboardEntry,
  AssignmentLeaderboardResponse,
  AssignmentType,
  BadgeDef,
  ClassAssignmentProgressResponse,
  ClassDailyBar,
  ClassLeaderboardPlayer,
  ClassLeaderboardResponse,
  ClassOverview,
  ClassRadarAxes,
  ClassRankChallenge,
  CompletedStudentInfo,
  DailyTracking,
  DictationResult,
  DictationSentence,
  GamificationProfile,
  GhostPaceConfig,
  HeroGateSnapshot,
  ClassRaid,
  OnboardingPatch,
  PeerEncouragement,
  QuizAnswerResult,
  QuizQuestion,
  RewriteAnswerResult,
  SRPreviewItem,
  SRPreviewResult,
  ShadowingResult,
  Student,
  StudentOnboardingState,
  Submission,
  TrackCategory,
  UserRole,
  UserSession,
  VocabAnswerResult,
  VocabCard,
  VocabGamificationStats,
  VocabKeyword,
  VocabProgress,
};

// ─── Storage Helpers (UI session/preferences only — PostgreSQL is SSOT) ──────

const KEYS = {
  session: 'et_session',
  currentStudent: 'et_current_student',
  teacherAuth: 'et_teacher_authenticated',
};

export function safeLocalStorageGet<T = string>(key: string, fallback: T | null = null): T | null {
  if (typeof window === 'undefined') return fallback;
  try {
    const val = localStorage.getItem(key);
    return val !== null ? (val as unknown as T) : fallback;
  } catch {
    return fallback;
  }
}

export function safeLocalStorageSet(key: string, value: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeLocalStorageRemove(key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function safeSessionStorageGet(key: string, fallback: string | null = null): string | null {
  if (typeof window === 'undefined') return fallback;
  try {
    const val = sessionStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

export function safeSessionStorageSet(key: string, value: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    sessionStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeSessionStorageRemove(key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    sessionStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

// ─── Authoritative In-Memory Hydration Store (Synced with PostgreSQL) ─────────

interface MemoryStore {
  students: Student[];
  assignments: Assignment[];
  submissions: Submission[];
  dailyTrackings: DailyTracking[];
  vocabulary: VocabCard[];
  vocabProgress: VocabProgress[];
  badges: BadgeDef[];
  ghostPace: GhostPaceConfig;
  peerEncouragements: PeerEncouragement[];
  classRaid: ClassRaid | null;
  catchup: CatchupState;
  reviewRuns: { studentId: string; completedAt: string }[];
}

const DEFAULT_GHOST_PACE: GhostPaceConfig = {
  minSecPerWord: 8,
  maxSecPerWord: 15,
  seedModifier: 0,
  wrongReadMs: 2200,
  correctAdvanceMs: 1200,
};

const memStore: MemoryStore = {
  students: [],
  assignments: [],
  submissions: [],
  dailyTrackings: [],
  vocabulary: [],
  vocabProgress: [],
  badges: [],
  ghostPace: { ...DEFAULT_GHOST_PACE },
  peerEncouragements: [],
  classRaid: null,
  catchup: EMPTY_CATCHUP,
  reviewRuns: [],
};

// ─── Auth & Session (Server-backed HttpOnly Cookie + UI Session Mirror) ───────

export function getCurrentUser(): UserSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = safeLocalStorageGet(KEYS.session);
    return raw ? (JSON.parse(raw) as UserSession) : null;
  } catch {
    return null;
  }
}

const sessionOwner = (u: UserSession | null): string => (u ? `${u.role}:${u.studentId ?? u.id ?? u.username}` : '');

export function setLocalSessionMirror(user: UserSession | null) {
  if (typeof window === 'undefined') return;
  // Heroes, coins and play style belong to one student: never let the next person on this device see the last one's.
  // The same goes for submissions: another student's (or none at all) would make every finished lesson look undone.
  if (sessionOwner(getCurrentUser()) !== sessionOwner(user)) {
    resetGachaState();
    clearAllLocalAssignments();
    storeEpoch += 1;
    lastHydratedAt = 0;
    inFlightHydration = null;
  }
  if (!user) {
    safeLocalStorageRemove(KEYS.session);
    safeLocalStorageRemove(KEYS.currentStudent);
    return;
  }
  safeLocalStorageSet(KEYS.session, JSON.stringify(user));
  if (user.role === 'student') {
    safeLocalStorageSet(KEYS.currentStudent, user.username);
  }
}

export function loginUser(username: string, role: UserRole) {
  setLocalSessionMirror({ username, role });
}

export function logoutUser() {
  setLocalSessionMirror(null);
  resetLocalOnboarding?.();
  setTeacherAuthenticated(false);
  lastSessionFetchAt = 0;
  cachedSessionUser = null;
  lastHydratedAt = 0;
  if (typeof window !== 'undefined') {
    void clearBootstrapCache();
    void fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
  }
}

export async function loginWithBackend(payload: {
  role: UserRole;
  studentId?: string;
  studentName?: string;
  passwordOrPin?: string;
}): Promise<UserSession> {
  const res = await bffFetch<{ user: UserSession }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setLocalSessionMirror(res.user);
  cachedSessionUser = res.user;
  lastSessionFetchAt = Date.now();
  lastHydratedAt = 0;
  if (res.user.role === 'admin') {
    setTeacherAuthenticated(true);
  }
  return res.user;
}

const SESSION_AND_BOOTSTRAP_TTL_MS = 15_000;
let lastSessionFetchAt = 0;
let cachedSessionUser: UserSession | null = null;
let inFlightSessionFetch: Promise<UserSession | null> | null = null;

export async function fetchSessionUser(force: boolean = false): Promise<UserSession | null> {
  const now = Date.now();
  if (!force && cachedSessionUser && now - lastSessionFetchAt < SESSION_AND_BOOTSTRAP_TTL_MS) {
    return cachedSessionUser;
  }
  if (!force && inFlightSessionFetch) {
    return inFlightSessionFetch;
  }

  inFlightSessionFetch = (async () => {
    try {
      const data = await fetchWithTransientRetry(() => bffFetch<{ user?: UserSession }>('/api/auth/me'));
      if (data?.user) {
        const user = data.user as UserSession;
        setLocalSessionMirror(user);
        cachedSessionUser = user;
        lastSessionFetchAt = Date.now();
        return user;
      }
      throw new Error('Máy chủ trả về phiên đăng nhập không hợp lệ. Vui lòng thử lại.');
    } catch (error) {
      if (error instanceof BffRequestError && error.status === 401) {
        setLocalSessionMirror(null);
        cachedSessionUser = null;
        lastSessionFetchAt = 0;
        return null;
      }
      // No network: keep the signed-in student working from the on-device session; never sign them out.
      if (isNetworkFailure(error) || isServerWaking(error)) {
        const local = cachedSessionUser ?? getCurrentUser();
        if (local) return local;
      }
      throw error;
    } finally {
      inFlightSessionFetch = null;
    }
  })();

  return inFlightSessionFetch;
}

export async function verifyTeacherPasswordAsync(password: string): Promise<boolean> {
  try {
    const res = await bffFetch<{ verified: boolean }>('/api/auth/verify-teacher', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    if (res.verified) setTeacherAuthenticated(true);
    return Boolean(res.verified);
  } catch {
    return false;
  }
}

export async function changeTeacherPasswordAsync(currentSecret: string, newSecret: string): Promise<void> {
  await bffFetch('/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentSecret, newSecret }),
  });
}

export function isTeacherAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return safeSessionStorageGet(KEYS.teacherAuth) === 'true';
}

export function setTeacherAuthenticated(auth: boolean): void {
  if (typeof window === 'undefined') return;
  if (auth) {
    safeSessionStorageSet(KEYS.teacherAuth, 'true');
  } else {
    safeSessionStorageRemove(KEYS.teacherAuth);
  }
}

// ─── Students ─────────────────────────────────────────────────────────────────

export function getStudents(): Student[] {
  return memStore.students;
}

export function getStudentNames(): string[] {
  return memStore.students
    .map(s => (typeof s === 'string' ? s : s?.name))
    .filter((name): name is string => Boolean(name && typeof name === 'string' && name.trim() !== ''));
}

/** True when this student follows their own SRS schedule (chosen per student, not for the whole class). */
export function isPersonalStudent(student?: Pick<Student, 'srsMode'> | null): boolean {
  return student?.srsMode === 'personal';
}

export function findStudent(studentId?: string, studentName?: string): Student | undefined {
  return memStore.students.find((s) => (studentId ? s.id === studentId : s.name === studentName));
}

/** Teacher only: switches one student between the class schedule and their own personal schedule. */
export async function setStudentSrsMode(id: string, srsMode: 'class' | 'personal'): Promise<Student> {
  const saved = await bffFetch<Student>(`/api/students/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ srsMode }),
  });
  memStore.students = memStore.students.map((s) => (s.id === id ? { ...s, ...saved, srsMode: saved?.srsMode ?? srsMode } : s));
  return memStore.students.find((s) => s.id === id)!;
}

export async function createStudent(name: string, pin?: string, srsMode: 'class' | 'personal' = 'class'): Promise<Student> {
  const cleanName = name.trim();
  if (memStore.students.some(s => s.name.toLowerCase() === cleanName.toLowerCase())) {
    throw new Error('Học viên đã tồn tại!');
  }
  const created = await bffFetch<Student>('/api/students', {
    method: 'POST',
    body: JSON.stringify({ name: cleanName, pin, srsMode, ...nextFreeIdentity(memStore.students) }),
  });
  memStore.students = [...memStore.students, created];
  return created;
}

/** Teacher only: removes the student account and, with it, their progress on the server. */
export async function deleteStudent(id: string): Promise<void> {
  await bffFetch(`/api/students/${encodeURIComponent(id)}`, { method: 'DELETE' });
  const removed = memStore.students.find(s => s.id === id);
  memStore.students = memStore.students.filter(s => s.id !== id);
  if (removed) {
    memStore.submissions = memStore.submissions.filter(s => s.studentId !== id && s.studentName !== removed.name);
    memStore.dailyTrackings = memStore.dailyTrackings.filter(t => t.studentName !== removed.name);
  }
}

export function getStudentIdentity(name?: string | null): MascotIdentity {
  return identityForName(memStore.students, name);
}

export function getStudentColors(name: string): { bg: string; text: string; border: string; hex: string } {
  const skin = mascotSkin(getStudentIdentity(name).skin);
  return { bg: skin.bg, text: skin.text, border: skin.border, hex: skin.base };
}

export function getStudentAvatar(name: string): string {
  const student = memStore.students.find(s => s.name === name);
  return displayInitials(student?.avatar, name);
}

// ─── Cloud Hydration (PostgreSQL Single Source of Truth) ──────────────────────

export function syncAllFromCloud(cloudData: any): boolean {
  if (!cloudData || cloudData.isFallback === true || cloudData.error || cloudData.success === false) {
    return false;
  }

  if (Array.isArray(cloudData.students)) {
    memStore.students = cloudData.students;
  }
  if (Array.isArray(cloudData.assignments)) {
    memStore.assignments = cloudData.assignments.map((a: any) => {
      const normalized = { ...a };
      if (normalized.type === 'grammar' && !normalized.pdfUrl && normalized.passage) {
        try {
          const parsed = typeof normalized.passage === 'object' ? normalized.passage : JSON.parse(normalized.passage);
          if (parsed?.pdfUrl) {
            normalized.pdfUrl = parsed.pdfUrl;
            normalized.linkedAssignmentId = parsed.linkedAssignmentId || normalized.linkedAssignmentId || '';
          }
        } catch {}
      }
      if ((normalized.type === 'dictation' || normalized.type === 'shadowing') && (!normalized.sentences || normalized.sentences.length === 0) && normalized.passage) {
        try {
          const parsed = typeof normalized.passage === 'object' ? normalized.passage : JSON.parse(normalized.passage);
          if (Array.isArray(parsed)) normalized.sentences = parsed;
        } catch {}
      }
      return normalized;
    });
  }
  if (Array.isArray(cloudData.submissions)) {
    memStore.submissions = cloudData.submissions.map((s: any) => ({
      ...s,
      studentName: s.studentName || s.student || '',
      score: Number(s.score || 0),
      durationMs: Number(s.durationMs || 0),
    }));
  }
  if (Array.isArray(cloudData.dailyTracking)) {
    memStore.dailyTrackings = cloudData.dailyTracking;
  }
  if (Array.isArray(cloudData.vocabulary)) {
    memStore.vocabulary = cloudData.vocabulary;
  }
  if (Array.isArray(cloudData.vocabProgress)) {
    memStore.vocabProgress = cloudData.vocabProgress;
  }
  if (Array.isArray(cloudData.badges)) {
    memStore.badges = cloudData.badges;
  }
  memStore.catchup = cloudData.catchup && Array.isArray(cloudData.catchup.open) ? cloudData.catchup as CatchupState : EMPTY_CATCHUP;
  memStore.reviewRuns = Array.isArray(cloudData.reviewRuns) ? cloudData.reviewRuns : [];
  if (cloudData.classRaid && typeof cloudData.classRaid === 'object') {
    memStore.classRaid = cloudData.classRaid as ClassRaid;
  }
  if (cloudData.ghostPace) {
    // Older backends omit the timing fields; keep the defaults for those.
    memStore.ghostPace = { ...DEFAULT_GHOST_PACE, ...cloudData.ghostPace };
    // The battle reads the teacher's tuning from here (clamped; missing on older backends: defaults).
    setBattleTuning(memStore.ghostPace.battleTuning);
  }
  if (cloudData.gacha) applyBootstrapConfig(cloudData.gacha);
  if (cloudData.heroGate) applyBootstrapHeroGate?.(cloudData.heroGate);
  if (cloudData.onboarding) {
    const activeUser = cachedSessionUser ?? getCurrentUser();
    const sid = activeUser?.role === 'student' ? (activeUser.studentId ?? null) : null;
    applyBootstrapOnboarding?.(sid, cloudData.onboarding);
  }
  if (Array.isArray(cloudData.peerEncouragements)) {
    memStore.peerEncouragements = cloudData.peerEncouragements.map((p: any) => ({
      id: p.id,
      fromStudent: p.fromStudentName || p.fromStudent,
      toStudent: p.toStudentName || p.toStudent,
      type: p.type,
      timestamp: p.createdAt || p.timestamp,
      assignmentId: p.assignmentId,
    }));
  }

  return true;
}

let lastHydratedAt = 0;
/** Goes up when the person on this device changes: a load started for the previous one must not land in the store. */
let storeEpoch = 0;
let lastHydrationStartedAt = 0;
// A forced refresh right after a load that already saw every write (e.g. AuthGuard then the page) is redundant.
const FORCED_REFRESH_DEDUPE_MS = 5_000;
let inFlightHydration: Promise<boolean> | null = null;
let inFlightStartedAt = 0;

/** Fired on window whenever fresh (or cached) data lands in the store, so mounted views can re-read. */
export const DATA_HYDRATED_EVENT = 'et:data-hydrated';

function notifyHydrated(source: 'network' | 'cache') {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(DATA_HYDRATED_EVENT, { detail: { source } }));
  } catch {}
}

// Backend may be cold-starting or rate limited (429/502/503/504, or a dropped connection): retry with backoff.
const TRANSIENT_RETRY_DELAYS_MS = [1500, 4000];

function isTransientError(err: unknown): boolean {
  if (err instanceof BffRequestError) return isServerWaking(err);
  return true; // network failure / aborted connection
}

async function fetchWithTransientRetry<T>(request: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await request();
    } catch (err) {
      if (isOffline() || attempt >= TRANSIENT_RETRY_DELAYS_MS.length || !isTransientError(err)) throw err;
      await new Promise((r) => setTimeout(r, TRANSIENT_RETRY_DELAYS_MS[attempt]));
    }
  }
}

/**
 * Fills the store from the last cached bootstrap payload for this user (if any and if no network
 * data has arrived yet). Returns true when cached data was applied — the UI can render immediately.
 */
export async function restoreFromBootstrapCache(user: UserSession | null): Promise<boolean> {
  const key = bootstrapCacheKey(user);
  if (!key || lastHydratedAt > 0) return lastHydratedAt > 0;
  const epoch = storeEpoch;
  const data = isOfflineGuest(user) ? await readOfflineLibrary() : await readBootstrapCache(key);
  // Network data may have landed while IndexedDB was reading: never overwrite it with older data.
  if (!data || lastHydratedAt > 0 || epoch !== storeEpoch) return lastHydratedAt > 0;
  const ok = syncAllFromCloud(data);
  if (ok) notifyHydrated('cache');
  return ok;
}

/**
 * No network and nobody signed in: let the device practice the lessons it already holds, without picking a student.
 * Returns null when this device has never loaded lessons (it has to go online once first).
 */
export async function enterOfflineGuest(): Promise<UserSession | null> {
  const library = await readOfflineLibrary();
  if (!library) return null;
  const guest: UserSession = {
    id: OFFLINE_GUEST_USERNAME,
    username: OFFLINE_GUEST_USERNAME,
    displayName: 'Học viên offline',
    role: 'student',
  };
  setLocalSessionMirror(guest);
  cachedSessionUser = guest;
  lastHydratedAt = 0;
  const ok = await restoreFromBootstrapCache(guest);
  return ok ? guest : null;
}

export async function hydrateFromBackend(force: boolean = false): Promise<boolean> {
  const now = Date.now();
  if (!force && lastHydratedAt > 0 && now - lastHydratedAt < SESSION_AND_BOOTSTRAP_TTL_MS) {
    return true;
  }
  if (force && lastHydratedAt > 0 && now - lastHydratedAt < FORCED_REFRESH_DEDUPE_MS
      && lastHydrationStartedAt > getLastMutationAt()) {
    return true;
  }
  // A forced refresh can share an in-flight request as long as no write happened after it started
  // (otherwise its response could predate that write).
  if (inFlightHydration && (!force || inFlightStartedAt > getLastMutationAt())) {
    return inFlightHydration;
  }

  inFlightStartedAt = Date.now();
  const startedAt = inFlightStartedAt;
  const epoch = storeEpoch;
  const request = (async () => {
    try {
      const data = await fetchWithTransientRetry(() => bffFetch('/api/bootstrap'));
      if (epoch !== storeEpoch) return getCurrentUser() ? hydrateFromBackend() : false;
      const ok = syncAllFromCloud(data);
      if (ok) {
        lastHydratedAt = Date.now();
        lastHydrationStartedAt = startedAt;
        notifyHydrated('network');
        const key = bootstrapCacheKey(cachedSessionUser || getCurrentUser());
        if (key) void writeBootstrapCache(key, data);
        const assignments = (data as { assignments?: unknown })?.assignments;
        if (key?.startsWith('student:') && Array.isArray(assignments)) void writeOfflineLibrary(assignments);
      }
      return ok;
    } catch (err) {
      if (isNetworkFailure(err) || isServerWaking(err)) return restoreFromBootstrapCache(cachedSessionUser || getCurrentUser());
      return false;
    } finally {
      if (inFlightHydration === request) inFlightHydration = null;
    }
  })();
  inFlightHydration = request;

  return request;
}

export function seedIfEmpty(): void {
  // Seeding is handled on PostgreSQL startup via Flyway + DatabaseSeeder.
}

export function autoUnhideScheduledAssignments(): void {
  // Handled atomically by Spring Boot AssignmentService when listing/getting assignments.
}

export function purgeMockAssignments(): void {}

export function clearAllLocalAssignments(): void {
  memStore.assignments = [];
  memStore.catchup = EMPTY_CATCHUP;
  memStore.reviewRuns = [];
  memStore.submissions = [];
  memStore.dailyTrackings = [];
  memStore.vocabulary = [];
  memStore.vocabProgress = [];
}

// ─── Assignments CRUD ─────────────────────────────────────────────────────────

export function getAssignments(includeHidden: boolean = false): Assignment[] {
  return memStore.assignments.filter(a => includeHidden || !parseBoolean(a.isHidden));
}

export function getAssignment(id: string, includeHidden: boolean = false): Assignment | undefined {
  return getAssignments(includeHidden).find(a => a.id === id);
}

export async function saveAssignmentAsync(
  data: Omit<Assignment, 'id' | 'createdAt'> & { createdAt?: string; isHidden?: boolean; isScheduled?: boolean; autoCreateRewrite?: boolean }
): Promise<Assignment> {
  const check = validateAssignmentData(data as Partial<Assignment>);
  if (!check.valid) {
    throw new Error(`Không thể lưu bài tập: ${check.reason}`);
  }

  const createdAt = data.createdAt ? parseCustomDate(data.createdAt).toISOString() : undefined;
  const res = await bffFetch<{
    assignment: Assignment;
    generatedRewriteAssignment?: Assignment;
    generatedShadowingAssignment?: Assignment;
  }>('/api/assignments', {
    method: 'POST',
    body: JSON.stringify({
      ...data,
      createdAt,
      autoCreateRewrite: data.type === 'vocab_context' && data.autoCreateRewrite === true,
    }),
  });

  const additions = [res.assignment];
  if (res.generatedRewriteAssignment) {
    additions.push(res.generatedRewriteAssignment);
  }
  if (res.generatedShadowingAssignment) {
    additions.push(res.generatedShadowingAssignment);
  }
  memStore.assignments = [...additions, ...memStore.assignments.filter(a => !additions.some(x => x.id === a.id))];
  return res.assignment;
}

export function saveAssignment(
  data: Omit<Assignment, 'id' | 'createdAt'> & { createdAt?: string; isHidden?: boolean; isScheduled?: boolean }
): Assignment {
  const optimistic: Assignment = {
    ...(data as Assignment),
    id: generateUUID(),
    createdAt: data.createdAt ? parseCustomDate(data.createdAt).toISOString() : new Date().toISOString(),
  };
  memStore.assignments = [optimistic, ...memStore.assignments];
  void saveAssignmentAsync(data).then(saved => {
    memStore.assignments = memStore.assignments.map(a => (a.id === optimistic.id ? saved : a));
  }).catch(err => console.error('saveAssignment failed:', err));
  return optimistic;
}

export function importSharedAssignmentLocal(assignment: Assignment): void {
  if (!memStore.assignments.find(a => a.id === assignment.id)) {
    memStore.assignments = [assignment, ...memStore.assignments];
  }
}

export function importAssignment(assignment: Assignment): void {
  importSharedAssignmentLocal(assignment);
  void bffFetch('/api/assignments', {
    method: 'POST',
    body: JSON.stringify({ ...assignment, autoCreateRewrite: false }),
  }).catch(err => console.error('importAssignment failed:', err));
}

export async function updateAssignmentAsync(
  id: string,
  partial: Partial<Assignment> & { clearDueDate?: boolean }
): Promise<Assignment> {
  const payload = partial.dueDate === null
    ? { ...partial, clearDueDate: true }
    : partial;
  const updated = await bffFetch<Assignment>(`/api/assignments/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  memStore.assignments = memStore.assignments.map(a => (a.id === id ? updated : a));
  if (partial.title !== undefined) {
    memStore.submissions = memStore.submissions.map(s => (s.assignmentId === id ? { ...s, assignmentTitle: updated.title } : s));
  }
  return updated;
}

export function updateAssignment(id: string, partial: Partial<Assignment>): void {
  memStore.assignments = memStore.assignments.map(a => (a.id === id ? { ...a, ...partial } : a));
  if (partial.title !== undefined) {
    memStore.submissions = memStore.submissions.map(s => (s.assignmentId === id ? { ...s, assignmentTitle: partial.title! } : s));
  }
  void updateAssignmentAsync(id, partial).catch(err => console.error('updateAssignment failed:', err));
}

export async function deleteAssignment(id: string) {
  const shadowId = `shadowing_${id}`;
  const { cleanup } = await bffFetch<{
    cleanup: { deletedCards: number; retainedCards: number; changedReviews: number };
  }>(`/api/assignments/${encodeURIComponent(id)}`, { method: 'DELETE' });
  memStore.assignments = memStore.assignments.filter(a => a.id !== id && a.id !== shadowId);
  memStore.submissions = memStore.submissions.filter(s => s.assignmentId !== id && s.assignmentId !== shadowId);
  return cleanup;
}

export function deleteVirtualShadowingSubmissions(shadowingAssignmentId: string): void {
  memStore.submissions = memStore.submissions.filter(s => s.assignmentId !== shadowingAssignmentId);
}

// ─── Submissions & Daily Trackings ────────────────────────────────────────────

export function getSubmissions(): Submission[] {
  return memStore.submissions;
}

export function saveSubmissions(subs: Submission[]): void {
  memStore.submissions = subs;
}

export function getSubmissionsByStudent(name: string): Submission[] {
  return memStore.submissions.filter(s => s.studentName === name);
}

export function getSubmissionsByAssignment(id: string): Submission[] {
  return memStore.submissions.filter(s => s.assignmentId === id);
}

export function getStudentSubmission(assignmentId: string, studentName: string): Submission | undefined {
  const matches = memStore.submissions.filter(s => s.assignmentId === assignmentId && s.studentName === studentName);
  if (matches.length === 0) return undefined;
  return matches.reduce((best, curr) => (curr.score > best.score ? curr : best), matches[0]);
}

export function getDailyTrackings(): DailyTracking[] {
  return memStore.dailyTrackings;
}

export function getDailyTrackingsByStudent(name: string): DailyTracking[] {
  return memStore.dailyTrackings.filter(t => t.studentName === name);
}

export async function updateSubmissionScore(id: string, newScore: number): Promise<void> {
  await bffFetch(`/api/submissions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ score: newScore }),
  });
  memStore.submissions = memStore.submissions.map(s => (s.id === id ? { ...s, score: newScore } : s));
}

/** The teacher's marks for the essays of one submission. The score of the lesson stays as it is. */
export async function markWriting(id: string, marks: Record<string, WritingMark & { studentAnswer: string }>, feedback: string): Promise<void> {
  const updated = await bffFetch<Submission>(`/api/submissions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ marks, feedback }),
  });
  memStore.submissions = memStore.submissions.map(s => (s.id === id ? { ...s, ...updated } : s));
}

export async function updateSubmissionDate(id: string, newDateStr: string): Promise<void> {
  const submittedAt = new Date(`${newDateStr}T12:00:00`).toISOString();
  await bffFetch(`/api/submissions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ submittedAt }),
  });
  memStore.submissions = memStore.submissions.map(s => (s.id === id ? { ...s, submittedAt } : s));
}

export async function deleteSubmission(id: string): Promise<void> {
  await bffFetch(`/api/submissions/${encodeURIComponent(id)}`, { method: 'DELETE' });
  memStore.submissions = memStore.submissions.filter(s => s.id !== id);
}

export async function updateTrackingScore(id: string, newScore: number): Promise<void> {
  await bffFetch(`/api/daily-trackings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ score: newScore }),
  });
  memStore.dailyTrackings = memStore.dailyTrackings.map(t => (t.id === id ? { ...t, score: newScore } : t));
}

export async function updateTrackingDate(id: string, newDateStr: string): Promise<void> {
  const submittedAt = new Date(`${newDateStr}T12:00:00`).toISOString();
  await bffFetch(`/api/daily-trackings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ submittedAt }),
  });
  memStore.dailyTrackings = memStore.dailyTrackings.map(t => (t.id === id ? { ...t, submittedAt } : t));
}

export async function deleteTracking(id: string): Promise<void> {
  await bffFetch(`/api/daily-trackings/${encodeURIComponent(id)}`, { method: 'DELETE' });
  memStore.dailyTrackings = memStore.dailyTrackings.filter(t => t.id !== id);
}

export async function clearAllDataAsync(teacherPassword: string): Promise<void> {
  await bffFetch('/api/admin/clear-all-data', {
    method: 'POST',
    body: JSON.stringify({ teacherPassword }),
  });
  clearAllLocalAssignments();
}

export function clearAllData(): void {
  clearAllLocalAssignments();
}

// ─── Exercise Submission Helpers (Backend-Authoritative) ──────────────────────

function upsertSubmissionInMem(sub: Submission) {
  const idx = memStore.submissions.findIndex(s => s.assignmentId === sub.assignmentId && s.studentName === sub.studentName);
  if (idx !== -1) {
    memStore.submissions[idx] = sub;
  } else {
    memStore.submissions = [sub, ...memStore.submissions];
  }
}

export function getAssignmentNextReviewDate(assignmentId: string, studentName: string): string | undefined {
  const assignment = getAssignment(assignmentId);
  if (!assignment?.vocabCards?.length) return undefined;
  let earliest: string | undefined;
  assignment.vocabCards.forEach(card => {
    const prog = memStore.vocabProgress.find(p => p.studentName === studentName && (p.wordId === card.id || p.word === card.word));
    if (prog?.nextReviewDate && (!earliest || prog.nextReviewDate < earliest)) {
      earliest = prog.nextReviewDate;
    }
  });
  return earliest;
}

/**
 * A spaced-repetition deck is the student's today only if they already learned at least one of its words
 * (stage 1+, reviewed before) and that word is due. A student who never met the words (a new joiner) gets
 * no recall of them: the deck stays off their board instead of showing up as "not done".
 */
export function isRepetitionDueForStudent(assignmentId: string, studentName: string, today: string = toLocalDateString()): boolean {
  const assignment = getAssignment(assignmentId);
  if (!assignment?.vocabCards?.length) return false;
  return assignment.vocabCards.some((card) => {
    const prog = memStore.vocabProgress.find((p) => p.studentName === studentName && (p.wordId === card.id || p.word === card.word));
    return Boolean(prog && prog.stage >= 1 && prog.lastReviewed && prog.nextReviewDate && toLocalDateString(prog.nextReviewDate) <= today);
  });
}

export async function submitVocab(payload: {
  assignmentId: string;
  studentName: string;
  answers: { word: string; studentAnswer: string }[];
  overriddenWords?: string[];
  durationMs?: number;
  idempotencyKey?: string;
}): Promise<Submission> {
  const sub = await bffFetch<Submission>('/api/submissions', {
    method: 'POST',
    headers: { 'Idempotency-Key': payload.idempotencyKey || generateUUID() },
    body: JSON.stringify({
      assignmentId: payload.assignmentId,
      studentName: payload.studentName,
      vocabAnswers: payload.answers,
      overriddenWords: payload.overriddenWords || [],
      durationMs: payload.durationMs || 0,
    }),
  });
  upsertSubmissionInMem(sub);
  return sub;
}

export async function submitVocabularyAssignment(payload: {
  assignmentId: string;
  studentName: string;
  score: number;
  dictationScore?: number;
  answers: { word: string; studentAnswer: string; isCorrect: boolean; attempts?: number }[];
  durationMs?: number;
  idempotencyKey?: string;
  ghostSessionId?: string;
  sessionAnswers?: VocabularySessionAnswer[];
  sessionMilestonesMs?: number[];
  wordIdsByHero?: Record<string, string[]>;
}): Promise<Submission> {
  const sub = await bffFetch<Submission>('/api/submissions', {
    method: 'POST',
    headers: { 'Idempotency-Key': payload.idempotencyKey || generateUUID() },
    body: JSON.stringify({
      assignmentId: payload.assignmentId,
      studentName: payload.studentName,
      score: payload.score,
      vocabAnswers: payload.answers.map(a => ({ ...a, correctAnswer: a.word })),
      durationMs: payload.durationMs || 0,
      ghostSessionId: payload.ghostSessionId,
      sessionAnswers: payload.sessionAnswers,
      sessionMilestonesMs: payload.sessionMilestonesMs,
      wordIdsByHero: payload.wordIdsByHero ?? peekMastery(),
    }),
  });
  upsertSubmissionInMem(sub);
  return sub;
}

export async function submitQuiz(payload: {
  assignmentId: string;
  studentName: string;
  answers: { questionId: number; studentAnswer: string }[];
  durationMs?: number;
  idempotencyKey?: string;
}): Promise<Submission> {
  const sub = await bffFetch<Submission>('/api/submissions', {
    method: 'POST',
    headers: { 'Idempotency-Key': payload.idempotencyKey || generateUUID() },
    body: JSON.stringify({
      assignmentId: payload.assignmentId,
      studentName: payload.studentName,
      quizAnswers: payload.answers,
      durationMs: payload.durationMs || 0,
    }),
  });
  upsertSubmissionInMem(sub);
  return sub;
}

export async function submitPdfAssignment(payload: {
  assignmentId: string;
  studentName: string;
  durationMs?: number;
  idempotencyKey?: string;
}): Promise<Submission> {
  const sub = await bffFetch<Submission>('/api/submissions', {
    method: 'POST',
    headers: { 'Idempotency-Key': payload.idempotencyKey || generateUUID() },
    body: JSON.stringify({
      assignmentId: payload.assignmentId,
      studentName: payload.studentName,
      score: 100,
      durationMs: payload.durationMs || 0,
    }),
  });
  upsertSubmissionInMem(sub);
  return sub;
}

export async function submitRewrite(payload: {
  assignmentId: string;
  studentName: string;
  /** One paragraph, or an answer for each writing task. */
  answer: string | WritingAnswer[];
  durationMs?: number;
  idempotencyKey?: string;
}): Promise<Submission> {
  const sub = await bffFetch<Submission>('/api/submissions', {
    method: 'POST',
    headers: { 'Idempotency-Key': payload.idempotencyKey || generateUUID() },
    body: JSON.stringify({
      assignmentId: payload.assignmentId,
      studentName: payload.studentName,
      ...(typeof payload.answer === 'string' ? { rewriteText: payload.answer } : { quizAnswers: payload.answer }),
      durationMs: payload.durationMs || 0,
    }),
  });
  upsertSubmissionInMem(sub);
  return sub;
}

export async function submitDictation(payload: {
  assignmentId: string;
  studentName: string;
  results: DictationResult[];
  durationMs?: number;
  details?: Record<string, unknown>;
  quizAnswers?: { questionId: number; studentAnswer: string }[];
  idempotencyKey?: string;
}): Promise<Submission> {
  const sub = await bffFetch<Submission>('/api/submissions', {
    method: 'POST',
    headers: { 'Idempotency-Key': payload.idempotencyKey || generateUUID() },
    body: JSON.stringify({
      assignmentId: payload.assignmentId,
      studentName: payload.studentName,
      dictationResults: payload.results,
      quizAnswers: payload.quizAnswers,
      durationMs: payload.durationMs || 0,
      details: payload.details,
    }),
  });
  upsertSubmissionInMem(sub);
  return sub;
}

export async function submitSentenceShadowing(payload: {
  assignmentId: string;
  assignmentTitle: string;
  studentName: string;
  results: { sentenceId: string | number; recognized: string; accuracy: number; attempts: number; noText?: boolean }[];
  durationMs?: number;
  /** Send the same key again when a save is retried, so a lost reply does not make a second submission. */
  idempotencyKey?: string;
}): Promise<Submission> {
  const sub = await bffFetch<Submission>('/api/submissions', {
    method: 'POST',
    headers: { 'Idempotency-Key': payload.idempotencyKey || generateUUID() },
    body: JSON.stringify({
      assignmentId: payload.assignmentId,
      studentName: payload.studentName,
      shadowingResults: payload.results.map(r => ({
        word: String(r.sentenceId),
        recognized: r.recognized,
        accuracy: r.accuracy,
        attempts: r.attempts,
        ...(r.noText ? { noText: true } : {}),
      })),
      durationMs: payload.durationMs || 0,
    }),
  });
  upsertSubmissionInMem(sub);
  return sub;
}

export async function submitDailyTracking(payload: {
  studentName: string;
  category: TrackCategory;
  score: number;
  mediaFileId?: string;
  imageBase64?: string;
  customDate?: string;
}): Promise<DailyTracking> {
  const record = await bffFetch<DailyTracking>('/api/daily-trackings', {
    method: 'POST',
    body: JSON.stringify({
      studentName: payload.studentName,
      category: payload.category,
      score: payload.score,
      mediaFileId: payload.mediaFileId,
      customDate: payload.customDate,
    }),
  });
  memStore.dailyTrackings = [record, ...memStore.dailyTrackings];
  return record;
}

// ─── Admin Integrity & Teacher Sync Helpers ───────────────────────────────────

export async function clearAllFakeSubmissions(): Promise<{ count: number }> {
  const res = await bffFetch<{ deletedCount?: number; count?: number }>('/api/submissions/fake', { method: 'DELETE' });
  const before = memStore.submissions.length;
  memStore.submissions = memStore.submissions.filter(s => {
    const detailsStr = typeof s.details === 'string' ? s.details : JSON.stringify(s.details || {});
    if (s.isTeacherSynced || detailsStr.includes('isTeacherSynced')) return true;
    return Number(s.durationMs || 0) > 0;
  });
  const removed = Math.max(0, before - memStore.submissions.length);
  return { count: res?.deletedCount ?? res?.count ?? removed };
}

export async function runDatabaseIntegrityCheck(): Promise<{ status: string; report?: any; message?: string }> {
  try {
    return await bffFetch('/api/admin/integrity-check', { method: 'POST' });
  } catch (err: any) {
    return { status: 'error', message: err?.message || String(err) };
  }
}

export async function syncSelectedStudentsToBackend(assignmentId: string, studentIds: string[], studentNames: string[]) {
  return bffFetch('/api/submissions/teacher-sync', {
    method: 'POST',
    body: JSON.stringify({ mode: 'SELECTED_STUDENTS', assignmentId, studentIds, studentNames }),
  });
}

export async function syncAllPastAssignmentsToBackend() {
  return bffFetch('/api/submissions/teacher-sync', {
    method: 'POST',
    body: JSON.stringify({ mode: 'ALL_PAST' }),
  });
}

// ─── Vocabulary & SRS 5-Stage ─────────────────────────────────────────────────

export function getVocabularyCards(): VocabCard[] {
  return memStore.vocabulary.filter(c => c.word !== undefined && !c.word.includes(','));
}

export function saveVocabularyCards(cards: VocabCard[]): void {
  memStore.vocabulary = cards;
  void bffFetch('/api/vocabulary/sync', {
    skipWhenOffline: true,
    method: 'POST',
    body: JSON.stringify({ cards }),
  }).catch(err => console.error('saveVocabularyCards failed:', err));
}

export function syncAllVocabCardsFromAssignments(): void {}
export function syncVocabProgressFromAssignments(): void {}

export function getVocabProgressList(): VocabProgress[] {
  return memStore.vocabProgress;
}

export function saveVocabProgressList(list: VocabProgress[]): void {
  memStore.vocabProgress = list;
}

export function getStudentVocabProgress(studentName: string): VocabProgress[] {
  return memStore.vocabProgress.filter(p => p.studentName === studentName);
}

export function findVocabProgress(progressList: VocabProgress[], card: VocabCard): VocabProgress | undefined {
  if (!progressList || !card) return undefined;
  const normKey = card.word ? card.word.trim().toLowerCase() : '';
  return progressList.find(
    p => p.wordId === card.id || (normKey && p.word?.trim().toLowerCase() === normKey) || (normKey && p.wordId.trim().toLowerCase() === normKey)
  );
}

export function getCalculatedStage(createdAt?: string): number {
  if (!createdAt) return 0;
  const createdDate = parseCustomDate(createdAt);
  const diffTime = Math.max(0, Date.now() - createdDate.getTime());
  const daysPassed = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  if (daysPassed >= 24) return 5;
  if (daysPassed >= 10) return 4;
  if (daysPassed >= 3) return 3;
  if (daysPassed >= 1) return 2;
  return 1;
}

export function updateVocabProgress(
  studentName: string,
  wordId: string,
  rating: 'easy' | 'good' | 'hard' | 'again',
  _actionDate?: Date,
  _isSynced: boolean = false
): VocabProgress {
  const now = new Date();
  const idx = memStore.vocabProgress.findIndex(p => p.studentName === studentName && p.wordId === wordId);
  const prevStage = idx !== -1 ? memStore.vocabProgress[idx].stage : 0;
  const nextStage =
    rating === 'again' ? 1 :
    rating === 'hard' ? Math.max(1, prevStage) :
    rating === 'easy' ? Math.min(5, prevStage + 2) :
    Math.min(5, prevStage + 1);
  const interval = REVIEW_INTERVALS[Math.max(0, Math.min(4, nextStage - 1))] || 1;
  const updated: VocabProgress = {
    studentName,
    wordId,
    stage: nextStage,
    interval,
    repetitions: idx !== -1 ? memStore.vocabProgress[idx].repetitions + 1 : 1,
    lastReviewed: now.toISOString(),
    nextReviewDate: new Date(now.getTime() + interval * 86_400_000).toISOString(),
  };
  if (idx !== -1) memStore.vocabProgress[idx] = updated;
  else memStore.vocabProgress = [...memStore.vocabProgress, updated];

  void bffFetch<VocabProgress>('/api/vocab-progress/review', {
    skipWhenOffline: true,
    method: 'POST',
    body: JSON.stringify({ studentName, wordId, rating }),
  }).then(serverVp => {
    if (!serverVp) return;
    const i = memStore.vocabProgress.findIndex(p => p.studentName === studentName && p.wordId === wordId);
    if (i !== -1) memStore.vocabProgress[i] = serverVp;
  }).catch(err => console.error('updateVocabProgress failed:', err));

  return updated;
}

export function recalculateVocabProgress(studentName: string): void {
  const st = memStore.students.find(s => s.name === studentName);
  if (!st) return;
  void bffFetch(`/api/vocab-progress/recalculate/${encodeURIComponent(st.id)}`, { method: 'POST', skipWhenOffline: true }).catch(() => {});
}

export function importExternalVocabWithProgress(
  studentName: string,
  vocabCards: VocabCard[],
  stage: number,
  repetitions: number,
  creationDateStr: string
): void {
  const clampedStage = Math.max(1, Math.min(5, stage));
  void bffFetch('/api/vocab-progress/import-external', {
    skipWhenOffline: true,
    method: 'POST',
    body: JSON.stringify({
      studentName,
      cards: vocabCards,
      stage: clampedStage,
      repetitions,
      creationDate: creationDateStr,
    }),
  }).catch(err => console.error('importExternalVocabWithProgress failed:', err));
}

export async function fetchSrPreviewAsync(): Promise<SRPreviewResult> {
  const res = await bffFetch<any>('/api/sr/preview');
  const todayStr = getLocalDateString(new Date());
  const items: SRPreviewItem[] = (res.items || []).map((i: any) => ({
    date: i.targetDate,
    dateLabel: i.targetDate ? String(i.targetDate).split('-').reverse().join('/') : '',
    id: i.id,
    cardCount: i.cardCount,
    sources: [{ id: i.id, title: i.sourcesSummary || i.title, round: i.stage }],
    status: String(i.action || 'UPDATE').toLowerCase() as any,
    scheduledFor: i.targetDate,
    isHidden: Boolean(i.targetDate && i.targetDate > todayStr),
  }));
  return {
    items,
    newCount: res.newCount || 0,
    updateCount: res.updateCount || 0,
    deleteCount: res.deleteCount || 0,
    unchangedCount: res.unchangedCount || 0,
  };
}

export async function publishSrAsync(selectedIds: string[]): Promise<void> {
  await bffFetch('/api/sr/publish', {
    method: 'POST',
    body: JSON.stringify({ selectedIds }),
  });
}

export async function syncPhaseAsync(
  assignmentId: string,
  mode: 'AUTO' | 'MANUAL',
  studentName: string,
  targetStage?: number
): Promise<void> {
  await bffFetch(`/api/assignments/${encodeURIComponent(assignmentId)}/sync-phase`, {
    method: 'POST',
    body: JSON.stringify({ mode, studentName, targetStage }),
  });
}

export function previewSRGeneration(_clearDeletedTombstone = false): SRPreviewResult {
  const items: SRPreviewItem[] = memStore.assignments
    .filter(a => a.type === 'repetition' && a.id.startsWith('daily-review-'))
    .map(sr => {
      const dateStr = sr.id.replace('daily-review-', '');
      const parts = dateStr.split('-');
      return {
        date: dateStr,
        dateLabel: parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : dateStr,
        id: sr.id,
        cardCount: sr.vocabCards ? sr.vocabCards.length : 0,
        sources: [{ id: sr.id, title: sr.title, round: 1 }],
        status: 'update',
        scheduledFor: sr.createdAt,
        isHidden: parseBoolean(sr.isHidden),
      };
    });
  return {
    items,
    newCount: items.filter(i => i.isHidden).length,
    updateCount: items.filter(i => !i.isHidden).length,
    deleteCount: 0,
    unchangedCount: items.length,
  };
}

export function rebuildAllSRAssignments(selectedIds?: string[]): void {
  if (selectedIds && selectedIds.length > 0) {
    void publishSrAsync(selectedIds).catch(err => console.error('publishSrAsync failed:', err));
  }
}

export function generateDailyReviewAssignment(_clearDeletedTombstone = false, selectedIds?: string[]) {
  rebuildAllSRAssignments(selectedIds);
}

export async function syncPastReviewAssignments(): Promise<{ count: number }> {
  return { count: 0 };
}

export function autoSyncAllSpacedRepetition(_clearDeletedTombstone = false, selectedIds?: string[]) {
  rebuildAllSRAssignments(selectedIds);
}

export function autoSubmitPreviousStagesLocal(): void {
  // Handled server-side via syncPhaseAsync()
}

export function repairAllSRAssignmentsData(): void {}

// ─── Gamification & Social ────────────────────────────────────────────────────

export function getBadges(): BadgeDef[] {
  return memStore.badges;
}

export function getGamificationProfiles(): GamificationProfile[] {
  const students = getStudentNames();
  const trackings = getDailyTrackings();
  const submissions = getSubmissions();
  const badgesDefs = getBadges();

  return students.map(studentName => {
    const activities: { date: string; hour: number; score: number; category: string; type: 'submission' | 'tracking'; durationMs: number }[] = [];

    trackings.forEach(t => {
      if (t.studentName === studentName) {
        const d = new Date(t.submittedAt);
        activities.push({ date: toLocalDateString(d), hour: d.getHours(), score: t.score, category: t.category, type: 'tracking', durationMs: 0 });
      }
    });

    submissions.forEach(s => {
      if (s.studentName === studentName && Number(s.durationMs || 0) > 0 && !s.isTeacherSynced) {
        const d = new Date(s.submittedAt);
        activities.push({ date: toLocalDateString(d), hour: d.getHours(), score: s.score, category: s.assignmentType, type: 'submission', durationMs: s.durationMs || 0 });
      }
    });

    const uniqueDates = Array.from(new Set(activities.map(a => a.date))).sort((a, b) => b.localeCompare(a));
    let streakCount = 0;
    if (uniqueDates.length > 0) {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const todayStr = toLocalDateString(today);
      const yesterdayStr = toLocalDateString(yesterday);

      if (uniqueDates[0] === todayStr || uniqueDates[0] === yesterdayStr) {
        streakCount = 1;
        let currentDate = new Date(uniqueDates[0]);
        for (let i = 1; i < uniqueDates.length; i++) {
          const expectedDate = new Date(currentDate);
          expectedDate.setDate(expectedDate.getDate() - 1);
          if (uniqueDates[i] === toLocalDateString(expectedDate)) {
            streakCount++;
            currentDate = expectedDate;
          } else {
            break;
          }
        }
      }
    }

    const totalScore = activities.reduce((sum, a) => sum + a.score, 0);
    const totalHours = activities.reduce((sum, a) => sum + a.durationMs, 0) / 3_600_000;
    const submitCount = activities.length;

    const earnedBadges: string[] = [];
    badgesDefs.forEach(badge => {
      let isEarned = false;
      const target = badge.conditionTarget?.toLowerCase() || '';
      const value = Number(badge.conditionValue) || 0;
      switch (badge.conditionType) {
        case 'STREAK': isEarned = streakCount >= value; break;
        case 'TOTAL_SCORE': isEarned = totalScore >= value; break;
        case 'SUBMIT_COUNT': isEarned = submitCount >= value; break;
        case 'NIGHT_OWL': isEarned = activities.some(a => a.hour >= 22 || a.hour <= 4); break;
        case 'EARLY_BIRD': isEarned = activities.some(a => a.hour >= 4 && a.hour <= 7); break;
        case 'PERFECT_SCORE': {
          const count = activities.filter(a => a.score >= 100 && (!target || a.category.toLowerCase() === target)).length;
          isEarned = count >= value;
          break;
        }
        case 'TOTAL_TIME': isEarned = totalHours >= value; break;
        case 'FAST_SUBMISSION':
          isEarned = activities.some(a => a.type === 'submission' && a.score >= 80 && a.durationMs > 0 && a.durationMs <= value * 1000);
          break;
      }
      if (isEarned) earnedBadges.push(badge.id);
    });

    return {
      studentName,
      streakCount,
      lastActiveDate: uniqueDates[0] || null,
      badges: earnedBadges,
    };
  });
}

export function sendPeerEncouragement(
  fromStudent: string,
  toStudent: string,
  type: 'clap' | 'fire' = 'clap',
  assignmentId?: string
) {
  const item: PeerEncouragement = {
    id: generateUUID(),
    fromStudent,
    toStudent,
    type,
    timestamp: new Date().toISOString(),
    assignmentId,
  };
  memStore.peerEncouragements = [item, ...memStore.peerEncouragements];
  void bffFetch('/api/gamification/encouragements', {
    skipWhenOffline: true,
    method: 'POST',
    body: JSON.stringify({ toStudentName: toStudent, type, assignmentId }),
  }).catch(err => console.error('sendPeerEncouragement failed:', err));
}

export function getPeerEncouragementsForStudent(studentName: string): PeerEncouragement[] {
  return memStore.peerEncouragements.filter(p => p.toStudent === studentName);
}

export function getGhostPaceConfig(): GhostPaceConfig {
  return memStore.ghostPace;
}

export function saveGhostPaceConfig(config: Partial<GhostPaceConfig>): GhostPaceConfig {
  const updated: GhostPaceConfig = {
    ...memStore.ghostPace,
    minSecPerWord: config.minSecPerWord !== undefined ? Math.max(5, Math.round(config.minSecPerWord)) : memStore.ghostPace.minSecPerWord,
    maxSecPerWord: config.maxSecPerWord !== undefined ? Math.max(5, Math.round(config.maxSecPerWord)) : memStore.ghostPace.maxSecPerWord,
    seedModifier: config.seedModifier !== undefined ? config.seedModifier : memStore.ghostPace.seedModifier,
    wrongReadMs: memStore.ghostPace.wrongReadMs,
    correctAdvanceMs: memStore.ghostPace.correctAdvanceMs,
  };
  if (updated.maxSecPerWord <= updated.minSecPerWord) {
    updated.maxSecPerWord = updated.minSecPerWord + 5;
  }
  memStore.ghostPace = updated;
  void bffFetch('/api/gamification/ghost-pace', {
    skipWhenOffline: true,
    method: 'PUT',
    body: JSON.stringify(updated),
  }).catch(err => console.error('saveGhostPaceConfig failed:', err));
  return updated;
}

/** Saves the auto-advance delays; rejects if the server did not store them. */
export async function saveAutoAdvanceTiming(
  timing: Pick<GhostPaceConfig, 'wrongReadMs' | 'correctAdvanceMs' | 'typingAdvance' | 'typingAdvanceMs'>,
): Promise<GhostPaceConfig> {
  const clamp = (ms: number) => Math.max(300, Math.min(10_000, Math.round(ms)));
  const updated: GhostPaceConfig = {
    ...memStore.ghostPace,
    wrongReadMs: clamp(timing.wrongReadMs),
    correctAdvanceMs: clamp(timing.correctAdvanceMs),
    typingAdvance: normalizeTypingAdvance(timing.typingAdvance),
    typingAdvanceMs: clampTypingAdvanceMs(timing.typingAdvanceMs),
  };
  await bffFetch('/api/gamification/ghost-pace', { method: 'PUT', body: JSON.stringify(updated) });
  memStore.ghostPace = updated;
  return updated;
}

/** The battle tuning as the battle uses it (defaults filled in, values clamped). */
export function getBattleTuningConfig(): BattleTuning {
  return normalizeBattleTuning(memStore.ghostPace.battleTuning);
}

/**
 * Saves the teacher's battle tuning (null: back to the defaults); rejects if the server did not store it. This device
 * uses it at once, students on their next page load.
 */
export async function saveBattleTuning(tuning: BattleTuning | null): Promise<BattleTuning> {
  const value = tuning ? normalizeBattleTuning(tuning) : null;
  await bffFetch('/api/gamification/ghost-pace', { method: 'PUT', body: JSON.stringify({ battleTuning: value ?? {} }) });
  memStore.ghostPace = { ...memStore.ghostPace, battleTuning: value ? { ...value } : null };
  return setBattleTuning(value);
}

/** Turns automatic Spaced Repetition publishing on or off; rejects if the server did not store it. */
export async function saveSrsSettings(
  patch: Partial<Pick<GhostPaceConfig, 'catchupMaxAssignments' | 'catchupMaxWords'>>,
): Promise<GhostPaceConfig> {
  const saved = await bffFetch<GhostPaceConfig>('/api/gamification/ghost-pace', {
    method: 'PUT',
    body: JSON.stringify(patch),
  });
  memStore.ghostPace = { ...memStore.ghostPace, ...(saved && typeof saved === 'object' ? saved : {}) };
  return memStore.ghostPace;
}

/** Teacher only: finished due-word reviews of personal-path students (they create no submission). */
export function getReviewRuns(): { studentName: string; completedAt: string }[] {
  const names = new Map(memStore.students.map((s) => [s.id, s.name]));
  return memStore.reviewRuns.map((r) => ({ studentName: names.get(r.studentId) || '', completedAt: r.completedAt }));
}

/** The student's open catch-up lessons (personal SRS mode); empty in class mode or for teachers. */
export function getCatchup(): CatchupState {
  return memStore.catchup;
}

export async function getCatchupSummary(): Promise<CatchupSummaryRow[]> {
  const res = await bffFetch<{ students?: CatchupSummaryRow[] }>('/api/assignments/catchup-summary');
  return Array.isArray(res?.students) ? res.students : [];
}

export async function getStudentInsights(studentId: string): Promise<StudentInsights | null> {
  try {
    const res = await bffFetch<StudentInsights>(`/api/students/${encodeURIComponent(studentId)}/insights`);
    return res && typeof res === 'object' ? res : null;
  } catch {
    return null;
  }
}

export async function saveAutoSrSetting(enabled: boolean): Promise<GhostPaceConfig> {
  const saved = await bffFetch<GhostPaceConfig>('/api/gamification/ghost-pace', {
    method: 'PUT',
    body: JSON.stringify({ autoSrEnabled: enabled }),
  });
  memStore.ghostPace = { ...memStore.ghostPace, ...(saved && typeof saved === 'object' ? saved : {}), autoSrEnabled: enabled };
  return memStore.ghostPace;
}

/** Teacher only: sets the hero pixel art every student sees; rejects if the server did not store it. */
export async function savePixelStyle(style: 'new' | 'old'): Promise<void> {
  await bffFetch('/api/gamification/ghost-pace', { method: 'PUT', body: JSON.stringify({ pixelStyle: style }) });
  memStore.ghostPace = { ...memStore.ghostPace, pixelStyle: style };
}

/** This week's class raid as of the last bootstrap (null on older backends or before data loads). */
export function getClassRaid(): ClassRaid | null {
  return memStore.classRaid;
}

export function randomizeGhostSeed(): GhostPaceConfig {
  const newSeed = Math.floor(Math.random() * 1_000_000);
  return saveGhostPaceConfig({ seedModifier: newSeed });
}

export function getVocabGamificationData(
  assignmentId?: string,
  currentStudentName?: string,
  cardCount?: number
): VocabGamificationStats {
  const allSubs = getSubmissions();
  const assignmentSubs = assignmentId
    ? allSubs.filter(s => {
        const target = assignmentId.toLowerCase().trim();
        const subId = (s.assignmentId || '').toLowerCase().trim();
        return subId === target;
      })
    : allSubs;

  const realGhostMap: Record<string, { studentName: string; score: number; durationMs: number; submittedAt: string }> = {};
  assignmentSubs.forEach(s => {
    if (currentStudentName && s.studentName === currentStudentName) return;
    const dur = Number(s.durationMs || 0) > 0 ? Number(s.durationMs) : 45000;
    if (
      !realGhostMap[s.studentName] ||
      s.score > realGhostMap[s.studentName].score ||
      (s.score === realGhostMap[s.studentName].score && dur < realGhostMap[s.studentName].durationMs)
    ) {
      realGhostMap[s.studentName] = {
        studentName: s.studentName,
        score: s.score,
        durationMs: dur,
        submittedAt: s.submittedAt,
      };
    }
  });

  const allOtherStudents = getStudentNames().filter(name => !currentStudentName || name !== currentStudentName);
  const ghosts: VocabGamificationStats['ghosts'] = [];
  const numCards = cardCount && cardCount > 0 ? cardCount : 10;
  const ghostConfig = getGhostPaceConfig();

  allOtherStudents.forEach((studentName, idx) => {
    if (realGhostMap[studentName]) {
      ghosts.push(realGhostMap[studentName]);
    } else {
      const avgSec = (ghostConfig.minSecPerWord + ghostConfig.maxSecPerWord) / 2;
      ghosts.push({
        studentName,
        score: 70 + ((idx * 7 + ghostConfig.seedModifier) % 21),
        durationMs: Math.round(avgSec * 1000 * numCards),
        submittedAt: new Date(Date.now() - (idx + 1) * 3_600_000).toISOString(),
      });
    }
  });

  const wordMistakesMap: VocabGamificationStats['wordMistakesMap'] = {};
  assignmentSubs.forEach(sub => {
    (sub.vocabAnswers || []).forEach(ans => {
      if (!ans.word) return;
      const key = ans.word.trim().toLowerCase();
      if (!wordMistakesMap[key]) {
        wordMistakesMap[key] = { word: ans.word, wrongStudentNames: [], totalCount: 0 };
      }
      wordMistakesMap[key].totalCount += 1;
      if (!ans.isCorrect && !wordMistakesMap[key].wrongStudentNames.includes(sub.studentName)) {
        wordMistakesMap[key].wrongStudentNames.push(sub.studentName);
      }
    });
  });

  const socialToasts = allSubs
    .filter(s => !currentStudentName || s.studentName !== currentStudentName)
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 10)
    .map(s => ({
      id: s.id,
      studentName: s.studentName,
      score: s.score,
      submittedAt: s.submittedAt,
      assignmentTitle: s.assignmentTitle || 'Bài tập Từ Vựng',
    }));

  const assignmentsMap = new Map(getAssignments(true).map(a => [a.id, a]));
  const studentStatsMap: Record<string, VocabGamificationStats['leaderboard'][number]> = {};
  assignmentSubs
    .filter(s => Number(s.durationMs || 0) > 0 && !s.isTeacherSynced)
    .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime())
    .forEach(sub => {
      const sName = sub.studentName;
      const assign = assignmentsMap.get(sub.assignmentId);
      const isPdf = Boolean(assign?.pdfUrl);
      if (!studentStatsMap[sName]) {
        studentStatsMap[sName] = {
          studentName: sName,
          topScore: sub.score,
          bestDurationMs: isPdf ? 9_999_999 : (sub.durationMs || 60_000),
          submissionCount: 1,
          initialScore: sub.score,
          latestScore: sub.score,
          improvement: 0,
        };
      } else {
        const st = studentStatsMap[sName];
        st.submissionCount += 1;
        st.latestScore = sub.score;
        if (sub.score > st.topScore) st.topScore = sub.score;
        if (!isPdf && sub.durationMs && (st.bestDurationMs === 9_999_999 || sub.durationMs < st.bestDurationMs)) {
          st.bestDurationMs = sub.durationMs;
        }
        st.improvement = st.latestScore - st.initialScore;
      }
    });

  return {
    ghosts,
    wordMistakesMap,
    socialToasts,
    leaderboard: Object.values(studentStatsMap),
  };
}

export async function fetchAssignmentLeaderboard(assignmentId: string): Promise<AssignmentLeaderboardResponse> {
  return bffFetch<AssignmentLeaderboardResponse>(
    `/api/assignments/${encodeURIComponent(assignmentId)}/leaderboard`
  );
}

export async function fetchClassAssignmentProgress(): Promise<ClassAssignmentProgressResponse> {
  return bffFetch<ClassAssignmentProgressResponse>('/api/assignments/class-progress');
}

export async function fetchClassLeaderboard(
  range: 'week' | 'month' | 'all' = 'week',
  refDate?: string
): Promise<ClassLeaderboardResponse> {
  const params = new URLSearchParams({ range });
  if (refDate) params.set('refDate', refDate);
  return bffFetch<ClassLeaderboardResponse>(`/api/gamification/class-leaderboard?${params.toString()}`);
}
