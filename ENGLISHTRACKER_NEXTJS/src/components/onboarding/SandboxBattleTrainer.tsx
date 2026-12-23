'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Skull,
  Sword,
  Trophy,
  Volume2,
} from 'lucide-react';
import { HeroSprite } from '@/components/gacha/HeroSprite';
import { heroEntry } from '@/components/gacha/HeroCard';
import { Button } from '@/components/ui/button';
import { audioManager } from '@/lib/audio';
import { HERO_CATALOG } from '@/lib/gacha/catalog';
import type { GachaCard } from '@/lib/gacha/api';
import { getCurrentUser } from '@/lib/local-store';
import { isOfflineGuest } from '@/lib/offline';
import { SANDBOX_CARDS } from '@/lib/onboarding/sandbox-deck';
import { updateOnboarding } from '@/lib/onboarding/store';
import { cn } from '@/lib/utils';
import { HelpButton } from './HelpButton';

type TrainerStep = 0 | 1 | 2 | 3 | 4; // 4 = completed

/** One short line per step. The control the student should press blinks (see `guide-blink` in globals.css). */
const STEP_INSTRUCTIONS: Record<Exclude<TrainerStep, 4>, { title: string; guide: string }> = {
  0: { title: '1/4 · Nghe từ', guide: 'Bấm nút đang nháy: Nghe lại.' },
  1: { title: '2/4 · Xem gợi ý', guide: 'Bấm nút đang nháy: Gợi ý.' },
  2: { title: '3/4 · Gõ từ đầu', guide: 'Gõ "apple" vào ô đang nháy, rồi bấm Tấn công.' },
  3: { title: '4/4 · Gõ từ cuối', guide: 'Gõ "brave" vào ô đang nháy, rồi bấm Tấn công.' },
};

interface SandboxBattleTrainerProps {
  heroCard: GachaCard | null;
  returnTo: string;
}

export function SandboxBattleTrainer({ heroCard, returnTo }: SandboxBattleTrainerProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const speakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heroMotionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
      if (heroMotionTimerRef.current) clearTimeout(heroMotionTimerRef.current);
    };
  }, []);

  const [step, setStep] = useState<TrainerStep>(0);
  const [answer, setAnswer] = useState('');
  const [hintShown, setHintShown] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'info' | 'success' | 'warn'; text: string } | null>(null);
  const [bossHp, setBossHp] = useState(100);
  const [heroMotion, setHeroMotion] = useState<'idle' | 'hit'>('idle');
  const [speaking, setSpeaking] = useState(false);
  const [busyNav, setBusyNav] = useState(false);

  const resolvedHero = useMemo(() => {
    const entry = heroCard ? heroEntry(heroCard.heroId) : undefined;
    return {
      entry: entry ?? HERO_CATALOG[0],
      star: heroCard?.star ?? 1,
    };
  }, [heroCard]);

  const cardIndex = step >= 3 ? 1 : 0;
  const activeCard = SANDBOX_CARDS[cardIndex] ?? SANDBOX_CARDS[0];

  const user = getCurrentUser();
  const isOnlineStudent = Boolean(user?.role === 'student' && !isOfflineGuest(user));

  const speakCurrentWord = useCallback((word: string) => {
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    setSpeaking(true);
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      speakTimerRef.current = null;
      setSpeaking(false);
    };
    speakTimerRef.current = setTimeout(finish, 1800);
    try {
      audioManager.speak(
        word,
        0.9,
        undefined,
        undefined,
        undefined,
        () => setSpeaking(true),
        () => {
          if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
          finish();
        },
      );
    } catch {
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
      finish();
    }
  }, []);

  const handleListen = useCallback(() => {
    if (step === 4) return;
    speakCurrentWord(activeCard.word);
    if (step === 0) {
      setStep(1);
      setFeedback({ tone: 'success', text: 'Tốt! Giờ bấm Gợi ý.' });
    }
  }, [activeCard.word, speakCurrentWord, step]);

  const handleHint = useCallback(() => {
    if (step === 4) return;
    setHintShown(true);
    if (step === 1) {
      setStep(2);
      setFeedback({ tone: 'success', text: 'Gợi ý miễn phí. Giờ gõ từ vào ô.' });
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [step]);

  const triggerHeroPulse = useCallback((mode: 'hit') => {
    if (heroMotionTimerRef.current) clearTimeout(heroMotionTimerRef.current);
    setHeroMotion(mode);
    heroMotionTimerRef.current = setTimeout(() => {
      heroMotionTimerRef.current = null;
      setHeroMotion('idle');
    }, 260);
  }, []);

  const completeSandbox = useCallback(async () => {
    if (!isOnlineStudent) return;
    try {
      await updateOnboarding({ sandboxCompleted: true });
    } catch {
      // Optimistic state is already stored locally.
    }
  }, [isOnlineStudent]);

  const handleSubmitWord = useCallback(() => {
    if (step === 4) return;
    if (step < 2) {
      setFeedback({ tone: 'warn', text: 'Bấm nút đang nháy trước nhé.' });
      return;
    }

    const normalized = answer.trim().toLowerCase();
    const expected = activeCard.word.toLowerCase();

    if (normalized !== expected) {
      setFeedback({ tone: 'warn', text: `Chưa đúng. Gõ "${activeCard.word}" nhé (tập thử, không mất gì).` });
      return;
    }

    triggerHeroPulse('hit');
    setAnswer('');
    setHintShown(false);
    if (step === 2) {
      setBossHp(50);
      setStep(3);
      setFeedback({ tone: 'success', text: 'Trúng! Còn một từ nữa.' });
      speakCurrentWord(SANDBOX_CARDS[1].word);
      requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }
    setBossHp(0);
    setStep(4);
    setFeedback({ tone: 'success', text: 'Xong Sân Tập!' });
    void completeSandbox();
  }, [activeCard.word, answer, completeSandbox, speakCurrentWord, step, triggerHeroPulse]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control' && !e.repeat) {
        if (document.querySelector('[role="dialog"]')) return;
        e.preventDefault();
        handleListen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleListen]);

  const handleSkipSandbox = async () => {
    if (busyNav) return;
    setBusyNav(true);
    try {
      if (isOnlineStudent) {
        await updateOnboarding({ sandboxDismissed: true });
      }
    } catch {
      // Optimistic local state updated.
    }
    router.push(returnTo);
  };

  const handleDontShowAgain = async () => {
    if (busyNav) return;
    setBusyNav(true);
    try {
      if (isOnlineStudent) {
        await updateOnboarding({
          lobbyTourCompleted: true,
          lobbyTourDismissed: true,
          sandboxCompleted: true,
          sandboxDismissed: true,
        });
      }
    } catch {
      // Optimistic local state updated.
    }
    router.push(returnTo);
  };

  const handleRestart = () => {
    setStep(0);
    setAnswer('');
    setHintShown(false);
    setFeedback(null);
    setBossHp(100);
    setHeroMotion('idle');
  };

  const currentGuide = step < 4 ? STEP_INSTRUCTIONS[step] : null;
  const maskedWord = `${activeCard.word[0]} ${'_ '.repeat(Math.max(1, activeCard.word.length - 1)).trim()}`;

  return (
    <div className="space-y-4">
      <header className="tower-room-header flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/" className="tower-back inline-flex shrink-0" aria-label="Về sảnh">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Về sảnh</span>
          </Link>
          <div className="min-w-0">
            <h1 className="tower-heading text-lg sm:text-2xl">Sân Tập (2 từ)</h1>
            <p className="tower-info text-xs sm:text-sm">
              Tập thử: không tính điểm.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busyNav}
            onClick={() => void handleSkipSandbox()}
            className="tower-back inline-flex cursor-pointer"
          >
            Bỏ qua Sân Tập
          </button>
          <HelpButton defaultTopic="shortcuts" variant="tower" compact enableShortcut={false} />
        </div>
      </header>

      <div className="tower-paper tower-workbench space-y-5">
        {/* Arena Stage Frame (Learning Tower Night) */}
        <section
          aria-label="Khung sân tập"
          className="rounded-[13px] border border-[#333951] bg-[#101424] p-4 text-[#f6efe4]"
        >
          <div className="space-y-1 border-b border-[#333951] pb-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#b9bdd2]">HP Boss</span>
              <span className="font-mono tabular-nums text-[#f1c583]">{bossHp}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full border border-[#333951] bg-[#171c30]">
              <div className="h-full bg-[#34D399] transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${bossHp}%` }} />
            </div>
          </div>

          {/* Battle Sprites Row: Clean silhouettes on dark stage */}
          <div className="mt-4 grid grid-cols-2 items-center gap-4 py-2">
            <div className="flex flex-col items-center gap-2 text-center">
              <div
                className={cn(
                  'flex h-28 w-28 items-center justify-center overflow-hidden rounded-xl border border-[#333951] bg-[#171c30] transition-transform duration-200 motion-reduce:transition-none',
                  heroMotion === 'hit' && 'translate-x-3',
                )}
              >
                <HeroSprite
                  heroId={resolvedHero.entry.id}
                  form={resolvedHero.star}
                  scale={2.2}
                  className="shrink-0"
                  label={resolvedHero.entry.name}
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#f6efe4]">{resolvedHero.entry.name}</p>
                <p className="text-xs text-[#b9bdd2]">Hero của bạn</p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-2 text-center">
              <div
                className={cn(
                  'flex h-28 w-28 items-center justify-center rounded-xl border border-[#333951] bg-[#171c30] transition-opacity duration-200',
                  bossHp === 0 && 'opacity-40',
                )}
              >
                <Skull
                  className={cn(
                    'h-12 w-12',
                    bossHp === 0 ? 'text-[#64707e]' : 'text-[#f1c583]',
                  )}
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#f6efe4]">Hình nộm</p>
                <p className="text-xs text-[#b9bdd2]">
                  {bossHp === 0 ? 'Đã bị đánh bại' : `Từ ${cardIndex + 1}/${SANDBOX_CARDS.length}`}
                </p>
              </div>
            </div>
          </div>

        </section>

        {/* Active Step Instruction or Victory */}
        {step < 4 && currentGuide ? (
          <section className="space-y-4">
            <div className="rounded-lg border border-[#c99754] bg-[#fdf8ef] p-4">
              <h2 className="text-sm font-bold text-[#6b5a3a]">{currentGuide.title}</h2>
              <p className="mt-1 text-lg font-bold text-[#30283a]">{currentGuide.guide}</p>
              {feedback && (
                <p
                  role="status"
                  className={cn(
                    'mt-2.5 rounded-md border px-3 py-2 text-xs font-semibold',
                    feedback.tone === 'success' && 'border-[#1d6843]/40 bg-[#e2f5ea] text-[#145534]',
                    feedback.tone === 'warn' && 'border-[#89490b]/40 bg-[#fef1d8] text-[#754007]',
                    feedback.tone === 'info' && 'border-[#1b4fa7]/40 bg-[#e8effc] text-[#173f88]',
                  )}
                >
                  {feedback.text}
                </p>
              )}
            </div>

            {/* Word Controls + Input */}
            <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleListen}
                    className={cn(
                      'min-h-[44px]',
                      step === 0 ? 'guide-blink' : step === 1 && 'opacity-60',
                    )}
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    {speaking ? 'Đang phát…' : 'Nghe lại'}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleHint}
                    className={cn(
                      'min-h-[44px]',
                      step === 1 ? 'guide-blink' : step === 0 && 'opacity-60',
                    )}
                  >
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                    Gợi ý
                  </Button>

                </div>

                <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                  Từ {cardIndex + 1}/{SANDBOX_CARDS.length}
                </span>
              </div>

              {(hintShown || step >= 2) && (
                <div className="rounded-md border border-border bg-rail p-3 text-sm">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-mono text-sm font-bold tracking-wider text-foreground">
                      {maskedWord}
                    </span>
                    <span className="font-semibold text-foreground">{activeCard.meaning}</span>
                  </div>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmitWord();
                }}
                className="flex flex-col gap-2 sm:flex-row sm:items-center"
              >
                <label htmlFor="sandbox-word-input" className="sr-only">
                  Nhập từ tiếng Anh nghe được
                </label>
                <input
                  id="sandbox-word-input"
                  ref={inputRef}
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={`Gõ "${activeCard.word}"…`}
                  className={cn('min-h-[48px] flex-1 rounded-md border border-input bg-surface px-3.5 text-base font-semibold text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring', step >= 2 ? 'guide-blink' : 'opacity-60')}
                />
                <Button
                  type="submit"
                  className={cn('min-h-[48px] px-5 font-bold', step >= 2 ? 'guide-blink' : 'opacity-60')}
                >
                  <Sword className="h-4 w-4" aria-hidden="true" />
                  Tấn công
                </Button>
              </form>
            </div>
          </section>
        ) : (
          <section
            role="status"
            className="flex flex-col items-center gap-4 rounded-lg border border-[#a5d8bc] bg-[#edf8f1] p-6 text-center text-[#145534]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#a5d8bc] bg-white">
              <Trophy className="h-6 w-6 text-[#1d6843]" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold">Hoàn thành Sân Tập 2 từ!</h2>
              <p className="text-sm">
                Bạn đã biết Nghe lại, Gợi ý và Tấn công.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                onClick={() => router.push(returnTo)}
                className="tower-cta min-h-[44px] px-5 font-bold"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Vào học ngay
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleRestart}
                className="min-h-[44px]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Tập lại 2 từ
              </Button>
            </div>
          </section>
        )}

        <div className="text-center">
          <button
            type="button"
            disabled={busyNav}
            onClick={() => void handleDontShowAgain()}
            className="cursor-pointer text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            Không nhắc lại hướng dẫn
          </button>
        </div>
      </div>
    </div>
  );
}
