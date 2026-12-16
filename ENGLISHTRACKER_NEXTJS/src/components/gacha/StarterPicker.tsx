'use client';

import { useEffect, useRef, useState } from 'react';
import { gachaApi, type OpenResult } from '@/lib/gacha/api';
import { cn } from '@/lib/utils';
import { PixelChest } from './PixelChest';
import { useChestTap } from './ChestTap';

export const STARTER_CHESTS = 4;
/** Lets the rattle and sparks play before the opening scene covers the screen. */
const TAP_EFFECT_MS = 650;

function StarterChest({ index, isOpen, busy, onOpen }: { index: number; isOpen: boolean; busy: boolean; onOpen: () => void }) {
  const chest = useChestTap();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      onClick={() => {
        if (busy || isOpen) return;
        chest.tap();
        timer.current = setTimeout(onOpen, TAP_EFFECT_MS);
      }}
      disabled={busy || isOpen}
      aria-label={isOpen ? `Rương ${index + 1} đã mở` : `Mở rương ${index + 1}`}
      className={cn(
        'flex w-full cursor-pointer flex-col items-center gap-2 rounded-md border border-amber-300 bg-white/70 p-3 transition-transform enabled:hover:-translate-y-0.5 enabled:active:translate-y-0',
        isOpen && 'cursor-default opacity-45 grayscale',
      )}
    >
      <span className={`${chest.className} relative block`}>
        <PixelChest kind="THUONG" lift={isOpen ? 1 : 0} className="h-16 w-[72px]" />
        {chest.sparks}
      </span>
      <span className="text-sm font-semibold text-foreground">{isOpen ? 'Đã mở' : `Mở rương ${index + 1}`}</span>
    </button>
  );
}

interface Props {
  left: number;
  onDone: () => void;
  onResult: (result: OpenResult) => void;
}

/** The four free starter chests: each one is its own chest, and the student opens them one by one. */
export function StarterPicker({ left, onDone, onResult }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const opened = STARTER_CHESTS - left;

  const open = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const results = await gachaApi.starter();
      if (results?.length) onResult(results[0]);
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không mở được rương khởi đầu.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Rương khởi đầu" className="space-y-3 rounded-lg border border-amber-400 bg-amber-50 p-4">
      <div className="space-y-1">
        <h2 className="text-base font-bold text-foreground">{STARTER_CHESTS} rương khởi đầu miễn phí</h2>
        <p className="text-sm text-muted-foreground">Mỗi rương cho bạn một hero mới, không trùng nhau. Chạm vào từng rương để mở. Còn {left} rương.</p>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: STARTER_CHESTS }, (_, i) => {
          const isOpen = i < opened;
          return (
            <li key={i}>
              <StarterChest index={i} isOpen={isOpen} busy={busy} onOpen={open} />
            </li>
          );
        })}
      </ul>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}
