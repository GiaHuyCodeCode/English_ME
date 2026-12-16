'use client';

import { useCallback, useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { CircleCheck, CircleX, Coins, Crown, Home, RefreshCw, ShieldCheck, Sparkles, TrendingUp, Trophy, Users, X } from 'lucide-react';
import {
  fetchAssignmentLeaderboard,
  type AssignmentLeaderboardEntry,
  type AssignmentLeaderboardResponse,
  type Submission,
} from '@/lib/local-store';
import { getScoreVerdict } from '@/lib/copy';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { rankGapMessage, summarizeWords } from '@/lib/result-board';
import { MascotBadge } from '@/components/ui/MascotBadge';

export interface PostSubmitLeaderboardPanelProps {
  open: boolean;
  onClose: () => void;
  assignmentId: string;
  assignmentTitle?: string;
  submission?: Submission | null;
  isPractice?: boolean;
  refreshKey?: number | string;
  /** Starts the lesson again; the board then closes. */
  onRetry?: () => void;
}

function formatShortSec(ms?: number): string {
  if (!ms || ms <= 0) return '0s';
  const totalSec = Math.max(1, Math.round(ms / 1000));
  if (totalSec < 60) return `${totalSec}s`;
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}m${s.toString().padStart(2, '0')}s`;
}

const VERDICT_TEXT: Record<string, string> = {
  success: 'text-success',
  accent: 'text-primary',
  warning: 'text-warning',
  danger: 'text-destructive',
};

/** Podium: the winner stands on the tallest step, so rank reads from shape before it reads from text. */
function PodiumStep({ entry, place }: { entry: AssignmentLeaderboardEntry; place: 1 | 2 | 3 }) {
  const height = place === 1 ? 'h-24' : place === 2 ? 'h-16' : 'h-12';
  return (
    <li className="flex min-w-0 flex-1 flex-col items-center justify-end">
      <div className="relative mb-1.5">
        {place === 1 && <Crown className="absolute -top-4 left-1/2 h-4 w-4 -translate-x-1/2 text-warning" aria-hidden="true" />}
        <MascotBadge name={entry.studentName} size={place === 1 ? 44 : 36} />
      </div>
      <p className={cn('max-w-full truncate text-sm font-semibold', entry.isSelf ? 'text-primary' : 'text-foreground')}>
        {entry.studentName}{entry.isSelf ? ' (bạn)' : ''}
      </p>
      <p className="mb-1.5 font-mono text-xs tabular-nums text-secondary-foreground">
        {entry.score}đ · {formatShortSec(entry.durationMs)}
      </p>
      <div
        className={cn(
          'result-step flex w-full items-start justify-center rounded-t-md border border-b-0 pt-2 font-mono text-lg font-bold tabular-nums',
          height,
          place === 1 ? 'border-warning/60 bg-warning/15 text-warning' : 'border-border bg-rail text-secondary-foreground',
          entry.isSelf && 'border-primary/60'
        )}
        style={{ animationDelay: `${place === 1 ? 120 : place === 2 ? 0 : 60}ms` }}
      >
        {place}
      </div>
    </li>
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
  onRetry,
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

  const lastScore = submission ? attemptScore : undefined;
  const bestScore = submission?.score ?? selfEntry?.score;
  const shownScore = lastScore ?? bestScore;
  const verdict = shownScore !== undefined ? getScoreVerdict(shownScore) : null;
  const shownDuration = submission ? attemptDuration : selfEntry?.durationMs;
  const attempts = submission?.attemptCount ?? selfEntry?.attemptCount;
  const gap = rankGapMessage(entries, selfEntry);
  const words = summarizeWords(submission);
  const coins = submission?.reward;
  const outcomeLine =
    submission?.attemptOutcome === 'IMPROVED' ? { icon: TrendingUp, text: 'Kỷ lục mới của bạn ở bài này.' }
    : keptBest ? { icon: ShieldCheck, text: 'Điểm thấp hơn kỷ lục nên kỷ lục vẫn được giữ. Thứ hạng bên dưới tính theo kỷ lục.' }
    : submission?.attemptOutcome === 'CREATED' ? { icon: Sparkles, text: 'Lần đầu bạn hoàn thành bài này.' }
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-border-strong bg-surface text-foreground shadow-overlay"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border bg-rail px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Trophy className="h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
            <h2 id={titleId} className="truncate text-base font-bold sm:text-lg">
              {data?.assignmentTitle || assignmentTitle || 'Kết quả bài làm'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng kết quả"
            className="-mr-1 -mt-1 flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-surface-elevated hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[75dvh] space-y-6 overflow-y-auto overscroll-contain p-4 sm:p-5">
          {shownScore !== undefined && verdict && (
            <section aria-label="Kết quả của bạn" className="space-y-3">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className={cn('text-sm font-semibold', VERDICT_TEXT[verdict.tone])}>{keptBest ? 'Lượt này · ' : ''}{verdict.label}</p>
                  <p className="font-mono text-5xl font-extrabold leading-none tabular-nums sm:text-6xl">
                    {shownScore}<span className="text-xl font-semibold text-muted-foreground">/100</span>
                  </p>
                </div>
                <dl className="grid grid-cols-2 gap-x-5 gap-y-1 text-right text-sm">
                  <dt className="text-muted-foreground">Thời gian</dt>
                  <dd className="font-mono font-semibold tabular-nums">{formatShortSec(shownDuration)}</dd>
                  {keptBest && bestScore !== undefined ? (<><dt className="text-muted-foreground">Kỷ lục</dt><dd className="font-mono font-semibold tabular-nums text-success">{bestScore}đ</dd></>) : null}
                  {attempts ? (<><dt className="text-muted-foreground">Số lượt làm</dt><dd className="font-mono font-semibold tabular-nums">{attempts}</dd></>) : null}
                  {coins ? (
                    <>
                      <dt className="flex items-center justify-end gap-1 text-muted-foreground"><Coins className="h-3.5 w-3.5" aria-hidden="true" />Coin</dt>
                      <dd className="font-mono font-semibold tabular-nums text-warning">+{coins.coins}</dd>
                    </>
                  ) : null}
                </dl>
              </div>
              {outcomeLine && (
                <p role="status" className="flex items-start gap-2 text-sm text-secondary-foreground">
                  <outcomeLine.icon className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                  {outcomeLine.text}
                </p>
              )}
            </section>
          )}

          {words && (
            <section aria-label="Từ của bạn" className="space-y-3">
              {words.missed.length > 0 ? (
                <div className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-destructive">
                    <CircleX className="h-4 w-4" aria-hidden="true" /> Cần ôn lại ({words.missed.length})
                  </h3>
                  <ul className="flex flex-wrap gap-2">
                    {words.missed.map((m) => (
                      <li key={m.word} className="rounded-md border border-destructive/40 bg-destructive/10 px-2.5 py-1.5 text-sm">
                        <span className="font-bold text-foreground">{m.word}</span>
                        {m.correct && m.correct.toLowerCase() !== m.word.toLowerCase() && <span className="text-secondary-foreground"> · {m.correct}</span>}
                        {m.given && <span className="block text-xs text-muted-foreground line-through decoration-destructive/60">{m.given}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="flex items-center gap-1.5 text-sm font-semibold text-success">
                  <CircleCheck className="h-4 w-4" aria-hidden="true" /> Không sai từ nào
                </p>
              )}
              {words.firstTry.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-success">
                    <CircleCheck className="h-4 w-4" aria-hidden="true" /> Đúng ngay lần đầu ({words.firstTry.length})
                  </h3>
                  <p className="text-sm text-secondary-foreground">
                    {words.firstTry.slice(0, 12).join(' · ')}
                    {words.firstTry.length > 12 && <span className="text-muted-foreground"> · +{words.firstTry.length - 12} từ</span>}
                  </p>
                </div>
              )}
              {words.cleanSentences > 0 && (
                <p className="text-sm text-secondary-foreground">{words.cleanSentences} câu đúng hoàn toàn.</p>
              )}
            </section>
          )}

          {loading ? (
            <p role="status" className="py-6 text-center text-sm text-muted-foreground">Đang tải bảng xếp hạng lớp…</p>
          ) : error ? (
            <div role="alert" className="space-y-2 rounded-lg border border-destructive/35 bg-destructive/10 p-4 text-center">
              <p className="text-sm font-medium text-destructive">Chưa tải được bảng xếp hạng lúc này. Kết quả của bạn đã được lưu.</p>
              <Button type="button" variant="outline" size="sm" onClick={() => void loadLeaderboard()} className="min-h-[44px]">
                <RefreshCw className="h-4 w-4" /> Thử lại
              </Button>
            </div>
          ) : (
            <>
              <section aria-label="Thứ hạng của bạn" className="border-y border-border py-3.5">
                {selfEntry ? (
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="text-xl font-bold text-primary">
                      Hạng <span className="font-mono text-3xl font-extrabold tabular-nums">{selfEntry.rank}</span>
                      <span className="text-base font-semibold text-muted-foreground"> / {totalCount} bạn trong lớp</span>
                    </p>
                    {gap && <p className="text-sm text-secondary-foreground">{gap}</p>}
                  </div>
                ) : (
                  <p className="text-sm font-medium text-secondary-foreground">
                    {selfSynced
                      ? 'Lượt của bạn do giáo viên đồng bộ nên chưa được xếp hạng tốc độ.'
                      : 'Bài này chưa có lượt xếp hạng của bạn.'}
                  </p>
                )}
              </section>

              {podiumOrder.length > 0 && (
                <section aria-label="Top 3 của lớp" className="space-y-2">
                  <h3 className="text-sm font-semibold">Top 3 của lớp</h3>
                  <ol className="flex items-end gap-2 border-b border-border sm:gap-3">
                    {podiumOrder.map((entry) => (
                      <PodiumStep key={entry.studentId || entry.studentName} entry={entry} place={entry.rank as 1 | 2 | 3} />
                    ))}
                  </ol>
                </section>
              )}

              {entries.length > 3 && (
                <section aria-label="Cả lớp" className="space-y-2">
                  <h3 className="text-sm font-semibold">Cả lớp</h3>
                  <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
                    {entries.map((entry) => (
                      <li
                        key={`${entry.rank}-${entry.studentId || entry.studentName}`}
                        className={cn('flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm', entry.isSelf ? 'bg-primary/15 font-semibold' : 'bg-surface')}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="w-6 font-mono text-xs tabular-nums text-muted-foreground">{entry.rank}</span>
                          <span className="truncate">{entry.studentName}{entry.isSelf ? ' (bạn)' : ''}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5 font-mono text-xs tabular-nums">
                          <span className="font-semibold">{entry.score}đ</span>
                          <span className="text-muted-foreground">{formatShortSec(entry.durationMs)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {syncedEntries.length > 0 && (
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Giáo viên đồng bộ, không tính hạng tốc độ:
                  {syncedEntries.map((e) => (
                    <span key={e.studentId || e.studentName} className="font-medium text-secondary-foreground">{e.studentName} {e.score}đ{e.isSelf ? ' (bạn)' : ''}</span>
                  ))}
                </p>
              )}
            </>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-border bg-rail px-4 py-3.5 sm:flex-row sm:items-center sm:justify-end sm:px-5">
          {onRetry && (
            <Button type="button" variant="secondary" onClick={onRetry} className="min-h-[44px] w-full sm:w-auto">
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Làm lại
            </Button>
          )}
          <Link href="/" className="tower-cta inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground sm:w-auto">
            <Home className="h-4 w-4" aria-hidden="true" /> Về sảnh
          </Link>
        </div>
      </div>
    </div>
  );
}
