import React from 'react';

export interface ShortcutItem {
  key: string;      // e.g. "Ctrl", "Enter", "Space", "1-4", "←/→"
  label: string;    // e.g. "Nghe phát âm", "Kiểm tra", "Lật thẻ"
}

interface KeyboardShortcutGuideProps {
  shortcuts: ShortcutItem[];
  className?: string;
}

export function KeyboardShortcutGuide({ shortcuts, className = '' }: KeyboardShortcutGuideProps) {
  if (!shortcuts || shortcuts.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-2 shadow-sm backdrop-blur-md select-none transition-all ${className}`}>
      <span className="font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-[10px]">Phím tắt:</span>
      {shortcuts.map((item, idx) => (
        <div key={idx} className="flex items-center gap-1.5">
          <kbd className="inline-flex items-center justify-center min-w-[22px] px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-mono text-[11px] font-extrabold shadow-sm">
            {item.key}
          </kbd>
          <span className="font-medium text-slate-600 dark:text-slate-300">{item.label}</span>
          {idx < shortcuts.length - 1 && (
            <span className="text-slate-300 dark:text-slate-700 ml-1">•</span>
          )}
        </div>
      ))}
    </div>
  );
}
