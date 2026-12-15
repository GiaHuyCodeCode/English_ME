'use client';

import { useEffect } from 'react';

const AUTO_HIDE_MS = 9000;

/**
 * Hero chủ lực: shown over the arena right after a streak milestone. The hero has already been upgraded (that is the
 * default), so ignoring the prompt keeps it; "Đổi hero" swaps in a fresh random hero instead.
 */
export default function HeroChoicePrompt({ heroName, onUpgrade, onSwap }: {
  heroName: string;
  onUpgrade: () => void;
  onSwap: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onUpgrade, AUTO_HIDE_MS);
    return () => clearTimeout(t);
  }, [onUpgrade]);
  return (
    <div role="group" aria-label="Chọn hero" className="absolute inset-x-0 bottom-2 z-30 flex flex-col items-center gap-1 px-2">
      <p className="rounded bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">Chuỗi đạt mốc! {heroName} đã mạnh hơn</p>
      <div className="flex gap-2">
        <button type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={onUpgrade}
          className="rounded-md bg-amber-400 px-3 py-1.5 text-sm font-bold text-black shadow">⬆ Nâng cấp {heroName}</button>
        <button type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={onSwap}
          className="rounded-md bg-slate-700 px-3 py-1.5 text-sm font-bold text-white shadow">🔄 Đổi hero</button>
      </div>
    </div>
  );
}
