import {
  type AssignmentLeaderboardResponse,
  type Submission,
  getStudentColors,
} from '@/lib/local-store';
import { Trophy, Clock, Flag, Users } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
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
}: {
  submissions?: Submission[];
  leaderboard?: AssignmentLeaderboardResponse | null;
  currentStudentName?: string;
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

  if (rankedRows.length === 0 && syncedRows.length === 0) return null;

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-warning/15 border border-warning/30 flex items-center justify-center shrink-0">
            <Flag className="h-4 w-4 text-warning" />
          </div>
          <div>
            <CardTitle>Bảng xếp hạng tốc độ</CardTitle>
            <CardDescription>Điểm số và thời gian hoàn thành của học viên</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-5">
        {rankedRows.map((row, idx) => {
          const colors = getStudentColors(row.studentName);
          const isTop1 = idx === 0;
          const score = row.score;

          return (
            <div key={row.key} className={`space-y-2 rounded-lg p-2 -mx-2 ${row.isSelf ? 'bg-primary/10 border border-primary/30' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs text-muted-foreground tabular-nums w-5">
                    #{row.rank}
                  </span>
                  <span className="font-semibold text-sm text-foreground truncate">
                    {row.studentName}
                  </span>
                  {row.isSelf && <Badge variant="accent">bạn</Badge>}
                  {isTop1 && (
                    <Badge variant="warning">
                      <Trophy className="w-3 h-3" />
                      Hạng 1
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs tabular-nums">
                  <Badge variant={score >= 80 ? 'success' : score >= 50 ? 'warning' : 'danger'}>
                    {score}đ
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-muted-foreground font-mono">
                    <Clock className="w-3.5 h-3.5" />
                    {row.durationMs ? formatDurationCompact(row.durationMs) : '—'}
                  </span>
                  {(row.attemptCount ?? 0) > 0 && (
                    <span className="font-mono text-muted-foreground" title="Số lần đã làm bài này">
                      ×{row.attemptCount} lượt
                    </span>
                  )}
                </div>
              </div>

              <div className="relative h-10 bg-rail rounded-md border border-border overflow-hidden flex items-center">
                <div
                  className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                    isTop1 ? 'bg-warning/20 border-r border-warning/50' : 'bg-primary/20 border-r border-primary/50'
                  }`}
                  style={{ width: `${score}%` }}
                />

                <div
                  className="absolute top-1/2 -translate-y-1/2 transition-all duration-300 z-10"
                  style={{ left: `clamp(4px, calc(${score}% - 36px), calc(100% - 36px))` }}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border ${colors.bg} ${colors.text} ${
                      isTop1 ? 'border-warning' : colors.border
                    }`}
                  >
                    <MascotBadge name={row.studentName} size={24} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {syncedRows.length > 0 && (
          <div className="pt-3 border-t border-border space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đã đồng bộ bởi Giáo viên</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {syncedRows.map((row) => (
                <Badge key={row.key} variant={row.isSelf ? 'accent' : 'neutral'}>
                  {row.studentName} · {row.score}đ{row.isSelf ? ' (bạn)' : ''}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
