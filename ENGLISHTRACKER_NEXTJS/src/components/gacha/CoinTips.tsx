'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Coins } from 'lucide-react';
import { CoinAmount } from './Stars';

const TIPS = [
  'Làm bài luyện tập mỗi ngày: xong một bài nhận +20 coin.',
  'Trả lời đúng nhiều từ: mỗi từ đúng +1,5 coin.',
  'Giữ chuỗi đúng liên tiếp 5, 10, 15, 20 để nhận thưởng thêm.',
  'Đủ 50 từ mỗi ngày: +100 coin. Duy trì 7 ngày liền được tặng 1 rương Khám phá.',
];

/** The coin chip in the Túi Mê header. Tapping it lists the quickest ways to earn more coins. */
export function CoinTips({ coins }: { coins: number }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${coins} coin. Xem cách kiếm coin`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-[44px] cursor-pointer items-center rounded-md border border-amber-400/50 bg-amber-100/60 px-3 py-1.5 text-sm font-bold text-amber-900 tabular-nums hover:bg-amber-100"
      >
        <CoinAmount value={`${coins} coin`} size={16} />
      </button>
      {open && (
        <div
          id={panelId}
          role="region"
          aria-label="Mẹo kiếm coin"
          className="absolute right-0 top-full z-30 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-lg border border-border bg-surface p-3.5 text-sm text-foreground shadow-lg"
        >
          <p className="mb-2 inline-flex items-center gap-1.5 font-bold">
            <Coins size={16} className="text-amber-700" aria-hidden="true" />
            Luyện tập để kiếm thêm coin
          </p>
          <ul className="space-y-1.5 text-secondary-foreground">
            {TIPS.map((t) => (
              <li key={t} className="leading-snug">{t}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
