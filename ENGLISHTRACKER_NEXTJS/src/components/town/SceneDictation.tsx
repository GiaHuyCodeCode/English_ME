'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Grid, Headphones, Volume2 } from 'lucide-react';
import { ExerciseTimer } from '@/components/ui/ExerciseTimer';
import { Input } from '@/components/ui/input';
import { isComposing } from '@/lib/text-input';
import { keepKeyboardTap } from '@/lib/keep-keyboard-tap';
import { lockPageScroll } from '@/lib/keyboard-scroll-lock';
import { usePinnedViewport } from '@/lib/pvp/usePinnedViewport';
import { isYou, type SceneId } from '@/lib/town/scene';
import type { DictationSentence } from '@/lib/types';
import { cn } from '@/lib/utils';
import { SceneLine } from './SceneLine';
import { SceneStage } from './SceneStage';

/** Phones, also on their side: the same screens where the battle cockpit is pinned above the keyboard. */
const PHONE = '(max-width: 640px), (orientation: landscape) and (max-height: 520px)';

const SQUARE = 'grid h-12 w-12 shrink-0 place-items-center rounded-md border border-border bg-surface-elevated text-foreground disabled:opacity-45';

/**
 * Listening lesson in a town scene. The two characters and the answer box are one screen: on a phone it is pinned to
 * the part left above the keyboard, so nothing scrolls and the whole scene stays in sight.
 */
export function SceneDictation({
  scene, sentence, index, total, doneCount, input, feedback, hint, completed, speaking, speed, notice, footer, inputRef,
  placeholder, onInput, onCheck, onRetry, onNext, onReplay, onPlayAll, onSpeed, onMap, onBack,
}: {
  scene: SceneId;
  sentence: DictationSentence;
  index: number;
  total: number;
  doneCount: number;
  input: string;
  feedback: 'wrong' | 'correct' | null;
  hint: string | null;
  completed: boolean;
  speaking: boolean;
  speed: number;
  /** Short things the learner must know: sound blocked, save failed, practice. */
  notice?: React.ReactNode;
  /** What ends the lesson, once every line is done. */
  footer?: React.ReactNode;
  inputRef: React.RefObject<HTMLInputElement>;
  placeholder: string;
  onInput: (value: string) => void;
  onCheck: () => void;
  onRetry: () => void;
  onNext: () => void;
  onReplay: () => void;
  onPlayAll?: () => void;
  onSpeed: (speed: number) => void;
  onMap: () => void;
  onBack: () => void;
}) {
  const [phone, setPhone] = useState(false);
  const tapStart = useRef<{ x: number; y: number } | null>(null);
  /** Buttons beside the box must not take its focus: that would drop the keyboard and move the whole screen. */
  const tap = (action: () => void) => keepKeyboardTap(inputRef, tapStart, action);
  useEffect(() => {
    const media = window.matchMedia(PHONE);
    const update = () => setPhone(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const { ref } = usePinnedViewport(phone);
  useEffect(() => {
    if (phone) return lockPageScroll(document, () => ref.current?.querySelector('[data-scroll]') ?? null);
  }, [phone, ref]);

  const canNext = completed && feedback !== 'correct' && doneCount < total;
  const canCheck = !completed && feedback === null && Boolean(input.trim());

  return (
    <div
      ref={ref}
      data-scene-cockpit
      className={phone
        ? 'fixed inset-x-0 top-0 z-40 flex h-[var(--vv-h,100dvh)] translate-y-[var(--vv-top,0px)] flex-col gap-2 overflow-hidden bg-card px-2 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))]'
        : 'space-y-3'}
    >
      <div className="flex shrink-0 items-center gap-2">
        {phone && (
          <button type="button" className={cn(SQUARE, 'h-11 w-11')} onClick={onBack} aria-label="Về sảnh">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <span className="min-w-0 flex-1 text-xs tabular-nums text-muted-foreground">
          <span className="block whitespace-nowrap font-semibold text-foreground">Câu {index + 1}/{total} · xong {doneCount}</span>
          <ExerciseTimer isRunning />
        </span>
        <label className="sr-only" htmlFor="dictation-speed">Tốc độ phát</label>
        <select
          id="dictation-speed"
          value={speed}
          onChange={(e) => onSpeed(Number(e.target.value))}
          className="min-h-11 rounded-md border border-border bg-surface-elevated px-1 font-mono text-sm text-foreground"
        >
          {[0.75, 1, 1.25, 1.5].map((v) => <option key={v} value={v}>{v}x</option>)}
        </select>
        {onPlayAll && (
          <button type="button" className={cn(SQUARE, 'h-11 w-11')} {...tap(onPlayAll)} aria-label="Nghe cả đoạn">
            <Headphones className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <button type="button" className={cn(SQUARE, 'h-11 w-11 lg:hidden')} onClick={onMap} aria-label="Sơ đồ câu">
          <Grid className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className={phone ? 'min-h-0 flex-1' : ''}>
        <SceneStage
          fill={phone}
          scene={scene}
          speaker={speaking || feedback || completed ? (isYou(sentence) ? 'you' : 'npc') : null}
          mood={feedback === 'wrong' ? 'scratch' : feedback === 'correct' ? 'nod' : speaking ? 'talk' : 'idle'}
          overlay={completed ? (
            <div role="status" className="rounded-md border border-success/50 bg-card/95 px-2 py-1 text-center">
              <SceneLine sentence={sentence} compact={phone} />
            </div>
          ) : feedback === 'wrong' ? (
            <div role="status" className="flex items-center gap-2 rounded-md border border-destructive/50 bg-card/95 pl-2 text-sm">
              <span className="min-w-0 flex-1 py-1">
                <span className="sr-only">Chưa khớp, nghe lại nhé. </span>
                {hint
                  ? <span className="block break-words font-mono text-xs text-warning">{hint}</span>
                  : <span className="font-medium text-destructive">Chưa khớp, nghe lại nhé.</span>}
              </span>
              <button type="button" className="min-h-11 shrink-0 px-3 font-semibold text-destructive underline" {...tap(onRetry)}>Thử lại</button>
            </div>
          ) : null}
        />
      </div>

      {notice}
      {footer && <div data-scroll className="max-h-[45%] shrink-0 overflow-y-auto">{footer}</div>}

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          className={cn(SQUARE, speaking && 'border-primary bg-primary text-primary-foreground')}
          {...tap(onReplay)}
          aria-label="Nghe câu hiện tại"
        >
          <Volume2 className="h-5 w-5" aria-hidden="true" />
        </button>
        {/* Read only, never disabled: a disabled box closes the phone keyboard between lines. */}
        <Input
          id="dictation-answer"
          ref={inputRef}
          type="text"
          aria-label="Gõ lại câu bạn nghe được"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint={canNext ? 'next' : 'done'}
          value={input}
          readOnly={feedback === 'correct' || completed}
          onChange={(e) => onInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || isComposing(e)) return;
            e.preventDefault();
            if (canNext) onNext();
            else if (canCheck) onCheck();
          }}
          placeholder={placeholder}
          className={cn('h-12 min-w-0 flex-1 text-base', feedback === 'correct' && 'border-success', feedback === 'wrong' && 'animate-shake border-destructive')}
        />
        <button
          type="button"
          className={cn(SQUARE, (canNext || canCheck) && 'border-primary bg-primary text-primary-foreground')}
          {...tap(canNext ? onNext : onCheck)}
          disabled={!canNext && !canCheck}
          aria-label={canNext ? 'Câu tiếp' : 'Kiểm tra'}
        >
          {canNext ? <ArrowRight className="h-5 w-5" aria-hidden="true" /> : <Check className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
