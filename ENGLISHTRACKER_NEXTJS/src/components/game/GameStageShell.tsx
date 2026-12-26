'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { HelpButton } from '@/components/onboarding/HelpButton';
import { PlayerHero } from '@/components/gacha/PlayerHero';
import { getGameTemplate } from '@/lib/quest-map';
import { StageScore } from './StageScore';
import type { LessonKind } from '@/lib/types';
import {
  isSfxMuted,
  setSfxMuted,
  playClickSfx,
  playVictorySfx,
  playDefeatSfx,
  playUnlockSfx,
} from '@/lib/game-sfx';
import { LANGUAGE } from '@/lib/language';

const instructions: Record<LessonKind, string> = {
  multiple_choice: 'Chọn chìa khóa phù hợp cho mỗi câu hỏi.',
  vocab_context: 'Dùng ngữ cảnh để điền những từ còn thiếu trên trang sách.',
  rewrite_vocab: 'Viết theo yêu cầu của bài.',
  free_speaking: `Đọc đề, chuẩn bị rồi nói bằng ${LANGUAGE.name}.`,
  grammar_lesson: 'Đọc quy tắc, rồi làm bài tập.',
  vocabulary: 'Luyện thẻ từ theo chế độ của bài.',
  repetition: 'Ôn lại các thẻ từ được giao trong lượt này.',
  grammar: 'Đọc tài liệu và hoàn thành yêu cầu của bài.',
  dictation: 'Nghe từng đoạn và ghi lại câu bạn nghe được.',
  shadowing: 'Nghe câu mẫu, sau đó ghi âm khi đọc nhại.',
};

interface GameStageShellProps {
  title: string;
  assignmentType: LessonKind;
  studentName?: string | null;
  isPractice?: boolean;
  resultScore?: number | null;
  scoreLabel?: string;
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
  scoreLabel,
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
  const { label } = getGameTemplate(assignmentType);
  const score = resultScore != null && Number.isFinite(resultScore)
    ? Math.max(0, Math.min(100, Math.round(resultScore)))
    : null;
  const hasResult = score !== null;
  const passed = score !== null && score >= passThreshold;
  // Word battles show the beaten boss right below the score board, so a second hero there would be one too many.
  const hasArena = assignmentType === 'vocabulary' || assignmentType === 'repetition';
  const working = !hasResult && !compactMobileBattle;
  const progress = liveProgress !== undefined && Number.isFinite(liveProgress)
    ? Math.max(0, Math.min(100, liveProgress))
    : undefined;

  useEffect(() => {
    setMuted(isSfxMuted());
  }, []);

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
  useEffect(() => {
    if (!hasResult) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]')) return;
      // An open dialog owns Escape: closing it must not also leave the page.
      if (document.querySelector('[role="dialog"]')) return;
      const k = e.key.toLowerCase();
      if (k === 'r' && onRetry) { e.preventDefault(); playClickSfx(); onRetry(); }
      else if (k === 'escape' || k === 'h') { e.preventDefault(); playClickSfx(); router.push(backHref); }
    };
    // Capture: runs before a dialog's own listener closes it, whichever of the two was registered first.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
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
    <div className={compactMobileBattle ? 'space-y-1 sm:space-y-4' : hasResult ? 'tower-has-result space-y-4' : 'space-y-4'}>
      <header
        className="tower-room-header tower-stage"
        data-result={hasResult ? 'true' : undefined}
        data-arena={hasArena || undefined}
        data-own-bar={assignmentType === 'grammar' || undefined}
        data-compact-battle={compactMobileBattle ? 'true' : undefined}
        data-working={working ? 'true' : undefined}
      >
        <div className="tower-stage-nav">
          {/* A finished run has its own "Về sảnh" beside "Thử lại", so the title takes this place. */}
          {hasResult && !compactMobileBattle ? (
            <h1 className="tower-heading min-w-0 flex-1">{title}</h1>
          ) : (
            <button type="button" onClick={goBack} className="tower-back inline-flex">
              <ArrowLeft size={16} aria-hidden="true" /> <span className={compactMobileBattle ? undefined : 'tower-back-label'}>Về sảnh</span>
            </button>
          )}
          {/* While working: one bar on every screen size. The student's hero stands on the progress line under it. */}
          {working && (
            <>
              <PlayerHero scale={1.6} className="tower-stage-hero" />
              <div className="tower-stage-title">
                <h1>{title}</h1>
                <p>{instructions[assignmentType]}{isPractice && ' Tự luyện, không tính điểm.'}</p>
              </div>
              {progress !== undefined && <span className="tower-stage-percent" aria-hidden="true">{Math.round(progress)}%</span>}
            </>
          )}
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

        {progress !== undefined && working && (
          <progress className="tower-stage-line" aria-label="Tiến độ làm bài" max={100} value={progress} />
        )}

        {score !== null && !compactMobileBattle && (
          <div className="tower-stage-body">
            <div className="min-w-0 space-y-2">
            <p className="tower-info text-sm">
              {[label, studentName, isPractice && 'Tự luyện, không tính vào bảng điểm chính thức'].filter(Boolean).join(' · ')}
            </p>
            <StageScore score={score} passThreshold={passThreshold} label={scoreLabel}>
              {onRetry && (
                <button
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    onRetry();
                  }}
                  className={passed ? 'tower-back' : 'tower-back tower-cta'}
                >
                  <RotateCcw size={16} aria-hidden="true" /> Thử lại <kbd>R</kbd>
                </button>
              )}
              <button type="button" onClick={goBack} className={passed || !onRetry ? 'tower-back tower-cta' : 'tower-back'}>
                Về sảnh <kbd>Esc</kbd>
              </button>
            </StageScore>
            </div>
            {!hasArena && <PlayerHero scale={3.2} className="tower-stage-result-hero" />}
          </div>
        )}
      </header>

      {errorMessage && (
        <div role="alert" className="tower-paper flex items-start gap-2.5 px-4 py-3 text-sm font-semibold text-destructive">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="tower-paper tower-workbench">{children}</div>
    </div>
  );
}
