'use client';

import { Clock, Send, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface AutoSubmitCountdownBannerProps {
  secondsLeft: number | null;
  isActive: boolean;
  isSubmitting?: boolean;
  onSubmitNow: () => void;
  onCancel: () => void;
  className?: string;
}

export function AutoSubmitCountdownBanner({
  secondsLeft,
  isActive,
  isSubmitting = false,
  onSubmitNow,
  onCancel,
  className,
}: AutoSubmitCountdownBannerProps) {
  if (!isActive || secondsLeft === null) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-primary/40 bg-surface-elevated px-4 py-3 text-foreground shadow-sm',
        className
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-primary/35 bg-primary/15 text-primary">
          <Clock className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground tabular-nums">
            Tự động nộp sau {secondsLeft}s
          </p>
          <p className="text-xs text-secondary-foreground">
            Bạn có thể nộp ngay hoặc hủy tự nộp để rà soát lại bài.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
          className="min-h-[44px]"
        >
          <XCircle className="h-4 w-4" aria-hidden="true" />
          Hủy tự nộp
        </Button>
        <Button
          type="button"
          onClick={onSubmitNow}
          disabled={isSubmitting}
          loading={isSubmitting}
          className="min-h-[44px]"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          Nộp ngay
        </Button>
      </div>
    </div>
  );
}
