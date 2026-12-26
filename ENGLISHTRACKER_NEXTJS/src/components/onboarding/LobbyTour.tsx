'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { getCurrentUser } from '@/lib/local-store';
import { isOfflineGuest } from '@/lib/offline';
import {
  getActiveOnboardingStudentId,
  getOnboardingState,
  subscribeOnboarding,
  updateOnboarding,
} from '@/lib/onboarding/store';
import { cn } from '@/lib/utils';
import { IS_ENGLISH } from '@/lib/language';

interface TourStep {
  selector: string;
  title: string;
  body: string;
}

const TOUR_STEPS: readonly TourStep[] = [
  {
    selector: '[data-tour="tools-bag"]',
    title: 'Túi Mê, Xu & Nâng cấp Tướng',
    body: 'Làm bài và đạt mục tiêu 50 từ đúng/ngày (+100 xu) để mở rương ở Túi Mê. Mở trùng Tướng hoặc dùng Túi Nâng Sao cộng +60 MP giúp Tướng lên 2★ (100 MP), 3★ (400 MP), 4★ (1.000 MP) và mở khóa Thẻ Quà.',
  },
  {
    selector: '[data-tour="station-missions"]',
    title: 'Bảng nhiệm vụ & Nộp bài',
    body: 'Xem các bài giáo viên giao theo hạn nộp. Làm lại bao nhiêu lần cũng được, hệ thống luôn giữ điểm cao nhất. Bài giáo viên đã đánh dấu xong giúp bạn sẽ đổi thành điểm thật khi bạn tự làm.',
  },
  {
    selector: '[data-tour="station-quickstudy"]',
    title: 'Học nhanh & Ôn từ',
    body: 'Vào nhanh quy trình Flashcard rồi Trắc nghiệm cho từng bộ từ, kết hợp lịch ôn 5 chặng (1 / 3 / 7 / 14 / 30 ngày) để nhớ từ lâu dài.',
  },
  {
    selector: '[data-tour="station-lessons"]',
    title: 'Thư viện bài học & Tự luyện',
    body: 'Kho đầy đủ 8 dạng bài (Nghe chép, Shadowing, Từ vựng, Ngữ cảnh, Trắc nghiệm, Luyện viết, Tài liệu PDF…) và Kho từ vựng để bạn tự luyện thêm bất cứ lúc nào.',
  },
  {
    selector: '[data-tour="help-button"]',
    title: IS_ENGLISH ? 'Trợ giúp ? & Sân Tập 2 từ' : 'Trợ giúp ?',
    body: 'Chạm nút Hướng dẫn (hoặc bấm phím ?) bất cứ lúc nào để xem lại luật chơi, bảng phím tắt đầy đủ, xem lại Tour Sảnh' + (IS_ENGLISH ? ' hoặc mở Sân Tập 2 từ.' : '.'),
  },
];

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface LobbyTourProps {
  ready: boolean;
  heroGateBlocked: boolean;
}

export function LobbyTour({ ready, heroGateBlocked }: LobbyTourProps) {
  const onboarding = useSyncExternalStore(subscribeOnboarding, getOnboardingState, getOnboardingState);
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });
  const [busy, setBusy] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const user = getCurrentUser();
  const isOnlineStudent = Boolean(user?.role === 'student' && !isOfflineGuest(user));
  const hydrated = getActiveOnboardingStudentId() !== null;

  const shouldShow =
    ready &&
    hydrated &&
    isOnlineStudent &&
    !heroGateBlocked &&
    !onboarding.lobbyTourCompleted &&
    !onboarding.lobbyTourDismissed;

  const step = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];

  const measureTarget = useCallback(() => {
    if (!shouldShow || typeof window === 'undefined') return;
    setViewport({ width: window.innerWidth, height: window.innerHeight });

    const el = document.querySelector(step.selector);
    if (!el) {
      setTargetRect(null);
      return;
    }

    const rect = el.getBoundingClientRect();
    const pad = 6;
    setTargetRect({
      top: Math.max(4, rect.top - pad),
      left: Math.max(4, rect.left - pad),
      width: Math.min(window.innerWidth - 8, rect.width + pad * 2),
      height: Math.min(window.innerHeight - 8, rect.height + pad * 2),
    });
  }, [shouldShow, step.selector]);

  useEffect(() => {
    if (!shouldShow) return;
    const el = document.querySelector(step.selector);
    if (el) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reducedMotion ? 'instant' : 'smooth' });
    }
    const raf = requestAnimationFrame(measureTarget);
    const timer = setTimeout(measureTarget, 220);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [shouldShow, step.selector, measureTarget]);

  const handleComplete = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      await updateOnboarding({ lobbyTourCompleted: true });
    } catch {
      // Optimistic state handles immediate dismissal.
    } finally {
      setBusy(false);
    }
  }, [busy]);

  const handleSkipOnce = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      await updateOnboarding({ lobbyTourDismissed: true });
    } catch {
      // Optimistic state handles immediate dismissal.
    } finally {
      setBusy(false);
    }
  }, [busy]);

  const handleDontShowAgain = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      await updateOnboarding({
        lobbyTourCompleted: true,
        lobbyTourDismissed: true,
        sandboxCompleted: true,
        sandboxDismissed: true,
      });
    } catch {
      // Optimistic state handles immediate dismissal.
    } finally {
      setBusy(false);
    }
  }, [busy]);

  useEffect(() => {
    if (!shouldShow) return;
    cardRef.current?.focus({ preventScroll: true });
  }, [shouldShow, stepIndex]);

  useEffect(() => {
    if (!shouldShow) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        void handleSkipOnce();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shouldShow, handleSkipOnce]);

  const cardStyle = useMemo(() => {
    const isMobile = viewport.width <= 640;
    if (isMobile || !targetRect) {
      return undefined;
    }
    const cardWidth = Math.min(400, viewport.width - 24);
    const spaceBelow = viewport.height - (targetRect.top + targetRect.height);
    const placeBelow = spaceBelow >= 260 || targetRect.top < 240;
    const top = placeBelow
      ? Math.min(viewport.height - 250, targetRect.top + targetRect.height + 14)
      : Math.max(12, targetRect.top - 245);
    const preferredLeft = targetRect.left + targetRect.width / 2 - cardWidth / 2;
    const left = Math.max(12, Math.min(viewport.width - cardWidth - 12, preferredLeft));
    return {
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      width: `${Math.round(cardWidth)}px`,
    };
  }, [targetRect, viewport]);

  if (!shouldShow) return null;

  const isLast = stepIndex === TOUR_STEPS.length - 1;
  const progressPct = ((stepIndex + 1) / TOUR_STEPS.length) * 100;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lobby-tour-title"
      className="fixed inset-0 z-50"
    >
      {/* 4-segment crisp dark scrim around spotlight target (zero backdrop-blur) */}
      {targetRect ? (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-x-0 top-0 bg-[#080b16]/75"
            style={{ height: `${targetRect.top}px` }}
            onClick={() => void handleSkipOnce()}
          />
          <div
            aria-hidden="true"
            className="fixed left-0 bg-[#080b16]/75"
            style={{
              top: `${targetRect.top}px`,
              width: `${targetRect.left}px`,
              height: `${targetRect.height}px`,
            }}
            onClick={() => void handleSkipOnce()}
          />
          <div
            aria-hidden="true"
            className="fixed right-0 bg-[#080b16]/75"
            style={{
              top: `${targetRect.top}px`,
              left: `${targetRect.left + targetRect.width}px`,
              height: `${targetRect.height}px`,
            }}
            onClick={() => void handleSkipOnce()}
          />
          <div
            aria-hidden="true"
            className="fixed inset-x-0 bottom-0 bg-[#080b16]/75"
            style={{ top: `${targetRect.top + targetRect.height}px` }}
            onClick={() => void handleSkipOnce()}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed rounded-[11px] border-2 border-[#f1c583] shadow-[0_0_0_2px_#080b16]"
            style={{
              top: `${targetRect.top}px`,
              left: `${targetRect.left}px`,
              width: `${targetRect.width}px`,
              height: `${targetRect.height}px`,
            }}
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-[#080b16]/75"
          onClick={() => void handleSkipOnce()}
        />
      )}

      <div
        ref={cardRef}
        tabIndex={-1}
        style={cardStyle}
        className={cn(
          'fixed z-10 rounded-[13px] border border-[#c99754] bg-[#f8f1e5] p-4 text-[#30283a] shadow-[0_18px_42px_rgba(8,11,22,0.5)] focus:outline-none',
          !cardStyle && 'inset-x-3 bottom-3 sm:inset-auto sm:bottom-6 sm:left-1/2 sm:w-[400px] sm:-translate-x-1/2',
        )}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold tabular-nums text-[#754925]">
            Bước {stepIndex + 1}/{TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={() => void handleSkipOnce()}
            disabled={busy}
            aria-label="Đóng hướng dẫn sảnh"
            className="inline-flex h-11 w-11 -mr-2 -mt-2 cursor-pointer items-center justify-center rounded-md text-[#4f4458] hover:bg-[#eadcc5] hover:text-[#30283a]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-[#e4d6c3]">
          <div
            className="h-full rounded-full bg-[#c9923f] transition-[width] duration-200 motion-reduce:transition-none"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <h2 id="lobby-tour-title" className="text-base font-bold leading-snug text-[#30283a]">
          {step.title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#4f4458]">
          {step.body}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {stepIndex > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setStepIndex((idx) => Math.max(0, idx - 1))}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-[8px] border border-[#a57b60] bg-[#f8f1e5] px-3 text-sm font-semibold text-[#30283a] hover:bg-[#eedbc1]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Trước
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => (isLast ? void handleComplete() : setStepIndex((idx) => idx + 1))}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#c99249] bg-[#f1c583] px-4 text-sm font-bold text-[#30283a] hover:bg-[#ffdaa0]"
            >
              <span>{isLast ? 'Hoàn tất' : 'Tiếp theo'}</span>
              {isLast ? <Check className="h-4 w-4" aria-hidden="true" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSkipOnce()}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[8px] px-2.5 text-xs font-semibold text-[#4f4458] hover:bg-[#eadcc5] hover:text-[#30283a]"
            >
              Bỏ qua lần này
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleDontShowAgain()}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[8px] px-2.5 text-xs font-semibold text-[#754925] underline underline-offset-2 hover:bg-[#eadcc5]"
            >
              Không nhắc lại
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
