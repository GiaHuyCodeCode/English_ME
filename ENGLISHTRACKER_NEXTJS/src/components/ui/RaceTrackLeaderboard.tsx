import { Submission, getStudentAvatar, getStudentColors } from '@/lib/local-store';
import { Trophy, Clock, Flag } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDurationCompact } from '@/lib/copy';

export function RaceTrackLeaderboard({ submissions }: { submissions: Submission[] }) {
  if (!submissions || submissions.length === 0) return null;

  const sorted = [...submissions].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const durA = a.durationMs || Infinity;
    const durB = b.durationMs || Infinity;
    return durA - durB;
  });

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
        {sorted.map((sub, idx) => {
          const colors = getStudentColors(sub.studentName);
          const initials = getStudentAvatar(sub.studentName);
          const isTop1 = idx === 0;
          const score = Math.max(0, Math.min(100, sub.score));

          return (
            <div key={sub.id} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs text-muted-foreground tabular-nums w-5">
                    #{idx + 1}
                  </span>
                  <span className="font-semibold text-sm text-foreground truncate">
                    {sub.studentName}
                  </span>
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
                    {sub.durationMs ? formatDurationCompact(sub.durationMs) : '—'}
                  </span>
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
                    {initials}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
