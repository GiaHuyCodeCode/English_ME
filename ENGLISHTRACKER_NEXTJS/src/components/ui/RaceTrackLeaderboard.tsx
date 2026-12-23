import {
  type AssignmentLeaderboardResponse,
  type Submission,
} from '@/lib/local-store';
import type { ReactNode } from 'react';
import { Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDurationCompact } from '@/lib/copy';
import { MascotBadge } from '@/components/ui/MascotBadge';

interface TrackRow {
  key: string;
  rank: number;
  studentName: string;
  avatar?: string;
  score: number;
  durationMs: number;
  isSelf: boolean;
  attemptCount?: number;
}

export function RaceTrackLeaderboard({
  submissions = [],
  leaderboard,
  currentStudentName,
  action,
}: {
  submissions?: Submission[];
  leaderboard?: AssignmentLeaderboardResponse | null;
  currentStudentName?: string;
  /** A control shown beside the title, e.g. the button that opens the full class board. */
  action?: ReactNode;
}) {
  const rankedRows: TrackRow[] = leaderboard
    ? leaderboard.entries.map((e) => ({
        key: `${e.rank}-${e.studentId || e.studentName}`,
        rank: e.rank,
        studentName: e.studentName,
        avatar: e.avatar,
        score: Math.max(0, Math.min(100, e.score)),
        durationMs: e.durationMs,
        isSelf: e.isSelf,
        attemptCount: e.attemptCount,
      }))
    : [...submissions]
        .filter((s) => !s.isTeacherSynced && Number(s.durationMs || 0) > 0)
        .sort((a, b) => (b.score !== a.score ? b.score - a.score : (a.durationMs || Infinity) - (b.durationMs || Infinity)))
        .map((sub, idx) => ({
          key: sub.id,
          rank: idx + 1,
          studentName: sub.studentName,
          score: Math.max(0, Math.min(100, sub.score)),
          durationMs: sub.durationMs || 0,
          isSelf: Boolean(currentStudentName && sub.studentName === currentStudentName),
          attemptCount: sub.attemptCount,
        }));

  const syncedRows: TrackRow[] = leaderboard
    ? leaderboard.syncedEntries.map((e, i) => ({
        key: `sync-${e.studentId || e.studentName}-${i}`,
        rank: 0,
        studentName: e.studentName,
        avatar: e.avatar,
        score: Math.max(0, Math.min(100, e.score)),
        durationMs: e.durationMs,
        isSelf: e.isSelf,
      }))
    : submissions
        .filter((s) => s.isTeacherSynced || !s.durationMs || Number(s.durationMs) <= 0)
        .map((sub) => ({
          key: `sync-${sub.id}`,
          rank: 0,
          studentName: sub.studentName,
          score: Math.max(0, Math.min(100, sub.score)),
          durationMs: 0,
          isSelf: Boolean(currentStudentName && sub.studentName === currentStudentName),
        }));

  if (rankedRows.length === 0 && syncedRows.length === 0) return action ? <div className="flex justify-end">{action}</div> : null;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">Bảng xếp hạng tốc độ</h2>
          <p className="text-sm text-secondary-foreground">Điểm cao đứng trước, bằng điểm thì ai nhanh hơn đứng trước.</p>
        </div>
        {action}
      </div>

      {rankedRows.length > 0 && (
        <ol className="overflow-hidden rounded-md border border-border">
          {rankedRows.map((row) => (
            <li
              key={row.key}
              className={`flex items-center gap-3 border-b border-border px-3 py-2.5 last:border-0 sm:px-4 ${row.isSelf ? 'bg-warning/10' : ''}`}
            >
              <span className="flex w-6 shrink-0 justify-center text-sm font-semibold tabular-nums text-secondary-foreground">
                {row.rank === 1 ? <Trophy size={18} className="text-warning" role="img" aria-label="Hạng 1" /> : <><span className="sr-only">Hạng </span>{row.rank}</>}
              </span>
              <MascotBadge name={row.studentName} size={32} />
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-semibold text-foreground">{row.studentName}{row.isSelf && ' (bạn)'}</p>
                {(row.attemptCount ?? 0) > 0 && (
                  <p className="text-xs tabular-nums text-muted-foreground">Đã làm {row.attemptCount} lượt</p>
                )}
              </div>
              <span className="shrink-0 text-right text-sm tabular-nums sm:flex sm:items-baseline sm:gap-6">
                <strong className="block text-base">{row.score} điểm</strong>
                <span className="block text-secondary-foreground sm:min-w-[7.5rem]">{formatDurationCompact(row.durationMs)}</span>
              </span>
            </li>
          ))}
        </ol>
      )}

      {syncedRows.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-secondary-foreground">Đã đồng bộ bởi giáo viên</h3>
          <div className="flex flex-wrap gap-2">
            {syncedRows.map((row) => (
              <Badge key={row.key} variant={row.isSelf ? 'accent' : 'neutral'}>
                {row.studentName} · {row.score}đ{row.isSelf ? ' (bạn)' : ''}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
