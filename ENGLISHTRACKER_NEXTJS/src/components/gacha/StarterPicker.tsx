'use client';

import { useState } from 'react';
import { gachaApi, type OpenResult } from '@/lib/gacha/api';
import { cn } from '@/lib/utils';
import { ChestArt } from './ChestArt';

export const STARTER_CHESTS = 4;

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
              <button
                type="button"
                onClick={open}
                disabled={busy || isOpen}
                aria-label={isOpen ? `Rương ${i + 1} đã mở` : `Mở rương ${i + 1}`}
                className={cn(
                  'flex w-full cursor-pointer flex-col items-center gap-2 rounded-md border border-amber-300 bg-white/70 p-3 transition-transform enabled:hover:-translate-y-0.5 enabled:active:translate-y-0',
                  isOpen && 'cursor-default opacity-45 grayscale',
                )}
              >
                <ChestArt kind="THUONG" lift={isOpen ? 1 : 0} className="h-16 w-[72px]" />
                <span className="text-sm font-semibold text-foreground">{isOpen ? 'Đã mở' : `Mở rương ${i + 1}`}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}
