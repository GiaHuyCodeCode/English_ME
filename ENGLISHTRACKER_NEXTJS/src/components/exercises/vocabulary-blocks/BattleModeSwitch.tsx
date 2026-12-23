'use client';

import { useRef, type KeyboardEvent } from 'react';
import { Clapperboard, ListChecks, Swords, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { BattleMode } from './battle-mode';

export const MODES: { id: BattleMode; label: string; hint: string; Icon: LucideIcon }[] = [
  { id: 'simple', label: 'Simple', hint: 'Chỉ làm bài, không có khung chiến đấu', Icon: ListChecks },
  { id: 'normal', label: 'Normal', hint: 'Khung chiến đấu như thường lệ', Icon: Swords },
  { id: 'cinematic', label: 'Cinematic', hint: 'Chiến đấu điện ảnh: camera zoom theo đòn, cận cảnh đại chiêu của Hero', Icon: Clapperboard },
];

interface BattleModeSwitchProps {
  mode: BattleMode;
  onChange: (mode: BattleMode) => void;
  className?: string;
}

/** Three-way choice of how much of the battle is on screen. One tab stop; arrow keys move between the modes. */
export function BattleModeSwitch({ mode, onChange, className }: BattleModeSwitchProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (event: KeyboardEvent, from: number) => {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const to = (from + step + MODES.length) % MODES.length;
    onChange(MODES[to].id);
    buttons.current[to]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label="Chế độ khung chiến đấu"
      className={cn('inline-flex h-8 items-stretch gap-0.5 rounded-md border border-border bg-rail p-0.5', className)}
    >
      {MODES.map(({ id, label, hint, Icon }, index) => {
        const active = id === mode;
        return (
          <button
            key={id}
            ref={(el) => { buttons.current[index] = el; }}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${label}: ${hint}`}
            title={hint}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(id)}
            onKeyDown={(event) => move(event, index)}
            className={cn(
              // The hit area reaches past the 32px bar so a thumb can find it.
              'relative inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded-sm border px-2 text-xs font-medium transition-colors duration-150 after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[""] sm:px-2.5',
              active
                ? 'border-border-strong bg-surface-elevated text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

interface BattleModeNoticeProps {
  notice: 'demoted' | 'suggestSimple';
  onSimple: () => void;
  onDismiss: () => void;
}

/** One line beside the switch: what the frame guard did, or an offer to make the lesson lighter. */
export function BattleModeNotice({ notice, onSimple, onDismiss }: BattleModeNoticeProps) {
  const button = 'cursor-pointer rounded-sm border border-border-strong bg-surface-elevated px-2 py-0.5 text-xs font-medium text-foreground';
  return (
    <p role="status" className="inline-flex min-w-0 items-center gap-2 rounded-md border border-border bg-rail px-2 py-1 text-xs text-secondary-foreground">
      <span className="min-w-0 truncate">{notice === 'demoted' ? 'Đã chuyển Normal để mượt hơn' : 'Máy hơi chậm, thử Simple?'}</span>
      {notice === 'suggestSimple' && <button type="button" className={button} onClick={onSimple}>Chuyển</button>}
      <button type="button" className={button} onClick={onDismiss}>{notice === 'demoted' ? 'OK' : 'Để sau'}</button>
    </p>
  );
}
