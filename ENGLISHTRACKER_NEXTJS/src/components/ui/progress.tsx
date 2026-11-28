'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  tone?: 'accent' | 'success' | 'warning' | 'danger';
}

const barTones: Record<NonNullable<ProgressProps['tone']>, string> = {
  accent: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-destructive',
};

export function Progress({
  value = 0,
  max = 100,
  tone = 'accent',
  className,
  ...props
}: ProgressProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(pct)}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated', className)}
      {...props}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-200', barTones[tone])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
