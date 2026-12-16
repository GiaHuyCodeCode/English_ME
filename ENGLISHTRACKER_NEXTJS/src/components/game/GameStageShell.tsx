'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, RotateCcw, Star, Volume2, VolumeX } from 'lucide-react';
import { HelpButton } from '@/components/onboarding/HelpButton';
import { drawLearningRoom } from '../../../public/thap-ielts/tower-art.mjs';
import { drawChibiSprite } from '@/lib/pixel-sprites';
import { calculateStars, getGameTemplate } from '@/lib/quest-map';
import type { AssignmentType } from '@/lib/types';
import {
  isSfxMuted,
  setSfxMuted,
  playClickSfx,
  playVictorySfx,
  playDefeatSfx,
  playUnlockSfx,
} from '@/lib/game-sfx';

const instructions: Record<AssignmentType, string> = {
  multiple_choice: 'Chọn chìa khóa phù hợp cho mỗi câu hỏi.',
  vocab_context: 'Dùng ngữ cảnh để điền những từ còn thiếu trên trang sách.',
  rewrite_vocab: 'Dùng các thẻ từ được giao để hoàn thiện bản thảo.',
  vocabulary: 'Luyện thẻ từ theo chế độ của bài.',
  repetition: 'Ôn lại các thẻ từ được giao trong lượt này.',
  grammar: 'Đọc tài liệu và hoàn thành yêu cầu của bài.',
  dictation: 'Nghe từng đoạn và ghi lại câu bạn nghe được.',
  shadowing: 'Nghe câu mẫu, sau đó ghi âm khi đọc nhại.',
};

interface GameStageShellProps {
  title: string;
  assignmentType: AssignmentType;
  studentName?: string | null;
  isPractice?: boolean;
  resultScore?: number | null;
  liveProgress?: number;
  passThreshold?: number;
  errorMessage?: string | null;
  onRetry?: () => void;
  backHref?: string;
  compactMobileBattle?: boolean;
  children: React.ReactNode;
}
export function GameStageShell({
  title,
  assignmentType,
  studentName,
  isPractice = false,
  resultScore = null,
  liveProgress,
  passThreshold = 70,
  errorMessage = null,
  onRetry,
  backHref = '/',
  compactMobileBattle = false,
  children,
}: GameStageShellProps) {
  const router = useRouter();
  const [muted, setMuted] = useState(false);
  const playedResultRef = useRef<number | null>(null);
  const roomCanvas = useRef<HTMLCanvasElement>(null);
  const { label } = getGameTemplate(assignmentType);
  const score = resultScore != null && Number.isFinite(resultScore)
    ? Math.max(0, Math.min(100, Math.round(resultScore)))
    : null;
  const passed = score !== null && score >= passThreshold;
  const stars = calculateStars(score, passThreshold);
  const progress = liveProgress !== undefined && Number.isFinite(liveProgress)
    ? Math.max(0, Math.min(100, liveProgress))
    : undefined;

  useEffect(() => {
    setMuted(isSfxMuted());
  }, []);

  useEffect(() => {
    if (!roomCanvas.current) return; // absent while the compact battle header is shown
    drawLearningRoom(
      roomCanvas.current,
      assignmentType,
      passed,
      (ctx: CanvasRenderingContext2D, x: number, y: number) => {
        drawChibiSprite(ctx, x, y, {
          studentName,
          direction: passed ? 'down' : 'up',
          typing: !passed,
        });
      }
    );
  }, [assignmentType, passed, studentName, compactMobileBattle]);

  useEffect(() => {
    if (playedResultRef.current === score) return;
    playedResultRef.current = score;
    if (score === null) return;
    if (passed) {
      playVictorySfx();
      const timer = setTimeout(playUnlockSfx, 380);
      return () => clearTimeout(timer);
    }
    playDefeatSfx();
  }, [score, passed]);

  // Page-level compact layout for the battle (see tower-learning.css): a flag on <html> instead of a :has() selector.
  useEffect(() => {
    if (!compactMobileBattle) return;
    const root = document.documentElement;
    root.dataset.compactBattle = 'true';
    return () => {
      delete root.dataset.compactBattle;
    };
  }, [compactMobileBattle]);

  // Finished run: R = retry, Esc / H = back to the lobby.
  const hasResult = score !== null;
  useEffect(() => {
    if (!hasResult) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]')) return;
      const k = e.key.toLowerCase();
      if (k === 'r' && onRetry) { e.preventDefault(); playClickSfx(); onRetry(); }
      else if (k === 'escape' || k === 'h') { e.preventDefault(); playClickSfx(); router.push(backHref); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hasResult, onRetry, router, backHref]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSfxMuted(next);
    if (!next) playClickSfx();
  };

  const goBack = () => {
    playClickSfx();
    router.push(backHref);
  };

  return (
    <div className={compactMobileBattle ? 'space-y-1 sm:space-y-4' : 'space-y-4'}>
      <header
        className="tower-room-header tower-stage"
        data-compact-battle={compactMobileBattle ? 'true' : undefined}
      >
        <div className="tower-stage-nav">
          <button type="button" onClick={goBack} className="tower-back inline-flex">
            <ArrowLeft size={16} /> Về sảnh
          </button>
          {compactMobileBattle && (
            <h1 className="tower-stage-compact-title truncate text-xs font-bold sm:text-base">
              {title}
            </h1>
          )}
          <div className="flex items-center gap-2 shrink-0">
            <HelpButton
              defaultTopic="arena"
              variant="tower"
              compact
              enableShortcut={!hasResult}
            />
            <button
              type="button"
              onClick={toggleMute}
              className="tower-back inline-flex"
              aria-label={muted ? 'Bật âm thanh trò chơi' : 'Tắt âm thanh trò chơi'}
              title={muted ? 'Bật âm thanh trò chơi' : 'Tắt âm thanh trò chơi'}
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>
        </div>

        {!compactMobileBattle && <div className="tower-stage-body">
          <div className="min-w-0 space-y-2">
            <p className="tower-kicker">
              <span className="tower-kicker-gem" aria-hidden="true" /> {label}
              {isPractice && ' · Tự luyện'}
            </p>
            <h1 className="tower-heading">{title}</h1>
            <p className="tower-info text-sm sm:text-base">{instructions[assignmentType]}</p>
            {studentName && <p className="tower-info text-sm">{studentName}</p>}
            {score === null && progress !== undefined && (
              <div className="tower-stage-progress">
                <label htmlFor="tower-stage-progress">Tiến độ làm bài</label>
                <progress id="tower-stage-progress" max={100} value={progress} />
                <span className="tabular-nums">{Math.round(progress)}%</span>
              </div>
            )}
          </div>

          <canvas className="tower-stage-scene" ref={roomCanvas} width={196} height={76} aria-hidden="true" />
        </div>}
      </header>

      {errorMessage && (
        <div role="alert" className="tower-paper flex items-start gap-2.5 px-4 py-3 text-sm font-semibold text-destructive">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {score !== null && (
        <section aria-label="Kết quả thử thách" className="tower-paper tower-stage-result">
          <div className="flex items-center gap-3">
            <div className="flex gap-1 text-primary" aria-label={stars + ' trên 3 sao'} role="img">
              {[1, 2, 3].map((star) => (
                <Star key={star} size={19} className={stars >= star ? 'fill-current' : 'opacity-40'} aria-hidden="true" />
              ))}
            </div>
            <div role="status">
              <h2 className="font-bold text-base">{passed ? 'Đạt mốc qua ải' : 'Chưa đạt mốc qua ải'}</h2>
              <p className="text-sm text-muted-foreground tabular-nums">Điểm {score}/100 · Mốc {passThreshold}%</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {onRetry && (
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  onRetry();
                }}
                className="tower-stage-action"
              >
                <RotateCcw size={16} /> Thử lại <kbd className="ml-1 rounded border border-border px-1 text-xs">R</kbd>
              </button>
            )}
            <button type="button" onClick={goBack} className="tower-stage-action tower-cta">Về sảnh <kbd className="ml-1 rounded border border-border px-1 text-xs">Esc</kbd></button>
          </div>
        </section>
      )}

      <div className="tower-paper tower-workbench">{children}</div>
    </div>
  );
}
