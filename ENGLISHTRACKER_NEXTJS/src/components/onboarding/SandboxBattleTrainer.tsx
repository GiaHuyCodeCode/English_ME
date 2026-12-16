'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Heart,
  Lightbulb,
  RotateCcw,
  Shield,
  Skull,
  Sword,
  Trophy,
  Volume2,
} from 'lucide-react';
import { HeroSprite } from '@/components/gacha/HeroSprite';
import { heroEntry } from '@/components/gacha/HeroCard';
import { Button } from '@/components/ui/button';
import { KeyboardShortcutGuide, type ShortcutItem } from '@/components/ui/KeyboardShortcutGuide';
import { audioManager } from '@/lib/audio';
import { HERO_CATALOG } from '@/lib/gacha/catalog';
import type { GachaCard } from '@/lib/gacha/api';
import { getCurrentUser } from '@/lib/local-store';
import { isOfflineGuest } from '@/lib/offline';
import { SANDBOX_CARDS } from '@/lib/onboarding/sandbox-deck';
import { updateOnboarding } from '@/lib/onboarding/store';
import { cn } from '@/lib/utils';
import { HelpButton } from './HelpButton';

type TrainerStep = 0 | 1 | 2 | 3 | 4 | 5; // 5 = completed

const COMPACT_SHORTCUTS: ShortcutItem[] = [
  { key: 'Ctrl', label: 'Nghe lại' },
  { key: 'Enter', label: 'Nộp / Parry' },
  { key: '1–4 / A–D', label: 'Trắc nghiệm' },
  { key: 'Space', label: 'Lật thẻ / Ghi âm' },
  { key: '← / →', label: 'Chuyển câu' },
  { key: 'R', label: 'Chơi lại' },
  { key: 'Esc / H', label: 'Sảnh / Trợ giúp' },
];

const STEP_INSTRUCTIONS: Record<Exclude<TrainerStep, 5>, { title: string; guide: string }> = {
  0: {
    title: 'Bước 1/5 · Nghe phát âm từ thứ nhất',
    guide: 'Nhấn nút "Nghe lại" hoặc phím Ctrl trên bàn phím để nghe từ mẫu.',
  },
  1: {
    title: 'Bước 2/5 · Mở Gợi ý không trừ điểm',
    guide: 'Nhấn nút "Gợi ý" để xem chữ cái đầu, phiên âm IPA và nghĩa tiếng Việt.',
  },
  2: {
    title: 'Bước 3/5 · Gõ đáp án và tung đòn',
    guide: 'Gõ từ "apple" vào ô trả lời rồi nhấn Enter (hoặc nút Tấn công) để đánh Boss.',
  },
  3: {
    title: 'Bước 4/5 · Kích hoạt Parry đỡ đòn Boss',
    guide: 'Thanh Nộ Boss đã đầy! Nhấn nút "Parry" (hoặc phím Enter khi ô trống) để phản công.',
  },
  4: {
    title: 'Bước 5/5 · Tung đòn kết liễu từ thứ hai',
    guide: 'Nghe phát âm (Ctrl), gõ từ "brave" và nhấn Enter để hoàn tất Sân Tập.',
  },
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
  const [bossRage, setBossRage] = useState(25);
  const [hearts, setHearts] = useState(3);
  const [heroMotion, setHeroMotion] = useState<'idle' | 'hit' | 'parry'>('idle');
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
    if (step === 5) return;
    speakCurrentWord(activeCard.word);
    if (step === 0) {
      setStep(1);
      setFeedback({ tone: 'success', text: 'Tốt lắm! Bây giờ hãy thử mở Gợi ý.' });
    }
  }, [activeCard.word, speakCurrentWord, step]);

  const handleHint = useCallback(() => {
    if (step === 5) return;
    setHintShown(true);
    if (step === 1) {
      setStep(2);
      setFeedback({ tone: 'success', text: 'Gợi ý không trừ điểm! Hãy gõ "apple" rồi nhấn Enter.' });
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [step]);

  const triggerHeroPulse = useCallback((mode: 'hit' | 'parry') => {
    if (heroMotionTimerRef.current) clearTimeout(heroMotionTimerRef.current);
    setHeroMotion(mode);
    heroMotionTimerRef.current = setTimeout(() => {
      heroMotionTimerRef.current = null;
      setHeroMotion('idle');
    }, 260);
  }, []);

  const handleParry = useCallback(() => {
    if (step !== 3) return;
    triggerHeroPulse('parry');
    setBossRage(15);
    setStep(4);
    setHintShown(false);
    setAnswer('');
    setFeedback({
      tone: 'success',
      text: 'Parry chuẩn xác! Thanh Nộ Boss đã hạ. Nghe từ "brave" và gõ đáp án cuối.',
    });
    speakCurrentWord(SANDBOX_CARDS[1].word);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [speakCurrentWord, step, triggerHeroPulse]);

  const completeSandbox = useCallback(async () => {
    if (!isOnlineStudent) return;
    try {
      await updateOnboarding({ sandboxCompleted: true });
    } catch {
      // Optimistic state is already stored locally.
    }
  }, [isOnlineStudent]);

  const handleSubmitWord = useCallback(() => {
    if (step === 5) return;
    if (step === 3 && answer.trim() === '') {
      handleParry();
      return;
    }

    const normalized = answer.trim().toLowerCase();
    const expected = activeCard.word.toLowerCase();

    if (step < 2) {
      setFeedback({
        tone: 'warn',
        text: step === 0 ? 'Hãy bấm "Nghe lại" (hoặc phím Ctrl) trước ở bước 1.' : 'Hãy bấm "Gợi ý" ở bước 2 trước khi gõ.',
      });
      return;
    }

    if (normalized !== expected) {
      setHearts((h) => Math.max(0, h - 1));
      setFeedback({
        tone: 'warn',
        text: `Chưa khớp ("${answer.trim() || 'trống'}"). Trong Sân Tập bạn cứ thử lại: đáp án là "${activeCard.word}".`,
      });
      return;
    }

    if (step === 2) {
      triggerHeroPulse('hit');
      setBossHp(50);
      setBossRage(90);
      setAnswer('');
      setHintShown(false);
      setStep(3);
      setFeedback({
        tone: 'info',
        text: 'Trúng đòn! Boss nổi giận — nhấn "Parry" (hoặc Enter khi ô trống) để đỡ đòn.',
      });
      return;
    }

    if (step === 4) {
      triggerHeroPulse('hit');
      setBossHp(0);
      setBossRage(0);
      setAnswer('');
      setStep(5);
      setFeedback({
        tone: 'success',
        text: 'Hoàn thành Sân Tập 2 từ! Bạn đã sẵn sàng bước vào bài học thật.',
      });
      void completeSandbox();
    }
  }, [activeCard.word, answer, completeSandbox, handleParry, step, triggerHeroPulse]);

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
    setBossRage(25);
    setHearts(3);
    setHeroMotion('idle');
  };

  const currentGuide = step < 5 ? STEP_INSTRUCTIONS[step] : null;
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
            <h1 className="tower-heading text-lg sm:text-2xl">Sân Tập chiến đấu (2 từ)</h1>
            <p className="tower-info text-xs sm:text-sm">
              Chế độ tập thử: không tính điểm, không mất lượt, không cộng xu/MP.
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
          <button
            type="button"
            disabled={busyNav}
            onClick={() => void handleDontShowAgain()}
            className="tower-back inline-flex cursor-pointer"
          >
            Không nhắc lại hướng dẫn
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
          {/* Top HUD: Hearts, Boss HP, Boss Rage */}
          <div className="grid grid-cols-1 gap-3 border-b border-[#333951] pb-3 sm:grid-cols-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#b9bdd2]">Tim Hero (minh họa)</p>
              <div className="flex items-center gap-1.5" aria-label={`${hearts} trên 3 tim`}>
                {[1, 2, 3].map((idx) => (
                  <Heart
                    key={idx}
                    className={cn(
                      'h-4 w-4 transition-opacity duration-200',
                      idx <= hearts ? 'fill-[#f43f5e] text-[#f43f5e]' : 'text-[#4b526c] opacity-40',
                    )}
                    aria-hidden="true"
                  />
                ))}
                <span className="ml-1 font-mono text-xs tabular-nums text-[#f6efe4]">{hearts}/3</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#b9bdd2]">HP Boss Tập Sự</span>
                <span className="font-mono tabular-nums text-[#f1c583]">{bossHp}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#171c30] border border-[#333951]">
                <div
                  className="h-full bg-[#34D399] transition-[width] duration-200 motion-reduce:transition-none"
                  style={{ width: `${bossHp}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1 text-[#b9bdd2]">
                  <Flame className="h-3.5 w-3.5 text-[#f1c583]" aria-hidden="true" />
                  Nộ Boss
                </span>
                <span className="font-mono tabular-nums text-[#f1c583]">{bossRage}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#171c30] border border-[#333951]">
                <div
                  className={cn(
                    'h-full transition-[width] duration-200 motion-reduce:transition-none',
                    bossRage >= 80 ? 'bg-[#F2573E]' : 'bg-[#f1c583]',
                  )}
                  style={{ width: `${bossRage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Battle Sprites Row: Clean silhouettes on dark stage */}
          <div className="mt-4 grid grid-cols-2 items-center gap-4 py-2">
            <div className="flex flex-col items-center gap-2 text-center">
              <div
                className={cn(
                  'flex h-28 w-28 items-center justify-center rounded-xl border border-[#333951] bg-[#171c30] transition-transform duration-200 motion-reduce:transition-none',
                  heroMotion === 'hit' && 'translate-x-3',
                  heroMotion === 'parry' && '-translate-y-1 border-[#f1c583]',
                )}
              >
                <HeroSprite
                  heroId={resolvedHero.entry.id}
                  form={resolvedHero.star}
                  scale={3}
                  label={resolvedHero.entry.name}
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#f6efe4]">{resolvedHero.entry.name}</p>
                <p className="text-xs text-[#b9bdd2]">Hero của bạn ({resolvedHero.star}★)</p>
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
                    bossHp === 0 ? 'text-[#64707e]' : bossRage >= 80 ? 'text-[#F2573E]' : 'text-[#f1c583]',
                  )}
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#f6efe4]">Hình Nộm Tháp Học</p>
                <p className="text-xs text-[#b9bdd2]">
                  {bossHp === 0 ? 'Đã bị đánh bại' : `Từ ${cardIndex + 1}/${SANDBOX_CARDS.length}`}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-3 rounded-lg border border-[#333951] bg-[#171c30] px-3 py-2 text-xs leading-relaxed text-[#b9bdd2]">
            Lưu ý Tim Hero &amp; Nộ Boss: Hết tim chỉ tạo kịch tính nhập vai. Bài tập thật vẫn chấm điểm chính xác theo đáp án và giữ kỷ lục cao nhất (KEPT_BEST).
          </p>
        </section>

        {/* Active Step Instruction or Victory */}
        {step < 5 && currentGuide ? (
          <section className="space-y-4">
            <div className="rounded-lg border border-[#c99754] bg-[#fdf8ef] p-4">
              <h2 className="text-base font-bold text-[#30283a]">{currentGuide.title}</h2>
              <p className="mt-1 text-sm text-[#4f4458]">{currentGuide.guide}</p>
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
                      step === 0 && 'ring-2 ring-primary ring-offset-2',
                    )}
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    {speaking ? 'Đang phát…' : 'Nghe lại'}
                    <kbd className="ml-1 rounded border border-border-strong bg-surface px-1.5 py-0.5 font-mono text-xs">Ctrl</kbd>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleHint}
                    className={cn(
                      'min-h-[44px]',
                      step === 1 && 'ring-2 ring-primary ring-offset-2',
                    )}
                  >
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                    Gợi ý
                  </Button>

                  <Button
                    type="button"
                    variant={step === 3 ? 'primary' : 'outline'}
                    disabled={step !== 3}
                    onClick={handleParry}
                    className={cn(
                      'min-h-[44px]',
                      step === 3 && 'ring-2 ring-[#f1c583] ring-offset-2',
                    )}
                  >
                    <Shield className="h-4 w-4" aria-hidden="true" />
                    Parry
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
                    <span className="font-mono text-xs text-muted-foreground">{activeCard.phonetic}</span>
                    <span className="font-semibold text-foreground">{activeCard.meaning}</span>
                  </div>
                  <p className="mt-1 text-xs text-secondary-foreground">{activeCard.example}</p>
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
                  placeholder={
                    step === 3
                      ? 'Nhấn Parry hoặc Enter để đỡ đòn…'
                      : `Gõ "${activeCard.word}" rồi nhấn Enter…`
                  }
                  className="min-h-[48px] flex-1 rounded-md border border-input bg-surface px-3.5 text-base font-semibold text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <Button
                  type="submit"
                  className="min-h-[48px] px-5 font-bold"
                >
                  <Sword className="h-4 w-4" aria-hidden="true" />
                  {step === 3 && answer.trim() === '' ? 'Parry' : 'Tấn công'}
                  <kbd className="ml-1 rounded border border-border-strong bg-surface/80 px-1.5 py-0.5 font-mono text-xs text-foreground">
                    Enter
                  </kbd>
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
                Bạn đã nắm đủ thao tác Nghe lại, Gợi ý, Tấn công và Parry mà không tốn lượt hay xu.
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

        <KeyboardShortcutGuide shortcuts={COMPACT_SHORTCUTS} />
      </div>
    </div>
  );
}
