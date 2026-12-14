'use client';

import { displayInitials } from '@/lib/mascot-identity';
import { Card } from '@/components/ui/card';
import { getStudentAvatar } from '@/lib/local-store';
import type { VocabularyRaceOpponent } from '@/lib/vocab-review';
import { bossStageSizes } from './boss-stages';
import { chokePointMessage, findChokePoint } from './choke-point';
import { formatOpponentName, formatOpponentSubtitle, getOpponentCorrectWords, getRaceRank } from './opponent-display';
import { formatRaceDuration, ghostProgress } from './race-progress';
import type { VocabularySeal } from './VocabularyScene';

interface GhostRaceProps {
  ghosts: VocabularyRaceOpponent[];
  elapsedTimeMs: number;
  currentStudentName: string;
}

export function GhostRunnerTrack({
  ghosts,
  totalQuestions,
  completedQuestions,
  elapsedTimeMs,
  currentStudentName,
  previousRun,
}: GhostRaceProps & {
  totalQuestions: number;
  completedQuestions: number;
  previousRun?: { milestonesMs: number[]; durationMs: number; correctWords: number };
}) {
  if (!totalQuestions) return null;
  const lanes = ghosts.slice(0, 3).map((ghost) => ({
    ghost,
    ...ghostProgress(ghost.milestonesMs, elapsedTimeMs, totalQuestions),
  }));
  const primary = lanes[0];
  const previousProgress = previousRun && ghostProgress(previousRun.milestonesMs, elapsedTimeMs, totalQuestions);
  const difference = completedQuestions - (primary?.completed ?? 0);
  const position = difference === 0 ? 'Đang ngang nhau' : difference > 0
    ? `Đang dẫn ${difference} từ`
    : `Sau ${Math.abs(difference)} từ`;

  return (
    <section aria-label="Đường đua từ vựng" className="border-t border-border bg-rail px-2 py-1.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-x-2 font-medium text-foreground">
        <span>{currentStudentName || 'Bạn'} · {completedQuestions}/{totalQuestions} từ</span>
        <time className="font-mono tabular-nums">{formatRaceDuration(elapsedTimeMs)}</time>
      </div>
      {primary && <p role="status" className="text-secondary-foreground">{position} · {formatOpponentName(primary.ghost.name)}</p>}
      {(lanes.length > 0 || previousRun) && <ul className="mt-1 space-y-1">
        {previousRun && previousProgress && (
          <li className="hidden sm:grid grid-cols-[minmax(0,1fr)_minmax(2rem,20%)] items-center gap-2 text-muted-foreground">
            <span className="min-w-0">
              <strong>Lượt trước của bạn</strong> · {previousRun.correctWords}/{totalQuestions} đúng ngay · {formatRaceDuration(previousRun.durationMs)}
              <span className="block" aria-live="polite">{previousProgress.checkpoint > 0 && `Lượt trước đã qua mốc ${previousProgress.checkpoint}/${totalQuestions}`}</span>
            </span>
            <div role="progressbar" aria-label="Lượt trước của bạn" aria-valuenow={previousProgress.completed} aria-valuemin={0} aria-valuemax={totalQuestions}
              className="h-1.5 overflow-hidden rounded-full bg-surface">
              <div className="h-full bg-muted-foreground motion-safe:transition-[width]"
                style={{ width: `${Math.min(100, previousProgress.completed * 100 / totalQuestions)}%` }} />
            </div>
          </li>
        )}
        {lanes.map(({ ghost, completed, checkpoint }, idx) => {
          const displayName = formatOpponentName(ghost.name);
          const subtitle = formatOpponentSubtitle(ghost, totalQuestions);
          return (
            <li key={ghost.studentId} className={`grid grid-cols-[minmax(0,1fr)_minmax(2rem,20%)] items-center gap-2 ${idx > 0 ? 'max-sm:hidden' : ''}`}>
              <span className="min-w-0 text-secondary-foreground truncate sm:whitespace-normal">
                <span aria-hidden="true">{displayInitials(ghost.avatar, displayName)} </span>
                <strong>{displayName}</strong>{subtitle ? ` · ${subtitle}` : ''} · {formatRaceDuration(ghost.durationMs)}
                <span className="hidden sm:block" aria-live="polite">{checkpoint > 0 && `${displayName} đã qua mốc ${checkpoint}/${totalQuestions}`}</span>
              </span>
              <div role="progressbar" aria-label={displayName} aria-valuenow={completed} aria-valuemin={0} aria-valuemax={totalQuestions}
                className="h-1.5 overflow-hidden rounded-full bg-surface">
                <div className="h-full bg-success motion-safe:transition-[width]"
                  style={{ width: `${Math.min(100, completed * 100 / totalQuestions)}%` }} />
              </div>
            </li>
          );
        })}
      </ul>}
    </section>
  );
}

const GEM_STYLE: Record<VocabularySeal, { cls: string; label: string }> = {
  broken: { cls: 'bg-[#1b4fa7] border-[#0f3370]', label: 'phá sạch' },
  restored: { cls: 'bg-[#b45309] border-[#78350f] [clip-path:polygon(0_0,100%_0,100%_100%,55%_100%,45%_60%,0_55%)]', label: 'dính vết nứt' },
  missed: { cls: 'bg-[#a02237] border-[#6e1423]', label: 'trượt' },
  pending: { cls: 'bg-surface-elevated border-[#7a6b57]', label: 'chưa làm' },
};

function RaceBadgesAndGems({ seals, words }: { seals: VocabularySeal[]; words?: string[] }) {
  const sizes = bossStageSizes(seals.length);
  let offset = 0;
  return (
    <div className="space-y-2">
      <ul className="flex flex-wrap gap-1.5" aria-label="Huy hiệu Boss">
        {sizes.map((size, index) => {
          const slice = seals.slice(offset, offset + size);
          offset += size;
          const state = slice.every((seal) => seal === 'broken') ? 'clean' : slice.some((seal) => seal === 'missed') ? 'missed' : 'cracked';
          return (
            <li key={index} data-state={state}
              className={`rounded-md border px-2 py-1 text-xs font-semibold ${state === 'clean' ? 'bg-surface-elevated text-foreground' : state === 'cracked' ? 'bg-warning/10 text-warning' : 'bg-destructive/10 text-destructive'}`}>
              Boss {index + 1} · {state === 'clean' ? 'Nguyên vẹn' : state === 'cracked' ? 'Có vết nứt' : 'Còn giáp'}
            </li>
          );
        })}
      </ul>
      <ul className="flex flex-wrap gap-1.5" aria-label="Ngọc từng từ">
        {seals.map((seal, index) => (
          <li key={index} data-seal={seal} title={`${words?.[index] ?? `Từ ${index + 1}`}: ${GEM_STYLE[seal].label}`}
            className={`h-4 w-4 rotate-45 rounded-[3px] border ${GEM_STYLE[seal].cls}`}>
            <span className="sr-only">{words?.[index] ?? `Từ ${index + 1}`}: {GEM_STYLE[seal].label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GhostRaceResults({ ghosts, currentStudentName, elapsedTimeMs, correctWords, totalQuestions, seals, words, ownMilestonesMs }: GhostRaceProps & {
  correctWords: number;
  totalQuestions: number;
  seals?: VocabularySeal[];
  words?: string[];
  ownMilestonesMs?: number[];
}) {
  if (!Number.isFinite(elapsedTimeMs) || elapsedTimeMs <= 0 || totalQuestions <= 0) return null;
  const rank = getRaceRank(ghosts, correctWords, totalQuestions, elapsedTimeMs);
  const leaders = [
    { id: 'self', name: currentStudentName || 'Bạn', correct: correctWords, durationMs: elapsedTimeMs, self: true },
    ...ghosts.map((ghost) => ({ id: ghost.studentId, name: formatOpponentName(ghost.name), correct: getOpponentCorrectWords(ghost, totalQuestions) ?? 0, durationMs: ghost.durationMs, self: false })),
  ].sort((a, b) => b.correct - a.correct || a.durationMs - b.durationMs).slice(0, 3);
  const missedWords = seals?.flatMap((seal, index) => seal === 'broken' ? [] : [words?.[index] ?? `Từ ${index + 1}`]) ?? [];
  const primary = ghosts[0];
  const chokeLine = primary ? (() => {
    const point = findChokePoint(ownMilestonesMs, primary.milestonesMs, totalQuestions, bossStageSizes(totalQuestions));
    return chokePointMessage(point, formatOpponentName(primary.name), point ? words?.[point.wordIndex] : undefined);
  })() : null;
  return (
    <Card className="space-y-2">
      <h3 className="font-semibold text-foreground">Kết quả đua đã lưu</h3>
      <p className="text-sm">{rank !== null && `Hạng ${rank}/${ghosts.length + 1} · `}{correctWords}/{totalQuestions} đúng ngay · {formatRaceDuration(elapsedTimeMs)}</p>
      {missedWords.length > 0 && <p className="text-sm text-secondary-foreground">Cần ôn {missedWords.length} từ: {missedWords.slice(0, 5).join(', ')}{missedWords.length > 5 ? ` và ${missedWords.length - 5} từ khác` : ''}</p>}
      {seals && seals.length === totalQuestions && <RaceBadgesAndGems seals={seals} words={words} />}
      {chokeLine && <p role="status" className="text-sm font-medium text-foreground">{chokeLine}</p>}
      <h4 className="font-semibold text-foreground">Bảng xếp hạng tốc độ</h4>
      <ul className="grid gap-2 sm:grid-cols-3">
        {leaders.map((entry, index) => (
          <li key={entry.id} className={`rounded-lg border p-3 ${entry.self ? 'border-primary bg-primary/10' : 'border-border bg-surface'}`}>
            <span className="text-lg" aria-label={`Hạng ${index + 1}`}>{['🥇', '🥈', '🥉'][index]}</span>
            <strong className="ml-2 text-foreground">{entry.name}{entry.self ? ' (Bạn)' : ''}</strong>
            <span className="block text-xs text-secondary-foreground">{entry.correct}/{totalQuestions} đúng · {formatRaceDuration(entry.durationMs)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
