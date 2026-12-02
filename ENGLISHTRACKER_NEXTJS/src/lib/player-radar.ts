import type {
  Assignment,
  ClassLeaderboardPlayer,
  ClassLeaderboardResponse,
  Submission,
} from './types';
import type { VocabularyLeaderboard } from './vocab-review';

export interface PlayerRadarAxes {
  weeklyScore: number;
  avgScore: number;
  completionRate: number;
  speedScore: number;
  consistency: number;
}

export interface PlayerRadarProfile {
  studentId?: string;
  studentName: string;
  rank: number;
  weeklyScore: number;
  avgScore: number;
  completedAssignments: number;
  submissionCount: number;
  avgDurationMs: number;
  compositeScore: number;
  isKing: boolean;
  axes: PlayerRadarAxes;
}

export interface CompetitiveRadarSummary {
  players: PlayerRadarProfile[];
  king: PlayerRadarProfile | null;
  currentPlayer: PlayerRadarProfile | null;
  classAverage: PlayerRadarAxes;
}

export const RADAR_AXIS_META: readonly { key: keyof PlayerRadarAxes; label: string; shortLabel: string }[] = [
  { key: 'weeklyScore', label: 'Điểm Tuần', shortLabel: 'Tuần' },
  { key: 'avgScore', label: 'Điểm TB', shortLabel: 'Điểm TB' },
  { key: 'completionRate', label: 'Hoàn Thành', shortLabel: 'Hoàn thành' },
  { key: 'speedScore', label: 'Tốc Độ', shortLabel: 'Tốc độ' },
  { key: 'consistency', label: 'Chăm Chỉ', shortLabel: 'Chăm chỉ' },
];

function clamp100(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function normName(name?: string | null): string {
  return String(name || '').trim().toLowerCase();
}

const ZERO_AXES: PlayerRadarAxes = {
  weeklyScore: 0,
  avgScore: 0,
  completionRate: 0,
  speedScore: 0,
  consistency: 0,
};

export function buildClassAverageAxes(players: readonly PlayerRadarProfile[]): PlayerRadarAxes {
  if (!Array.isArray(players) || players.length === 0) return { ...ZERO_AXES };
  const active = players.filter((p) => p.submissionCount > 0 || p.weeklyScore > 0);
  if (active.length === 0) return { ...ZERO_AXES };

  const count = active.length;
  const sum = active.reduce(
    (acc, p) => ({
      weeklyScore: acc.weeklyScore + (p.axes?.weeklyScore ?? 0),
      avgScore: acc.avgScore + (p.axes?.avgScore ?? 0),
      completionRate: acc.completionRate + (p.axes?.completionRate ?? 0),
      speedScore: acc.speedScore + (p.axes?.speedScore ?? 0),
      consistency: acc.consistency + (p.axes?.consistency ?? 0),
    }),
    { ...ZERO_AXES }
  );

  return {
    weeklyScore: clamp100(sum.weeklyScore / count),
    avgScore: clamp100(sum.avgScore / count),
    completionRate: clamp100(sum.completionRate / count),
    speedScore: clamp100(sum.speedScore / count),
    consistency: clamp100(sum.consistency / count),
  };
}

export function buildCompetitiveRadarSummary(params: {
  leaderboard?: VocabularyLeaderboard | null;
  submissions: readonly Submission[];
  assignments: readonly Assignment[];
  studentNames?: readonly string[];
  currentStudentName?: string | null;
  currentStudentId?: string | null;
}): CompetitiveRadarSummary {
  const {
    leaderboard,
    submissions,
    assignments,
    studentNames = [],
    currentStudentName,
    currentStudentId,
  } = params;

  const visibleMainAssignments = assignments.filter(
    (a) => !a.isHidden && a.type !== 'repetition'
  );
  const totalMainAssignments = Math.max(1, visibleMainAssignments.length);

  // Valid submissions filter (same rule as StudentLeaderboardSection: ignore 0ms synthetic stubs unless teacher-synced)
  const validSubs = submissions.filter(
    (sub) => Boolean(sub.id) && (Number(sub.durationMs || 0) > 0 || Boolean(sub.isTeacherSynced))
  );

  // Collect distinct participants from leaderboard + studentNames + submissions + currentStudent
  const nameByNorm = new Map<string, { name: string; studentId?: string }>();
  const register = (rawName?: string | null, sid?: string) => {
    const clean = String(rawName || '').trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    const existing = nameByNorm.get(key);
    if (!existing) {
      nameByNorm.set(key, { name: clean, studentId: sid });
    } else if (!existing.studentId && sid) {
      existing.studentId = sid;
    }
  };

  for (const entry of leaderboard?.entries ?? []) {
    register(entry.name, entry.studentId);
  }
  for (const name of studentNames) {
    register(name);
  }
  for (const sub of validSubs) {
    register(sub.studentName, sub.studentId);
  }
  if (currentStudentName) {
    register(currentStudentName, currentStudentId ?? undefined);
  }

  if (nameByNorm.size === 0) {
    return {
      players: [],
      king: null,
      currentPlayer: null,
      classAverage: buildClassAverageAxes([]),
    };
  }

  const boardByNorm = new Map<string, { score: number; rank: number; studentId?: string }>();
  for (const entry of leaderboard?.entries ?? []) {
    boardByNorm.set(normName(entry.name), {
      score: Number(entry.score || 0),
      rank: Number(entry.rank || 0),
      studentId: entry.studentId,
    });
  }

  const maxWeekly = Math.max(
    100,
    ...(leaderboard?.entries ?? []).map((e) => Number(e.score || 0))
  );

  // Pre-aggregate per-student submission metrics
  interface RawStat {
    norm: string;
    name: string;
    studentId?: string;
    weeklyScore: number;
    boardRank: number;
    avgScore: number;
    completedCount: number;
    subCount: number;
    avgDurationMs: number;
  }

  const rawStats: RawStat[] = [];
  for (const [norm, info] of Array.from(nameByNorm.entries())) {
    const subs = validSubs.filter(
      (s) =>
        (info.studentId && s.studentId && s.studentId === info.studentId) ||
        normName(s.studentName) === norm
    );
    const subCount = subs.length;
    const avgScore =
      subCount > 0
        ? subs.reduce((sum, s) => sum + Number(s.score || 0), 0) / subCount
        : 0;
    const uniqueAssigns = new Set(subs.map((s) => s.assignmentId).filter(Boolean));
    const timedSubs = subs.filter((s) => Number(s.durationMs || 0) > 0);
    const avgDurationMs =
      timedSubs.length > 0
        ? timedSubs.reduce((sum, s) => sum + Number(s.durationMs || 0), 0) / timedSubs.length
        : 0;

    const board = boardByNorm.get(norm);
    rawStats.push({
      norm,
      name: info.name,
      studentId: info.studentId ?? board?.studentId,
      weeklyScore: board?.score ?? 0,
      boardRank: board?.rank ?? 0,
      avgScore,
      completedCount: uniqueAssigns.size,
      subCount,
      avgDurationMs,
    });
  }

  const maxSubCount = Math.max(1, ...rawStats.map((r) => r.subCount));
  const nonZeroDurations = rawStats.map((r) => r.avgDurationMs).filter((d) => d > 0);
  const fastestAvgMs = nonZeroDurations.length > 0 ? Math.min(...nonZeroDurations) : 0;

  const profiles: PlayerRadarProfile[] = rawStats.map((r) => {
    const weeklyAxis = clamp100((r.weeklyScore / maxWeekly) * 100);
    const avgAxis = clamp100(r.avgScore);
    const completionAxis = clamp100((r.completedCount / totalMainAssignments) * 100);
    const speedAxis =
      r.avgDurationMs > 0 && fastestAvgMs > 0
        ? clamp100((fastestAvgMs / r.avgDurationMs) * 100)
        : 0;
    const consistencyAxis = clamp100((r.subCount / maxSubCount) * 100);

    const compositeScore = Math.round(
      weeklyAxis * 0.35 +
        avgAxis * 0.25 +
        completionAxis * 0.2 +
        speedAxis * 0.1 +
        consistencyAxis * 0.1
    );

    return {
      studentId: r.studentId,
      studentName: r.name,
      rank: r.boardRank,
      weeklyScore: r.weeklyScore,
      avgScore: Math.round(r.avgScore),
      completedAssignments: r.completedCount,
      submissionCount: r.subCount,
      avgDurationMs: Math.round(r.avgDurationMs),
      compositeScore,
      isKing: false,
      axes: {
        weeklyScore: weeklyAxis,
        avgScore: avgAxis,
        completionRate: completionAxis,
        speedScore: speedAxis,
        consistency: consistencyAxis,
      },
    };
  });

  // Sort: weekly board rank > 0 first (ascending), then weeklyScore desc, then compositeScore desc
  profiles.sort((a, b) => {
    if (a.weeklyScore !== b.weeklyScore) return b.weeklyScore - a.weeklyScore;
    if (a.compositeScore !== b.compositeScore) return b.compositeScore - a.compositeScore;
    return a.studentName.localeCompare(b.studentName);
  });

  // Assign dense rank and mark King (only if King has > 0 weeklyScore or > 0 compositeScore)
  profiles.forEach((p, idx) => {
    p.rank = idx + 1;
  });

  const top = profiles[0];
  const king = top && (top.weeklyScore > 0 || top.compositeScore > 0) ? top : null;
  if (king) {
    king.isKing = true;
  }

  const curNorm = normName(currentStudentName);
  const currentPlayer =
    profiles.find(
      (p) =>
        (currentStudentId && p.studentId === currentStudentId) ||
        (curNorm && normName(p.studentName) === curNorm)
    ) ?? null;

  return {
    players: profiles,
    king,
    currentPlayer,
    classAverage: buildClassAverageAxes(profiles),
  };
}

function toPlayerRadarProfile(p: ClassLeaderboardPlayer): PlayerRadarProfile {
  return {
    studentId: p.studentId,
    studentName: p.studentName,
    rank: p.rank,
    weeklyScore: p.weeklyScore,
    avgScore: p.avgScore,
    completedAssignments: p.completedAssignments,
    submissionCount: p.submissionCount,
    avgDurationMs: p.avgDurationMs,
    compositeScore: p.compositeScore,
    isKing: p.isKing,
    axes: {
      weeklyScore: clamp100(p.axes?.weeklyScore ?? 0),
      avgScore: clamp100(p.axes?.avgScore ?? 0),
      completionRate: clamp100(p.axes?.completionRate ?? 0),
      speedScore: clamp100(p.axes?.speedScore ?? 0),
      consistency: clamp100(p.axes?.consistency ?? 0),
    },
  };
}

export function fromClassLeaderboardResponse(
  res: ClassLeaderboardResponse | null | undefined
): CompetitiveRadarSummary {
  if (!res) {
    return { players: [], king: null, currentPlayer: null, classAverage: { ...ZERO_AXES } };
  }
  const players = (res.players ?? []).map(toPlayerRadarProfile);
  const king = res.king
    ? (players.find((p) => p.studentId === res.king?.studentId) ?? toPlayerRadarProfile(res.king))
    : (players.find((p) => p.isKing) ?? null);
  const curSrc = res.currentPlayer ?? res.players?.find((p) => p.isCurrentPlayer) ?? null;
  const currentPlayer = curSrc
    ? (players.find((p) => p.studentId === curSrc.studentId) ?? toPlayerRadarProfile(curSrc))
    : null;
  const classAverage: PlayerRadarAxes = res.classAverageAxes
    ? {
        weeklyScore: clamp100(res.classAverageAxes.weeklyScore),
        avgScore: clamp100(res.classAverageAxes.avgScore),
        completionRate: clamp100(res.classAverageAxes.completionRate),
        speedScore: clamp100(res.classAverageAxes.speedScore),
        consistency: clamp100(res.classAverageAxes.consistency),
      }
    : buildClassAverageAxes(players);
  return { players, king, currentPlayer, classAverage };
}
