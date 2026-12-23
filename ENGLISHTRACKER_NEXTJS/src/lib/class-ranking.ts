import type { ClassLeaderboardPlayer, HonorBoard } from './types';

export type RankRange = 'week' | 'month' | 'all';

export const RANK_RANGES: readonly { id: RankRange; label: string; phrase: string }[] = [
  { id: 'week', label: 'Tuần này', phrase: 'tuần này' },
  { id: 'month', label: 'Tháng này', phrase: 'tháng này' },
  { id: 'all', label: 'Từ đầu', phrase: 'từ trước đến nay' },
];

export interface Standing {
  /** Null when the student has no scored work in the period. */
  rank: number | null;
  points: number;
  message: string;
  /** Share of the next student's points already earned, 0..1; null when there is nobody to catch. */
  progress: number | null;
}

/** Only students with scored work are ranked, so nobody is listed at the bottom with zero. */
export function rankedPlayers(players: readonly ClassLeaderboardPlayer[]): ClassLeaderboardPlayer[] {
  return players.filter((p) => p.submissionCount > 0).sort((a, b) => a.rank - b.rank);
}

/** Where the student stands and what the next place takes. */
export function describeStanding(ranked: readonly ClassLeaderboardPlayer[], phrase: string): Standing {
  const index = ranked.findIndex((p) => p.isCurrentPlayer);
  if (index < 0) {
    return { rank: null, points: 0, progress: null, message: `Bạn chưa có bài nào ${phrase}. Nộp một bài là có tên trên bảng.` };
  }
  const me = ranked[index];
  const points = me.weeklyScore;
  if (index === 0) {
    const second = ranked[1];
    if (!second) return { rank: 1, points, progress: null, message: 'Bạn là người đầu tiên lên bảng.' };
    const lead = points - second.weeklyScore;
    return {
      rank: 1, points, progress: null,
      message: lead > 0 ? `Bạn dẫn đầu, hơn ${second.studentName} ${lead} điểm.` : `Bạn dẫn đầu, bằng điểm với ${second.studentName}.`,
    };
  }
  const above = ranked[index - 1];
  const need = Math.max(0, above.weeklyScore - points) + 1;
  return {
    rank: me.rank, points,
    progress: above.weeklyScore > 0 ? Math.min(1, points / above.weeklyScore) : null,
    message: `Còn ${need} điểm nữa là vượt ${above.studentName}.`,
  };
}

export interface MyHonor {
  /** Best place (1..3) across all boards. */
  rank: number;
  /** Short label for the board of that best place, e.g. "Điểm số". */
  boardTitle: string;
}

/** Titles of the boards where this student is in the top 3. */
export function myHonorTitles(honors: readonly HonorBoard[] | undefined): string[] {
  return (honors ?? []).filter((b) => b.top.some((e) => e.me)).map((b) => b.title);
}

/** The student's best place across the boards, or null when not in any top 3. */
export function myBestHonor(honors: readonly HonorBoard[] | undefined): MyHonor | null {
  let best: MyHonor | null = null;
  for (const b of honors ?? []) {
    const mine = b.top.find((e) => e.me);
    if (mine && (!best || mine.rank < best.rank)) best = { rank: mine.rank, boardTitle: b.title };
  }
  return best;
}
