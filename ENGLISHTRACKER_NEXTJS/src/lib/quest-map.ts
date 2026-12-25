import { Assignment, LessonKind, Submission, WritingEssay } from './types';
import { parseBoolean } from './domain-utils';
import { formatDDMMYYYY, parseCustomDate, toLocalDateString } from './utils';
import { lessonKind } from './writing-grade';

export type GameTemplate = 'battle' | 'sound' | 'chest';
export type QuestNodeStatus = 'locked' | 'unlocked' | 'cleared';

export interface QuestWorldTheme {
  id: string;
  name: string;
  subtitle: string;
  skyFrom: string;
  skyTo: string;
  groundColor: string;
  pathColor: string;
  accentHex: string;
  badgeBg: string;
  badgeText: string;
}

export const WORLD_THEMES: QuestWorldTheme[] = [
  {
    id: 'meadow',
    name: 'Đồng Cỏ Khởi Đầu',
    subtitle: 'Làm quen từ vựng & những thử thách đầu tiên',
    skyFrom: '#0ea5e9',
    skyTo: '#38bdf8',
    groundColor: '#10b981',
    pathColor: '#fde68a',
    accentHex: '#f59e0b',
    badgeBg: 'bg-emerald-500',
    badgeText: 'text-white',
  },
  {
    id: 'forest',
    name: 'Rừng Cổ Ngữ',
    subtitle: 'Khám phá ngữ pháp & câu chuyện bí ẩn',
    skyFrom: '#0d9488',
    skyTo: '#2dd4bf',
    groundColor: '#059669',
    pathColor: '#fed7aa',
    accentHex: '#14b8a6',
    badgeBg: 'bg-teal-600',
    badgeText: 'text-white',
  },
  {
    id: 'canyon',
    name: 'Thung Lũng Âm Vang',
    subtitle: 'Giải mã tín hiệu nghe chép & luyện giọng',
    skyFrom: '#ea580c',
    skyTo: '#fb923c',
    groundColor: '#d97706',
    pathColor: '#fef3c7',
    accentHex: '#f97316',
    badgeBg: 'bg-orange-500',
    badgeText: 'text-white',
  },
  {
    id: 'frost',
    name: 'Đỉnh Tuyết Tri Thức',
    subtitle: 'Thử thách tốc độ & phản xạ ngôn ngữ',
    skyFrom: '#2563eb',
    skyTo: '#60a5fa',
    groundColor: '#0284c7',
    pathColor: '#e0f2fe',
    accentHex: '#38bdf8',
    badgeBg: 'bg-sky-600',
    badgeText: 'text-white',
  },
  {
    id: 'citadel',
    name: 'Thành Cổ Rồng',
    subtitle: 'Chinh phục Boss cuối và giành cúp vàng',
    skyFrom: '#6d28d9',
    skyTo: '#a855f7',
    groundColor: '#4c1d95',
    pathColor: '#f5d0fe',
    accentHex: '#c084fc',
    badgeBg: 'bg-purple-600',
    badgeText: 'text-white',
  },
];

export interface QuestNode {
  assignment: Assignment;
  index: number;
  globalOrder: number;
  worldIndex: number;
  status: QuestNodeStatus;
  bestScore: number | null;
  stars: 0 | 1 | 2 | 3;
  isBoss: boolean;
  template: GameTemplate;
  templateLabel: string;
  href: string;
  passThreshold: number;
}

export interface QuestWorld {
  index: number;
  theme: QuestWorldTheme;
  nodes: QuestNode[];
  clearedCount: number;
  starsEarned: number;
  maxStars: number;
}

const GAME_ROOMS: Record<LessonKind, { template: GameTemplate; label: string }> = {
  multiple_choice: { template: 'battle', label: 'Tủ Chìa Khóa' },
  vocab_context: { template: 'battle', label: 'Trang Sách Thất Lạc' },
  rewrite_vocab: { template: 'battle', label: 'Bàn Biên Tập' },
  free_speaking: { template: 'sound', label: 'Bục Phát Biểu' },
  grammar_lesson: { template: 'battle', label: 'Bàn Ngữ Pháp' },
  vocabulary: { template: 'battle', label: 'Kệ Thẻ Từ' },
  repetition: { template: 'chest', label: 'Trạm Ôn Lặp Lại' },
  grammar: { template: 'chest', label: 'Bàn Tư Liệu' },
  dictation: { template: 'sound', label: 'Trạm Giải Mã' },
  shadowing: { template: 'sound', label: 'Buồng Vọng Âm' },
};

export function getGameTemplate(type: LessonKind): { template: GameTemplate; label: string } {
  return GAME_ROOMS[type] ?? GAME_ROOMS.rewrite_vocab;
}

/** Id prefix of the mission card for a student's own spaced-repetition review (personal SRS mode). */
export const PERSONAL_SR_PREFIX = 'personal-sr:';

export function getQuestHref(assignment: Assignment): string {
  if (assignment.id.startsWith(PERSONAL_SR_PREFIX)) return '/student/vocabulary';
  if (assignment.type === 'dictation') return `/student/dictation/${assignment.id}`;
  if (assignment.type === 'shadowing') return `/student/shadowing/${assignment.id}`;
  return `/student/assignments/${assignment.id}`;
}

export function getPracticeHref(assignment: Assignment): string {
  if (assignment.type === 'vocabulary' && assignment.vocabCards?.length) {
    return `/student/lessons/${assignment.id}`;
  }
  return `${getQuestHref(assignment)}?practice=true`;
}

export function calculateStars(score: number | null, passThreshold = 70): 0 | 1 | 2 | 3 {
  if (score === null || !Number.isFinite(score)) return 0;
  const safe = Math.max(0, Math.min(100, score));
  if (safe >= 95) return 3;
  if (safe >= 85) return 2;
  if (safe >= passThreshold) return 1;
  return 0;
}

/** The score that earns the next star, or null when all three are lit. */
export function nextStarScore(score: number, passThreshold = 70): number | null {
  const stars = calculateStars(score, passThreshold);
  return [passThreshold, 85, 95].sort((a, b) => a - b).find((mark) => mark > score && calculateStars(mark, passThreshold) > stars) ?? null;
}

function safeTimestamp(dateStr?: string): number {
  if (!dateStr) return 0;
  const parsed = parseCustomDate(dateStr);
  const ms = parsed.getTime();
  return Number.isFinite(ms) ? ms : 0;
}

function resolveReferenceDate(now?: Date | number): Date {
  return now instanceof Date && !isNaN(now.getTime()) ? now : new Date();
}

export function isAssignmentVisibleToStudent(a: Assignment, now: Date | number = new Date()): boolean {
  if (!a || !a.id) return false;
  if (parseBoolean(a.isHidden)) return false;
  if (!a.createdAt) return true;
  const refDate = resolveReferenceDate(now);
  const todayStr = toLocalDateString(refDate);
  const createdStr = toLocalDateString(parseCustomDate(a.createdAt));
  return createdStr <= todayStr;
}

export function isFutureAssignment(a: Assignment, now: Date | number = new Date()): boolean {
  if (!a || !a.createdAt) return false;
  const refDate = resolveReferenceDate(now);
  const todayStr = toLocalDateString(refDate);
  const createdStr = toLocalDateString(parseCustomDate(a.createdAt));
  return createdStr > todayStr;
}

export type DueDateBadgeTone = 'overdue' | 'today' | 'upcoming' | 'assigned';

export interface DueDateBadge {
  label: string;
  tone: DueDateBadgeTone;
}

export function getDueDateBadge(a: Assignment, now: Date | number = new Date()): DueDateBadge {
  const refDate = resolveReferenceDate(now);
  const todayStr = toLocalDateString(refDate);
  if (a?.dueDate) {
    const dueDate = parseCustomDate(a.dueDate);
    const dueStr = toLocalDateString(dueDate);
    const ddmm = formatDDMMYYYY(dueDate).slice(0, 5);
    if (dueStr < todayStr) return { label: `Quá hạn ${ddmm}`, tone: 'overdue' };
    if (dueStr === todayStr) return { label: 'Hạn hôm nay', tone: 'today' };
    return { label: `Hạn ${ddmm}`, tone: 'upcoming' };
  }
  if (a?.createdAt) {
    const ddmm = formatDDMMYYYY(parseCustomDate(a.createdAt)).slice(0, 5);
    return { label: `Giao ${ddmm}`, tone: 'assigned' };
  }
  return { label: 'Mới giao', tone: 'assigned' };
}

function extractSentenceCount(a: Assignment): number {
  if (Array.isArray(a.sentences) && a.sentences.length > 0) return a.sentences.length;
  if (Array.isArray(a.passage)) return (a.passage as unknown[]).length;
  if (typeof a.passage === 'string' && a.passage.trim()) {
    try {
      const parsed = JSON.parse(a.passage);
      if (Array.isArray(parsed)) return parsed.length;
    } catch {}
  }
  return 0;
}

export function countAssignmentItems(a: Assignment): {
  count: number;
  unit: 'từ' | 'câu' | 'bài' | 'tài liệu';
  label: string;
} {
  let count = 0;
  let unit: 'từ' | 'câu' | 'bài' | 'tài liệu' = 'câu';
  switch (a.type) {
    case 'vocabulary':
      count = a.vocabCards?.length || 0;
      unit = 'từ';
      break;
    case 'repetition':
      count = a.vocabCards?.length || a.keywords?.length || 0;
      unit = 'từ';
      break;
    case 'rewrite_vocab':
      if (a.questions?.length) {
        count = a.questions.length;
        unit = a.questions.some((q) => q.essay) ? 'bài' : 'câu';
        break;
      }
      count = a.keywords?.length || 0;
      unit = 'từ';
      break;
    case 'vocab_context':
      count = a.keywords?.length || 0;
      unit = 'từ';
      break;
    case 'multiple_choice':
      count = a.questions?.length || 0;
      unit = 'câu';
      break;
    case 'dictation':
    case 'shadowing':
      count = extractSentenceCount(a);
      unit = 'câu';
      break;
    case 'grammar':
      count = 1;
      unit = 'tài liệu';
      break;
    default:
      count = 0;
      unit = 'câu';
  }
  return { count, unit, label: `${count} ${unit}` };
}

const essayMinutes = (essay: WritingEssay) => (essay.speak ? ((essay.prepare ?? 0) + essay.speak) / 60 : essay.minutes || 5);

export function estimateDurationMinutes(a: Assignment): number {
  const { count } = countAssignmentItems(a);
  switch (a.type) {
    case 'vocabulary':
    case 'repetition':
    case 'multiple_choice':
    case 'vocab_context':
      return Math.max(1, Math.round(count * 0.5));
    case 'dictation':
    case 'shadowing':
      return Math.max(1, count);
    case 'rewrite_vocab':
      return a.questions?.length ? Math.ceil(a.questions.reduce((sum, q) => sum + (q.essay ? essayMinutes(q.essay) : 1), 0)) : 5;
    case 'grammar':
      return 8;
    default:
      return 5;
  }
}

export type MissionStatus = 'new' | 'in_progress' | 'done';
export type MissionStatusLabel = 'Mới' | 'Đang dở' | 'Xong';

export const MISSION_STATUS_LABELS: Record<MissionStatus, MissionStatusLabel> = {
  new: 'Mới',
  in_progress: 'Đang dở',
  done: 'Xong',
};

export function getMissionStatus(hasSubmission: boolean, hasDraft: boolean): MissionStatus {
  if (hasSubmission) return 'done';
  if (hasDraft) return 'in_progress';
  return 'new';
}

export function getMissionStatusLabel(
  statusOrHasSubmission: MissionStatus | boolean,
  hasDraft = false
): MissionStatusLabel {
  const status =
    typeof statusOrHasSubmission === 'string'
      ? statusOrHasSubmission
      : getMissionStatus(statusOrHasSubmission, hasDraft);
  return MISSION_STATUS_LABELS[status];
}

function isValidSubmissionForProgress(sub: Submission): boolean {
  if (!sub || !sub.id) return false;
  const detailsStr =
    typeof sub.details === 'string' ? sub.details : JSON.stringify(sub.details || {});
  const isTeacherSynced =
    Boolean(sub.isTeacherSynced) ||
    detailsStr.includes('isTeacherSynced') ||
    detailsStr.includes('manual_selected_students') ||
    detailsStr.includes('Đồng bộ bài tập');
  if (isTeacherSynced) return true;
  if (sub.assignmentType === 'repetition' && (!sub.durationMs || Number(sub.durationMs) === 0)) {
    return false;
  }
  return true;
}

export function buildQuestMap(
  assignments: Assignment[],
  submissions: Submission[],
  studentName?: string | null
): {
  worlds: QuestWorld[];
  nodes: QuestNode[];
  sideQuests: Assignment[];
  totalStars: number;
  maxStars: number;
  clearedCount: number;
  currentNodeId: string | null;
} {
  // Deduplicate assignments safely by ID
  const seenIds = new Set<string>();
  const visible = (assignments || []).filter((a) => {
    if (!isAssignmentVisibleToStudent(a)) return false;
    const key = String(a.id).trim();
    if (!key || seenIds.has(key)) return false;
    seenIds.add(key);
    return true;
  });

  // Side quests: spaced repetition decks stay accessible without blocking main path
  const sideQuests = visible
    .filter((a) => a.type === 'repetition')
    .sort((a, b) => safeTimestamp(b.createdAt) - safeTimestamp(a.createdAt));

  // Main quest path: chronological order so new lessons extend the frontier
  const mainAssignments = visible
    .filter((a) => a.type !== 'repetition')
    .sort((a, b) => {
      const diff = safeTimestamp(a.createdAt) - safeTimestamp(b.createdAt);
      return diff !== 0 ? diff : String(a.title || '').localeCompare(String(b.title || ''));
    });

  const normStudent = studentName ? studentName.trim().toLowerCase() : '';
  const bestScoreById = new Map<string, number>();
  const bestScoreByTitle = new Map<string, number>();

  if (normStudent && Array.isArray(submissions)) {
    submissions.forEach((sub) => {
      if (!isValidSubmissionForProgress(sub)) return;
      const subStudent = (sub.studentName || '').trim().toLowerCase();
      if (subStudent !== normStudent) return;
      const rawScore = Number(sub.score);
      if (!Number.isFinite(rawScore)) return;
      const clampedScore = Math.max(0, Math.min(100, Math.round(rawScore)));

      if (sub.assignmentId) {
        const idKey = String(sub.assignmentId).trim();
        const prev = bestScoreById.get(idKey);
        if (prev === undefined || clampedScore > prev) {
          bestScoreById.set(idKey, clampedScore);
        }
      }
      if (sub.assignmentTitle) {
        const titleKey = String(sub.assignmentTitle).trim().toLowerCase();
        const prevT = bestScoreByTitle.get(titleKey);
        if (prevT === undefined || clampedScore > prevT) {
          bestScoreByTitle.set(titleKey, clampedScore);
        }
      }
    });
  }

  const NODES_PER_WORLD = 5;
  const passThreshold = 70;
  let previousPassed = true;
  let currentNodeId: string | null = null;

  const nodes: QuestNode[] = mainAssignments.map((assignment, idx) => {
    const idKey = String(assignment.id).trim();
    const titleKey = String(assignment.title || '').trim().toLowerCase();
    const bestScore = bestScoreById.has(idKey)
      ? bestScoreById.get(idKey)!
      : bestScoreByTitle.has(titleKey)
        ? bestScoreByTitle.get(titleKey)!
        : null;

    const stars = calculateStars(bestScore, passThreshold);
    const hasCleared = bestScore !== null && bestScore >= passThreshold;

    let status: QuestNodeStatus = 'locked';
    if (hasCleared) {
      status = 'cleared';
    } else if (previousPassed) {
      status = 'unlocked';
      if (!currentNodeId) currentNodeId = assignment.id;
    }

    previousPassed = hasCleared;

    const worldIndex = Math.floor(idx / NODES_PER_WORLD);
    const posInWorld = idx % NODES_PER_WORLD;
    const isLastInWorld =
      posInWorld === NODES_PER_WORLD - 1 ||
      (idx === mainAssignments.length - 1 && mainAssignments.length >= 3);
    const { template, label } = getGameTemplate(lessonKind(assignment));

    return {
      assignment,
      index: posInWorld,
      globalOrder: idx + 1,
      worldIndex,
      status,
      bestScore,
      stars,
      isBoss: isLastInWorld,
      template,
      templateLabel: label,
      href: getQuestHref(assignment),
      passThreshold,
    };
  });

  if (!currentNodeId && nodes.length > 0) {
    currentNodeId = nodes[nodes.length - 1].assignment.id;
  }

  const worldsMap = new Map<number, QuestNode[]>();
  nodes.forEach((n) => {
    const list = worldsMap.get(n.worldIndex) || [];
    list.push(n);
    worldsMap.set(n.worldIndex, list);
  });

  const worlds: QuestWorld[] = Array.from(worldsMap.entries()).map(([wIdx, wNodes]) => {
    const theme = WORLD_THEMES[wIdx % WORLD_THEMES.length];
    const clearedCount = wNodes.filter((n) => n.status === 'cleared').length;
    const starsEarned = wNodes.reduce((sum, n) => sum + n.stars, 0);
    return {
      index: wIdx,
      theme,
      nodes: wNodes,
      clearedCount,
      starsEarned,
      maxStars: wNodes.length * 3,
    };
  });

  const totalStars = nodes.reduce((s, n) => s + n.stars, 0);
  const clearedCount = nodes.filter((n) => n.status === 'cleared').length;

  return {
    worlds,
    nodes,
    sideQuests,
    totalStars,
    maxStars: nodes.length * 3,
    clearedCount,
    currentNodeId,
  };
}
