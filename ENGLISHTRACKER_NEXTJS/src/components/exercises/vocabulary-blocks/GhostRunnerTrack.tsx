'use client';

import { Card } from '@/components/ui/card';
import { getStudentAvatar } from '@/lib/local-store';
import type { VocabularyRaceOpponent } from '@/lib/vocab-review';
import { BOSS_STAGES, bossStageSizes } from './boss-stages';
import { chokePointMessage, findChokePoint } from './choke-point';
import { formatRaceDuration, ghostProgress } from './race-progress';
import type { VocabularySeal } from './VocabularyScene';

interface GhostRaceProps {
  ghosts: VocabularyRaceOpponent[];
  elapsedTimeMs: number;
  currentStudentName: string;
}

function ghostCorrectWords(ghost: VocabularyRaceOpponent, totalQuestions: number) {
  return ghost.correctWords ?? Math.round((ghost.score ?? 0) * totalQuestions / 100);
}

export function ghostLabel(ghost: VocabularyRaceOpponent, totalQuestions: number) {
  if (ghost.isCoach || ghost.kind === 'simulated') {
    return 'Ghost Chuẩn HLV · Mốc mô phỏng';
  }
  return `Lượt đã chơi · ${ghostCorrectWords(ghost, totalQuestions)}/${totalQuestions}${ghost.estimated ? ' · Nhịp ước tính' : ''}`;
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
      {primary && <p role="status" className="text-secondary-foreground">{position} · {primary.ghost.name}</p>}
      {(lanes.length > 0 || previousRun) && <ul className="mt-1 space-y-1">
        {previousRun && previousProgress && (
          <li className="hidden sm:grid grid-cols-[minmax(0,1fr)_minmax(2rem,20%)] items-center gap-2 text-muted-foreground">
            <span className="min-w-0">
              <strong>Bóng của bạn · lượt trước</strong> · {previousRun.correctWords}/{totalQuestions} đúng ngay · {formatRaceDuration(previousRun.durationMs)}
              <span className="block" aria-live="polite">{previousProgress.checkpoint > 0 && `Bóng của bạn đã qua mốc ${previousProgress.checkpoint}/${totalQuestions}`}</span>
            </span>
            <div role="progressbar" aria-label="Bóng của bạn · lượt trước" aria-valuenow={previousProgress.completed} aria-valuemin={0} aria-valuemax={totalQuestions}
              className="h-1.5 overflow-hidden rounded-full bg-surface">
              <div className="h-full bg-muted-foreground motion-safe:transition-[width]"
                style={{ width: `${Math.min(100, previousProgress.completed * 100 / totalQuestions)}%` }} />
            </div>
          </li>
        )}
        {lanes.map(({ ghost, completed, checkpoint }, idx) => (
          <li key={ghost.studentId} className={`grid grid-cols-[minmax(0,1fr)_minmax(2rem,20%)] items-center gap-2 ${idx > 0 ? 'max-sm:hidden' : ''}`}>
            <span className="min-w-0 text-secondary-foreground truncate sm:whitespace-normal">
              <span aria-hidden="true">{ghost.avatar || getStudentAvatar(ghost.name)} </span>
              <strong>{ghost.name}</strong> · {ghostLabel(ghost, totalQuestions)} · {formatRaceDuration(ghost.durationMs)}
              <span className="hidden sm:block" aria-live="polite">{checkpoint > 0 && `${ghost.name} đã qua mốc ${checkpoint}/${totalQuestions}`}</span>
            </span>
            <div role="progressbar" aria-label={ghost.name} aria-valuenow={completed} aria-valuemin={0} aria-valuemax={totalQuestions}
              className="h-1.5 overflow-hidden rounded-full bg-surface">
              <div className={`h-full motion-safe:transition-[width] ${ghost.kind === 'simulated' ? 'bg-warning' : 'bg-success'}`}
                style={{ width: `${Math.min(100, completed * 100 / totalQuestions)}%` }} />
            </div>
          </li>
        ))}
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
          const stage = BOSS_STAGES[index];
          return (
            <li key={stage.name} data-state={state} style={{ borderColor: stage.color }}
              className={`rounded-md border px-2 py-1 text-xs font-semibold ${state === 'clean' ? 'bg-surface-elevated text-foreground' : state === 'cracked' ? 'bg-warning/10 text-warning' : 'bg-destructive/10 text-destructive'}`}>
              {stage.armor} · {state === 'clean' ? 'Nguyên vẹn' : state === 'cracked' ? 'Có vết nứt' : 'Còn giáp'}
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

export function GhostRaceResults({ ghosts, elapsedTimeMs, correctWords, totalQuestions, seals, words, ownMilestonesMs }: Omit<GhostRaceProps, 'currentStudentName'> & {
  correctWords: number;
  totalQuestions: number;
  seals?: VocabularySeal[];
  words?: string[];
  ownMilestonesMs?: number[];
}) {
  if (!Number.isFinite(elapsedTimeMs) || elapsedTimeMs <= 0 || totalQuestions <= 0) return null;
  const primary = ghosts[0];
  const chokeLine = primary ? (() => {
    const point = findChokePoint(ownMilestonesMs, primary.milestonesMs, totalQuestions, bossStageSizes(totalQuestions));
    return chokePointMessage(point, primary.name, point ? words?.[point.wordIndex] : undefined);
  })() : null;
  return (
    <Card className="space-y-2">
      <h3 className="font-semibold text-foreground">Kết quả đua đã lưu</h3>
      <p className="text-sm">Bạn · {correctWords}/{totalQuestions} đúng ngay · {formatRaceDuration(elapsedTimeMs)}</p>
      {seals && seals.length === totalQuestions && <RaceBadgesAndGems seals={seals} words={words} />}
      {chokeLine && <p role="status" className="text-sm font-medium text-foreground">{chokeLine} Bấm [R] để phục thù ngay.</p>}
      {ghosts.length > 0 && <ul className="space-y-1 text-sm text-secondary-foreground">
        {ghosts.slice(0, 3).map((ghost) => {
          const correctDifference = correctWords - ghostCorrectWords(ghost, totalQuestions);
          const secondsDifference = (ghost.durationMs - elapsedTimeMs) / 1000;
          const seconds = Math.abs(secondsDifference).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
          const timeResult = secondsDifference === 0 ? 'Cùng thời gian' : secondsDifference > 0 ? `Nhanh hơn ${seconds} giây` : `Chậm hơn ${seconds} giây`;
          const result = ghost.kind === 'simulated'
            ? secondsDifference === 0 ? 'Đạt mốc' : secondsDifference > 0 ? `Vượt mốc ${seconds} giây` : `Còn cách mốc ${seconds} giây`
            : correctDifference > 0 ? `Đúng hơn ${correctDifference} từ`
              : correctDifference < 0 ? `Cần đúng thêm ${Math.abs(correctDifference)} từ để hòa điểm` : `Hòa điểm · ${timeResult}`;
          return (
            <li key={ghost.studentId}>
              <strong className="text-foreground">{ghost.name}</strong> · {ghostLabel(ghost, totalQuestions)} · {formatRaceDuration(ghost.durationMs)}
              <span className="block">{result}</span>
            </li>
          );
        })}
      </ul>}
    </Card>
  );
}
