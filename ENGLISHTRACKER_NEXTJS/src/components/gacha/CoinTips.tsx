'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { Coins } from 'lucide-react';
import { DEFAULT_COIN_RATES, type CoinRates } from '@/lib/gacha/coins-message';
import { getGachaState, subscribeGacha } from '@/lib/gacha/store';
import { CoinAmount } from './Stars';

const tips = (r: CoinRates) => [
  `Làm bài từ vựng được giao: xong một bài nhận +${r.base} coin (đúng dưới một nửa thì ít hơn), mỗi từ đúng thêm +${r.perCorrect} coin.`,
  `Luyện lại cùng một bài từ vựng trong ngày: lần 1, 2, 3 nhận ${r.practice1}%, ${r.practice2}%, ${r.practice3}% số coin.`,
  'Giữ chuỗi đúng liên tiếp 5, 10, 15, 20 để nhận thưởng thêm.',
  'Đủ 50 từ vựng đúng mỗi ngày: +100 coin. Duy trì 7 ngày liền được tặng 1 rương Khám phá.',
];

/** The coin chip (lobby and Túi Mê header). Tapping it lists the quickest ways to earn more coins. */
export function CoinTips({ coins, className }: { coins: number; className?: string }) {
  const rates = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState).config.coins ?? DEFAULT_COIN_RATES;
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
        className={className ?? 'inline-flex min-h-[44px] cursor-pointer items-center rounded-md border border-[#4b526c] bg-[#262a41] px-3 py-1.5 text-sm font-bold text-[#f1c583] tabular-nums hover:bg-[#313650]'}
      >
        <CoinAmount value={`${coins} coin`} size={16} />
      </button>
      {open && (
        <div
          id={panelId}
          role="region"
          aria-label="Mẹo kiếm coin"
          className="absolute right-0 top-full z-30 mt-2 w-[min(20rem,calc(100vw-2rem))] max-sm:fixed max-sm:inset-x-4 max-sm:top-auto max-sm:w-auto rounded-lg border-2 border-[#333951] bg-[#151a2e] p-3.5 text-sm text-[#f6efe4] shadow-lg"
        >
          <p className="mb-2 inline-flex items-center gap-1.5 font-bold">
            <Coins size={16} className="text-[#f1c583]" aria-hidden="true" />
            Học từ vựng để kiếm coin
          </p>
          <ul className="space-y-1.5 text-[#c4c9dc]">
            {tips(rates).map((t) => (
              <li key={t} className="leading-snug">{t}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
