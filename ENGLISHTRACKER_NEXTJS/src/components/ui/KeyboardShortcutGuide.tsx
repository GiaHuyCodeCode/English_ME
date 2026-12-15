import React from 'react';
import { cn } from '@/lib/utils';

export interface ShortcutItem {
  key: string;
  label: string;
}

interface KeyboardShortcutGuideProps {
  shortcuts: ShortcutItem[];
  className?: string;
}

export function KeyboardShortcutGuide({ shortcuts, className = '' }: KeyboardShortcutGuideProps) {
  if (!shortcuts || shortcuts.length === 0) return null;

  return (
    <div
      className={cn(
        'hidden [@media(hover:hover)_and_(pointer:fine)]:flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground bg-rail border border-border rounded-md px-3.5 py-2 select-none',
        className
      )}
    >
      <span className="font-medium text-muted-foreground">Phím tắt:</span>
      {shortcuts.map((item, idx) => (
        <div key={idx} className="flex items-center gap-1.5">
          <kbd className="inline-flex items-center justify-center min-w-[22px] px-1.5 py-0.5 rounded-sm bg-surface-elevated text-foreground border border-border-strong font-mono text-xs font-medium">
            {item.key}
          </kbd>
          <span className="text-secondary-foreground">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
