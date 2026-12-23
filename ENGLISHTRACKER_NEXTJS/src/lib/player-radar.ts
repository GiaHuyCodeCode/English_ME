import type {
  ClassLeaderboardPlayer,
  ClassLeaderboardResponse,
} from './types';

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
  { key: 'weeklyScore', label: 'Tổng điểm', shortLabel: 'Tổng điểm' },
  { key: 'avgScore', label: 'Điểm TB', shortLabel: 'Điểm TB' },
  { key: 'completionRate', label: 'Hoàn Thành', shortLabel: 'Hoàn thành' },
  { key: 'speedScore', label: 'Tốc Độ', shortLabel: 'Tốc độ' },
  { key: 'consistency', label: 'Chăm Chỉ', shortLabel: 'Chăm chỉ' },
];

function clamp100(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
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
