'use client';

import { useCallback, useEffect, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import type { HelpTopicId } from '@/lib/onboarding/types';
import { cn } from '@/lib/utils';
import { HelpDialog } from './HelpDialog';

export interface HelpButtonProps {
  defaultTopic?: HelpTopicId;
  variant?: 'tower' | 'light' | 'ink';
  compact?: boolean;
  label?: string;
  dataTour?: string;
  enableShortcut?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<'tower' | 'light' | 'ink', string> = {
  tower:
    'border-[#4b526c] bg-[#262a41] text-[#f6efe4] hover:bg-[#313650] hover:border-[#777d9b] focus-visible:outline-2 focus-visible:outline-[#f1c583] focus-visible:outline-offset-2',
  light:
    'border-[#a57b60] bg-[#f8f1e5] text-[#30283a] hover:bg-[#eedbc1] hover:border-[#754925] focus-visible:outline-2 focus-visible:outline-[#1b4fa7] focus-visible:outline-offset-2',
  ink:
    'border-[#415D2D] bg-[#1C2D10] text-[#F8F2F4] hover:bg-[#243915] hover:border-[#5b8040] focus-visible:outline-2 focus-visible:outline-[#F2678E] focus-visible:outline-offset-2',
};

const ICON_CLASSES: Record<'tower' | 'light' | 'ink', string> = {
  tower: 'text-[#f1c583]',
  light: 'text-[#1b4fa7]',
  ink: 'text-[#F2678E]',
};

export function HelpButton({
  defaultTopic = 'lobby',
  variant = 'tower',
  compact = false,
  label = 'Hướng dẫn',
  dataTour,
  enableShortcut = true,
  className,
}: HelpButtonProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!enableShortcut || open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable], dialog[open], [role="dialog"]')) {
        return;
      }
      if (e.key.toLowerCase() === 'h' || e.key === '?') {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enableShortcut, open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-tour={dataTour}
        aria-label={`${label} (phím ?)`}
        title={`${label} (phím ?)`}
        className={cn(
          'inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[9px] border px-3 text-sm font-semibold whitespace-nowrap transition-colors',
          compact && 'min-w-[44px] px-2.5 sm:px-3',
          VARIANT_CLASSES[variant],
          className,
        )}
      >
        <HelpCircle className={cn('h-4 w-4 shrink-0', ICON_CLASSES[variant])} aria-hidden="true" />
        <span className={compact ? 'hidden sm:inline' : 'inline'}>{label}</span>
      </button>

      <HelpDialog open={open} onClose={close} defaultTopic={defaultTopic} />
    </>
  );
}
