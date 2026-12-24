'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Headphones, ListChecks, X, Zap } from 'lucide-react';
import type { VocabCard } from '@/lib/local-store';
import { ExerciseTimer } from '@/components/ui/ExerciseTimer';
import { Progress } from '@/components/ui/progress';
import { Select } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BattleModeSwitch } from './BattleModeSwitch';
import { setDuelOn, useDuelSetting } from './duel-setting';
import type { BattleMode } from './battle-mode';

export interface DictationHudStats {
  completed: number;
  incorrect: number;
  pending: number;
  statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'>;
  currentIdx: number;
  roundWords: VocabCard[];
  onJumpToQuestion?: (idx: number) => void;
}

interface DictationTopHudProps {
  hudStats?: DictationHudStats | null;
  totalWords: number;
  ordered?: boolean;
  isSubmitted?: boolean;
  isTimerPaused?: boolean;
  isRequirementWorkflow?: boolean;
  isRepetitionWorkflow?: boolean;
  speakMode: 'before' | 'after';
  onSpeakModeChange?: (mode: 'before' | 'after') => void;
  battleMode: BattleMode;
  onBattleModeChange: (mode: BattleMode) => void;
  onBackToAssignments?: () => void;
}

export function DictationTopHud({
  hudStats,
  totalWords,
  ordered = false,
  isSubmitted = false,
  isTimerPaused = false,
  isRequirementWorkflow = false,
  isRepetitionWorkflow = false,
  speakMode,
  onSpeakModeChange,
  battleMode,
  onBattleModeChange,
  onBackToAssignments,
}: DictationTopHudProps) {
  const [mapOpen, setMapOpen] = useState(false);
  const duel = useDuelSetting();
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const count = hudStats?.roundWords?.length ? hudStats.roundWords.length : Math.max(1, totalWords);
  const completed = hudStats?.completed ?? 0;
  const incorrect = hudStats?.incorrect ?? 0;
  const pending = hudStats?.pending ?? Math.max(0, count - completed - incorrect);
  const progressPct = Math.min(100, Math.round(((completed + incorrect) / Math.max(1, count)) * 100));

  const canShowMap = Boolean(
    !ordered &&
      (isSubmitted || !isRequirementWorkflow) &&
      !isRepetitionWorkflow &&
      hudStats &&
      hudStats.roundWords.length > 0,
  );

  // Close Question Map Popover on outside click or Escape.
  useEffect(() => {
    if (!mapOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setMapOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setMapOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [mapOpen]);

  return (
    <div
      className="relative z-20 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-lg border border-border bg-rail px-2.5 py-1.5 text-foreground"
      role="region"
      aria-label="Thanh trạng thái gõ từ"
    >
      {/* Left cluster: Back (mobile), Progress %, Timer, Xong / Sai / Còn */}
      <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-2.5">
        {onBackToAssignments && !ordered && (
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            className="h-8 w-8 shrink-0 lg:hidden"
            onClick={onBackToAssignments}
            aria-label="Quay lại danh sách bài tập"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}

        {/* 1. Tiến độ % + mini progress bar */}
        <div className="flex items-center gap-2 tabular-nums">
          <span className="font-mono text-sm font-bold text-foreground">{progressPct}%</span>
          <div className="hidden w-16 sm:block md:w-20">
            <Progress value={progressPct} max={100} tone="success" aria-label="Tiến độ bài từ vựng" className="h-1.5" />
          </div>
        </div>

        {/* 2. ExerciseTimer */}
        {!ordered && (
          <ExerciseTimer
            isRunning={!isSubmitted}
            isPaused={isTimerPaused}
            className="h-8 px-2 py-0 text-xs"
          />
        )}

        {/* 3. 3 chips: Xong / Sai / Còn */}
        <div className="flex items-center gap-1 text-xs font-mono tabular-nums" aria-label="Thống kê câu trả lời">
          <span className="inline-flex items-center gap-1 rounded border border-success/30 bg-success/10 px-1.5 py-0.5 text-success">
            <span className="font-sans text-[11px] font-medium">Xong</span>
            <strong className="text-foreground">{completed}</strong>
          </span>
          <span className="inline-flex items-center gap-1 rounded border border-destructive/30 bg-destructive/10 px-1.5 py-0.5 text-destructive">
            <span className="font-sans text-[11px] font-medium">Sai</span>
            <strong className="text-foreground">{incorrect}</strong>
          </span>
          <span className="inline-flex items-center gap-1 rounded border border-border bg-surface px-1.5 py-0.5 text-muted-foreground">
            <span className="font-sans text-[11px] font-medium">Còn</span>
            <strong className="text-foreground">{pending}</strong>
          </span>
        </div>
      </div>

      {/* Right cluster: Tùy chọn nghe, Sơ đồ popover, BattleModeSwitch */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 ml-auto">
        {/* 4. Select Tùy chọn nghe */}
        {onSpeakModeChange && (
          <div className="flex items-center gap-1">
            <Headphones className="hidden h-3.5 w-3.5 shrink-0 text-muted-foreground sm:block" aria-hidden="true" />
            <Select
              aria-label="Tùy chọn nghe"
              value={speakMode}
              onChange={(e) => onSpeakModeChange(e.target.value as 'before' | 'after')}
              className="h-8 w-auto min-w-[9.5rem] md:h-8 py-0 pl-2 pr-7 text-xs"
            >
              <option value="before">Nghe trước khi gõ</option>
              <option value="after">Nghe sau khi gõ</option>
            </Select>
          </div>
        )}

        {/* 5. Nút Sơ đồ mở Question Map Popover */}
        {canShowMap && (
          <div className="relative">
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={mapOpen}
              aria-haspopup="dialog"
              onClick={() => setMapOpen((prev) => !prev)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 text-xs font-semibold text-foreground transition-colors hover:border-border-strong"
            >
              <ListChecks className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>Sơ đồ</span>
            </button>

            {mapOpen && hudStats && (
              <div
                ref={popoverRef}
                role="dialog"
                aria-label="Sơ đồ câu hỏi từ vựng"
                className="absolute right-0 top-full z-50 mt-1.5 w-72 max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-surface-elevated p-3 shadow-lg"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-border pb-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground">Sơ đồ câu hỏi</p>
                    <p className="text-[11px] font-mono tabular-nums text-muted-foreground">
                      {completed + incorrect}/{hudStats.roundWords.length} từ ({progressPct}%)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMapOpen(false)}
                    aria-label="Đóng sơ đồ câu hỏi"
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid max-h-60 grid-cols-5 gap-1.5 overflow-y-auto pr-0.5">
                  {hudStats.roundWords.map((card, idx) => {
                    const status = hudStats.statusMap[card.id] || 'pending';
                    const isActive = idx === hudStats.currentIdx;

                    let bgCls = 'bg-surface text-secondary-foreground border-border hover:border-border-strong';
                    if (status === 'correct') {
                      bgCls = 'bg-success/15 text-success border-success/40';
                    } else if (status === 'incorrect') {
                      bgCls = 'bg-destructive/15 text-destructive border-destructive/40';
                    } else if (status === 'active' || isActive) {
                      bgCls = 'bg-primary/15 text-primary border-primary';
                    }

                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => {
                          hudStats.onJumpToQuestion?.(idx);
                          setMapOpen(false);
                        }}
                        title={isSubmitted ? card.word : undefined}
                        aria-current={isActive ? 'step' : undefined}
                        aria-label={`Từ ${idx + 1}${status === 'correct' ? ', đúng' : status === 'incorrect' ? ', sai' : ''}`}
                        className={`flex min-h-9 cursor-pointer items-center justify-center rounded-md border font-mono text-xs font-semibold transition-colors ${bgCls}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {battleMode !== 'simple' && (
          <button
            type="button"
            aria-pressed={duel.on}
            aria-label="Trận động: hero và boss đánh nhau trong lúc nghe và gõ"
            title={duel.on ? 'Đang bật: bấm để giảm hiệu ứng' : 'Đang tắt: bấm để hero và boss luôn đánh nhau'}
            onClick={() => setDuelOn(!duel.on)}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors ${duel.on ? 'border-border-strong bg-surface-elevated text-foreground' : 'border-border bg-rail text-muted-foreground hover:text-foreground'}`}
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Trận động</span>
          </button>
        )}

        {/* BattleModeSwitch (Simple / Normal / Cinematic) */}
        <BattleModeSwitch mode={battleMode} onChange={onBattleModeChange} />
      </div>
    </div>
  );
}
