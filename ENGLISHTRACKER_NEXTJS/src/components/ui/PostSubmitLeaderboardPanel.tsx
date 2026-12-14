'use client';

import { useCallback, useEffect, useId, useState } from 'react';
import { Crown, Clock, RefreshCw, Sparkles, Trophy, Users, X } from 'lucide-react';
import {
  fetchAssignmentLeaderboard,
  getStudentColors,
  type AssignmentLeaderboardEntry,
  type AssignmentLeaderboardResponse,
  type Submission,
} from '@/lib/local-store';
import { formatDurationCompact } from '@/lib/copy';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { MascotBadge } from '@/components/ui/MascotBadge';

export interface PostSubmitLeaderboardPanelProps {
  open: boolean;
  onClose: () => void;
  assignmentId: string;
  assignmentTitle?: string;
  submission?: Submission | null;
  isPractice?: boolean;
  refreshKey?: number | string;
}

function formatShortSec(ms?: number): string {
  if (!ms || ms <= 0) return '0s';
  const totalSec = Math.max(1, Math.round(ms / 1000));
  if (totalSec < 60) return `${totalSec}s`;
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}m${s.toString().padStart(2, '0')}s`;
}

function PodiumSlot({ entry, place }: { entry: AssignmentLeaderboardEntry; place: 1 | 2 | 3 }) {
  const colors = getStudentColors(entry.studentName);
  const isFirst = place === 1;
  return (
    <div
      className={cn(
        'flex flex-col items-center text-center rounded-lg border p-3 transition-colors',
        isFirst
          ? 'bg-warning/15 border-warning/60 sm:-mt-2 shadow-sm'
          : 'bg-rail border-border',
        entry.isSelf && 'ring-2 ring-primary/60'
      )}
    >
      <div className="flex items-center gap-1 text-xs font-mono font-bold mb-1.5">
        {isFirst && <Crown className="h-4 w-4 text-warning" aria-hidden="true" />}
        <span className={isFirst ? 'text-warning' : 'text-secondary-foreground'}>#{place}</span>
      </div>
      <div
        className={cn(
          'w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold mb-1.5',
          colors.bg,
          colors.text,
          isFirst ? 'border-warning' : colors.border
        )}
      >
        <MascotBadge name={entry.studentName} size={32} />
      </div>
      <p className="text-xs sm:text-sm font-semibold text-foreground truncate max-w-full">
        {entry.studentName}
      </p>
      {entry.isSelf && (
        <Badge variant="accent" className="mt-1 text-[11px]">bạn</Badge>
      )}
      <p className="mt-1 text-xs font-mono tabular-nums text-foreground font-semibold">
        {entry.score}đ · {formatShortSec(entry.durationMs)}
      </p>
      {(entry.attemptCount ?? 0) > 0 && (
        <p className="text-[11px] text-muted-foreground tabular-nums">{entry.attemptCount} lượt làm</p>
      )}
    </div>
  );
}

export function PostSubmitLeaderboardPanel({
  open,
  onClose,
  assignmentId,
  assignmentTitle,
  submission,
  isPractice = false,
  refreshKey,
}: PostSubmitLeaderboardPanelProps) {
  const titleId = useId();
  const [data, setData] = useState<AssignmentLeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const loadLeaderboard = useCallback(async () => {
    if (!assignmentId || isPractice) return;
    setLoading(true);
    setError(false);
    try {
      const res = await fetchAssignmentLeaderboard(assignmentId);
      setData(res);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [assignmentId, isPractice]);

  useEffect(() => {
    if (open && !isPractice) {
      void loadLeaderboard();
    }
  }, [open, isPractice, refreshKey, loadLeaderboard]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const entries = data?.entries ?? [];
  const syncedEntries = data?.syncedEntries ?? [];
  const selfEntry = entries.find((e) => e.isSelf);
  const selfSynced = syncedEntries.find((e) => e.isSelf);
  const totalCount = data?.totalParticipants || entries.length;
  const top3 = entries.slice(0, 3);
  const podiumOrder = top3.length === 3 ? [top3[1], top3[0], top3[2]] : top3;
  const keptBest = submission?.attemptOutcome === 'KEPT_BEST';
  const attemptScore = submission?.lastAttemptScore ?? submission?.score ?? 0;
  const attemptDuration = submission?.lastAttemptDurationMs ?? submission?.durationMs ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-2xl rounded-xl bg-surface border border-border-strong shadow-overlay overflow-hidden text-foreground"
      >
        <div className="flex items-start justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-border bg-rail">
          <div className="min-w-0">
            <p className="text-xs font-medium text-primary flex items-center gap-1.5">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              Bảng xếp hạng sau bài làm
            </p>
            <h2 id={titleId} className="text-base sm:text-lg font-bold text-foreground truncate">
              {data?.assignmentTitle || assignmentTitle || 'Kết quả xếp hạng'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng xếp hạng"
            className="min-h-[44px] min-w-[44px] -mr-1 -mt-1 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-elevated cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 max-h-[75dvh] overflow-y-auto space-y-4">
          {keptBest && (
            <div role="status" className="rounded-lg border border-warning/40 bg-warning/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-foreground flex items-start gap-2">
              <Sparkles className="h-4 w-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Đã lưu lượt làm ({attemptScore}đ · {formatShortSec(attemptDuration)}) — kỷ lục tốt nhất của bạn vẫn được giữ
              </span>
            </div>
          )}

          {loading ? (
            <p role="status" className="py-8 text-center text-sm text-muted-foreground">Đang tải bảng xếp hạng lớp…</p>
          ) : error ? (
            <div role="alert" className="rounded-lg border border-destructive/35 bg-destructive/10 p-4 text-center space-y-2">
              <p className="text-sm text-destructive font-medium">Chưa tải được bảng xếp hạng lúc này.</p>
              <Button type="button" variant="outline" size="sm" onClick={() => void loadLeaderboard()} className="min-h-[44px]">
                <RefreshCw className="h-4 w-4" /> Thử lại
              </Button>
            </div>
          ) : (
            <>
              <div className="rounded-lg border border-border-strong bg-rail p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                {selfEntry ? (
                  <>
                    <div>
                      <p className="text-xs text-muted-foreground">Thứ hạng của bạn</p>
                      <p className="text-3xl font-extrabold font-mono tabular-nums text-primary">
                        #{selfEntry.rank} <span className="text-base font-semibold text-muted-foreground">/ {totalCount}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-mono tabular-nums">
                      <Badge variant="success">{selfEntry.score}đ</Badge>
                      <span className="inline-flex items-center gap-1 text-secondary-foreground">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatDurationCompact(selfEntry.durationMs)}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="text-sm font-medium text-secondary-foreground">
                    {selfSynced
                      ? 'Lượt của bạn được đồng bộ bởi Giáo viên nên chưa xếp hạng tốc độ.'
                      : 'Chưa có lượt xếp hạng tốc độ cho bài này.'}
                  </p>
                )}
              </div>

              {podiumOrder.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bục vinh danh Top 3</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                    {podiumOrder.map((entry) => (
                      <PodiumSlot key={entry.studentId || entry.studentName} entry={entry} place={entry.rank as 1 | 2 | 3} />
                    ))}
                  </div>
                </div>
              )}

              {entries.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Danh sách xếp hạng</h3>
                  <ul className="divide-y divide-border rounded-lg border border-border overflow-hidden">
                    {entries.map((entry) => (
                      <li
                        key={`${entry.rank}-${entry.studentId || entry.studentName}`}
                        className={cn(
                          'flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm',
                          entry.isSelf ? 'bg-primary/15 font-semibold' : 'bg-surface'
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono text-xs tabular-nums w-6 text-muted-foreground">#{entry.rank}</span>
                          <span className="truncate text-foreground">{entry.studentName}</span>
                          {entry.isSelf && <Badge variant="accent">bạn</Badge>}
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0 font-mono text-xs tabular-nums">
                          <span className="font-semibold text-foreground">{entry.score}đ</span>
                          <span className="text-muted-foreground">{formatShortSec(entry.durationMs)}</span>
                          {(entry.attemptCount ?? 0) > 0 && (
                            <span className="text-muted-foreground" title="Số lần đã làm bài này">
                              ×{entry.attemptCount}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {syncedEntries.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-border">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Đã đồng bộ bởi Giáo viên (không tranh Top 3 tốc độ)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {syncedEntries.map((entry) => (
                      <Badge key={entry.studentId || entry.studentName} variant={entry.isSelf ? 'accent' : 'neutral'}>
                        {entry.studentName} · {entry.score}đ{entry.isSelf ? ' (bạn)' : ''}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-4 sm:px-5 py-3.5 border-t border-border bg-rail flex items-center justify-end">
          <Button type="button" onClick={onClose} className="w-full sm:w-auto min-h-[44px]">
            Xem chi tiết bài làm
          </Button>
        </div>
      </div>
    </div>
  );
}
