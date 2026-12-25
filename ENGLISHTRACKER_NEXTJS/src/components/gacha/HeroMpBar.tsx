'use client';

import { heroMpMeter } from '@/lib/gacha/chest-sort';
import { formOf } from '@/lib/gacha/forms';
import { cn } from '@/lib/utils';

export interface HeroMpBarProps {
  star: number;
  mp: number;
  /** 'surface' = light student portal (BattleSetupSheet); 'dark' = dark tower-paper/navy (HeroPicker). */
  tone?: 'surface' | 'dark';
  className?: string;
}

/** Compact MP progress bar with WCAG AA contrast on both light and dark surfaces. */
export function HeroMpBar({ star, mp, tone = 'surface', className }: HeroMpBarProps) {
  const meter = heroMpMeter({ star, mp });
  const isDark = tone === 'dark';

  const labelClass =
    meter.status === 'ready'
      ? isDark
        ? 'text-emerald-300'
        : 'text-emerald-700'
      : isDark
        ? 'text-white/80'
        : 'text-muted-foreground';

  const trackClass = isDark ? 'bg-white/15' : 'bg-muted';

  const fillClass =
    meter.status === 'ready'
      ? isDark
        ? 'bg-emerald-400'
        : 'bg-emerald-600'
      : meter.status === 'max'
        ? isDark
          ? 'bg-teal-300'
          : 'bg-teal-600'
        : isDark
          ? ''
          : 'bg-primary';

  const fillStyle =
    meter.status === 'progress' && isDark
      ? { width: `${meter.percent}%`, background: formOf(star).main }
      : { width: `${meter.percent}%` };

  return (
    <span className={cn('block w-full space-y-0.5 text-left', className)}>
      <span className={cn('block truncate text-center text-[11px] font-semibold leading-tight tabular-nums', labelClass)}>
        {meter.label}
      </span>
      <span
        className={cn('block h-1.5 w-full overflow-hidden rounded-full', trackClass)}
        role="progressbar"
        aria-label={meter.ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={meter.percent}
      >
        <span className={cn('block h-full rounded-full transition-[width] duration-200', fillClass)} style={fillStyle} />
      </span>
    </span>
  );
}
