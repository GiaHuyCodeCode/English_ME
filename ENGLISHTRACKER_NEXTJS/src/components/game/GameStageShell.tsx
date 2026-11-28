'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Heart,
  Star,
  Volume2,
  VolumeX,
  Swords,
  Headphones,
  ScrollText,
  Sparkles,
  RotateCcw,
  Map,
  Shield,
  Zap,
  AlertCircle,
} from 'lucide-react';
import { GameTemplate, calculateStars } from '@/lib/quest-map';
import {
  isSfxMuted,
  setSfxMuted,
  playClickSfx,
  playVictorySfx,
  playDefeatSfx,
  playUnlockSfx,
} from '@/lib/game-sfx';
import { getStudentAvatar } from '@/lib/local-store';
import { cn } from '@/lib/utils';

interface GameStageShellProps {
  title: string;
  template: GameTemplate;
  templateLabel: string;
  studentName?: string | null;
  isPractice?: boolean;
  resultScore?: number | null;
  liveProgress?: number;
  passThreshold?: number;
  errorMessage?: string | null;
  onRetry?: () => void;
  backHref?: string;
  children: React.ReactNode;
}

function TargetSprite({
  template,
  passed,
  hasResult,
}: {
  template: GameTemplate;
  passed: boolean;
  hasResult: boolean;
}) {
  if (template === 'battle') {
    return (
      <motion.div
        animate={
          hasResult && passed
            ? { scale: [1, 0.85, 0.75], opacity: 0.55, rotate: [0, -12, 8] }
            : { y: [0, -5, 0] }
        }
        transition={{ repeat: hasResult ? 0 : Infinity, duration: 2 }}
        className="h-14 w-14 rounded-2xl bg-gradient-to-br from-rose-400 to-orange-500 border-2 border-white shadow-md flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <svg viewBox="0 0 40 40" className="h-10 w-10">
          <circle cx="20" cy="21" r="13" fill="#fff1f2" />
          <path d="M11 12 L15 6 L18 12 Z" fill="#f43f5e" />
          <path d="M29 12 L25 6 L22 12 Z" fill="#f43f5e" />
          <circle cx="15.5" cy="19" r="2.3" fill="#0f172a" />
          <circle cx="24.5" cy="19" r="2.3" fill="#0f172a" />
          {hasResult && passed ? (
            <path d="M15 26 Q20 22 25 26" stroke="#0f172a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M14 25 Q20 29 26 25" stroke="#0f172a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          )}
        </svg>
      </motion.div>
    );
  }

  if (template === 'sound') {
    return (
      <motion.div
        animate={{ scale: hasResult && passed ? [1, 1.1, 1] : [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: 1.8 }}
        className="h-14 w-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-teal-600 border-2 border-white shadow-md flex items-center justify-center text-white shrink-0"
        aria-hidden="true"
      >
        <Headphones className="h-7 w-7" />
      </motion.div>
    );
  }

  return (
    <motion.div
      animate={hasResult && passed ? { y: [0, -6, 0], rotate: [0, -4, 4, 0] } : { y: [0, -3, 0] }}
      transition={{ repeat: Infinity, duration: 2 }}
      className="h-14 w-14 rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 border-2 border-white shadow-md flex items-center justify-center text-amber-950 shrink-0"
      aria-hidden="true"
    >
      <ScrollText className="h-7 w-7" />
    </motion.div>
  );
}

export function GameStageShell({
  title,
  template,
  templateLabel,
  studentName,
  isPractice = false,
  resultScore = null,
  liveProgress,
  passThreshold = 70,
  errorMessage = null,
  onRetry,
  backHref = '/',
  children,
}: GameStageShellProps) {
  const router = useRouter();
  const [muted, setMuted] = useState(false);
  const playedResultRef = useRef<number | null>(null);

  useEffect(() => {
    setMuted(isSfxMuted());
  }, []);

  const hasResult = resultScore !== null && resultScore !== undefined && Number.isFinite(resultScore);
  const safeScore = hasResult ? Math.max(0, Math.min(100, Math.round(resultScore!))) : 0;
  const passed = hasResult && safeScore >= passThreshold;
  const stars = hasResult ? calculateStars(safeScore, passThreshold) : 0;

  useEffect(() => {
    if (!hasResult) {
      playedResultRef.current = null;
      return;
    }
    if (playedResultRef.current === safeScore) return;
    playedResultRef.current = safeScore;
    if (safeScore >= passThreshold) {
      playVictorySfx();
      const timer = setTimeout(() => playUnlockSfx(), 380);
      return () => clearTimeout(timer);
    } else {
      playDefeatSfx();
    }
  }, [hasResult, safeScore, passThreshold]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSfxMuted(next);
    if (!next) playClickSfx();
  };

  const maxHearts = 3;
  const remainingHearts = hasResult
    ? safeScore >= 90
      ? 3
      : safeScore >= 70
        ? 2
        : safeScore >= 40
          ? 1
          : 0
    : maxHearts;

  const monsterHp = hasResult
    ? Math.max(0, 100 - safeScore)
    : liveProgress !== undefined
      ? Math.max(0, 100 - Math.max(0, Math.min(100, liveProgress)))
      : 100;

  const heroInitials = studentName ? getStudentAvatar(studentName) : 'HV';
  const TemplateIcon = template === 'sound' ? Headphones : template === 'chest' ? ScrollText : Swords;

  return (
    <div className="space-y-5">
      {/* Top 2D Cartoon Stage HUD */}
      <div className="rounded-3xl bg-[#fffbeb] border-4 border-amber-400 shadow-[0_6px_0_#d97706,0_12px_25px_rgba(15,23,42,0.12)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              router.push(backHref);
            }}
            className="h-10 px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs border-b-[3px] border-amber-600 active:border-b-0 active:translate-y-0.5 flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Về Bản đồ</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sky-100 border border-sky-300 text-sky-800 text-[11px] font-extrabold">
                <TemplateIcon className="h-3 w-3" />
                {templateLabel}
              </span>
              {isPractice && (
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-extrabold">
                  Luyện tập tự do
                </span>
              )}
            </div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate mt-0.5">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Hearts (HP) */}
          <div
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 border-2 border-rose-200"
            title="Sinh lực (HP)"
          >
            {Array.from({ length: maxHearts }).map((_, idx) => (
              <Heart
                key={idx}
                className={cn(
                  'h-4 w-4 transition-all',
                  idx < remainingHearts
                    ? 'fill-rose-500 text-rose-500 scale-100'
                    : 'fill-slate-200 text-slate-300 scale-90'
                )}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className="h-9 w-9 rounded-xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 flex items-center justify-center text-slate-700 cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* 2D Visual Arena Scene */}
      <div
        className={cn(
          'relative overflow-hidden rounded-3xl border-4 border-white shadow-[0_8px_0_rgba(15,23,42,0.14)] px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4',
          template === 'battle'
            ? 'bg-gradient-to-r from-[#1d4ed8] via-[#4f46e5] to-[#be123c]'
            : template === 'sound'
              ? 'bg-gradient-to-r from-[#0284c7] via-[#0d9488] to-[#059669]'
              : 'bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#10b981]'
        )}
      >
        {/* Hero Side */}
        <div className="flex items-center gap-3 z-10">
          <motion.div
            animate={!hasResult ? { y: [0, -4, 0] } : passed ? { scale: [1, 1.12, 1] } : undefined}
            transition={{ repeat: hasResult ? 0 : Infinity, duration: 1.8 }}
            className="h-14 w-14 rounded-2xl bg-gradient-to-br from-sky-300 to-blue-600 border-2 border-white shadow-lg flex items-center justify-center font-extrabold text-white text-base shrink-0"
          >
            {heroInitials}
          </motion.div>
          <div>
            <p className="text-xs font-extrabold text-amber-200 flex items-center gap-1">
              <Shield className="h-3.5 w-3.5" />
              <span>{studentName || 'Nhà thám hiểm'}</span>
            </p>
            <p className="text-xs font-semibold text-white/95 mt-0.5">
              {hasResult
                ? passed
                  ? 'Chiến thắng vang dội!'
                  : `Cố lên, đạt ≥ ${passThreshold}% để mở ải tiếp theo!`
                : template === 'battle'
                  ? 'Trả lời chính xác để hạ gục Quái vật ải!'
                  : template === 'sound'
                    ? 'Lắng nghe & phát âm để nạp đầy năng lượng!'
                    : 'Hoàn thành bài để mở rương kho báu!'}
            </p>
          </div>
        </div>

        {/* Center / Target Meter + 2D Sprite */}
        <div className="flex items-center gap-3.5 w-full sm:w-auto z-10">
          <div className="flex-1 sm:w-56 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-extrabold">
              <span className="text-amber-200 flex items-center gap-1">
                <Zap className="h-3.5 w-3.5" />
                {template === 'battle'
                  ? 'Máu Quái Vật'
                  : template === 'sound'
                    ? 'Độ Giải Mã Sóng Âm'
                    : 'Tiến Độ Mở Rương'}
              </span>
              <span className="font-mono text-white tabular-nums">
                {template === 'battle' ? `${monsterHp}%` : `${hasResult ? safeScore : liveProgress ?? 0}%`}
              </span>
            </div>
            <div className="h-3.5 rounded-full bg-slate-950/45 border border-white/30 overflow-hidden p-0.5">
              <motion.div
                initial={false}
                animate={{
                  width: `${
                    template === 'battle'
                      ? monsterHp
                      : hasResult
                        ? safeScore
                        : liveProgress ?? 12
                  }%`,
                }}
                transition={{ duration: 0.45 }}
                className={cn(
                  'h-full rounded-full',
                  template === 'battle'
                    ? 'bg-gradient-to-r from-rose-400 to-amber-300'
                    : template === 'sound'
                      ? 'bg-gradient-to-r from-cyan-300 to-emerald-300'
                      : 'bg-gradient-to-r from-amber-300 to-yellow-200'
                )}
              />
            </div>
          </div>

          <TargetSprite template={template} passed={passed} hasResult={hasResult} />
        </div>
      </div>

      {/* Inline Submission / Runtime Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 border-2 border-rose-300 px-4 py-3 flex items-center gap-2.5 text-rose-800 text-xs sm:text-sm font-bold shadow-sm"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Stage Clear / Result Banner */}
      {hasResult && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className={cn(
            'rounded-3xl border-4 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg',
            passed
              ? 'bg-emerald-50 border-emerald-400 shadow-[0_6px_0_#10b981]'
              : 'bg-rose-50 border-rose-400 shadow-[0_6px_0_#f43f5e]'
          )}
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={cn(
                    'h-8 w-8 transition-transform',
                    stars >= s
                      ? 'fill-amber-400 text-amber-500 drop-shadow scale-105'
                      : 'fill-slate-200 text-slate-300'
                  )}
                />
              ))}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className={cn('h-4 w-4', passed ? 'text-emerald-600' : 'text-rose-600')} />
                <p className="text-base font-extrabold text-slate-900">
                  {passed ? 'Vượt ải thành công!' : 'Chưa đủ điều kiện mở ải tiếp theo'}
                </p>
              </div>
              <p className="text-xs font-semibold text-slate-600 mt-0.5">
                Điểm số: <span className="font-mono font-extrabold text-slate-900">{safeScore}/100</span> · Mốc qua màn:{' '}
                <span className="font-mono font-extrabold">{passThreshold}%</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {onRetry && (
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  onRetry();
                }}
                className="flex-1 sm:flex-initial h-10 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-extrabold text-xs border-2 border-slate-300 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Chơi lại</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                router.push(backHref);
              }}
              className="flex-1 sm:flex-initial h-10 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs border-b-[3px] border-amber-600 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Map className="h-4 w-4" />
              <span>Về Bản đồ 2D</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Interactive Exercise Content */}
      <div className="rounded-3xl bg-white/95 border-2 border-white shadow-[0_8px_24px_rgba(15,23,42,0.12)] p-4 sm:p-6">
        {children}
      </div>
    </div>
  );
}
