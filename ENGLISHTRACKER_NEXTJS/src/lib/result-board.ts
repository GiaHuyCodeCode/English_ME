import type { AssignmentLeaderboardEntry } from './types';

/** What it takes to climb one place, or how far ahead the student is. Pure so the wording can be tested. */
export function rankGapMessage(entries: readonly AssignmentLeaderboardEntry[], self: AssignmentLeaderboardEntry | undefined): string | null {
  if (!self || entries.length < 2) return null;
  if (self.rank === 1) {
    const second = entries.find((e) => e.rank === 2);
    if (!second) return null;
    const lead = self.score - second.score;
    return lead > 0 ? `Bạn dẫn đầu, hơn ${second.studentName} ${lead} điểm.` : `Bạn dẫn đầu nhờ nhanh hơn ${second.studentName}.`;
  }
  const above = entries.find((e) => e.rank === self.rank - 1);
  if (!above) return null;
  const diff = above.score - self.score;
  if (diff > 0) return `Còn ${diff} điểm nữa là vượt ${above.studentName}.`;
  const faster = Math.max(1, Math.ceil((self.durationMs - above.durationMs) / 1000));
  return `Bằng điểm với ${above.studentName}. Làm nhanh hơn ${faster} giây là vượt.`;
}
