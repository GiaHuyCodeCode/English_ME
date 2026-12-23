'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, Dices, Search } from 'lucide-react';
import { HeroSprite } from '@/components/gacha/HeroSprite';
import { WARRIOR_ROSTER } from '@/components/exercises/vocabulary-blocks/combat-engine';
import type { GachaCard } from '@/lib/gacha/api';

export const heroName = (heroId: string | null | undefined) =>
  WARRIOR_ROSTER.find((w) => w.id === heroId)?.name ?? '';

/** A sheet listing the heroes the student owns; tapping one picks it and closes the sheet. */
export function HeroPicker({
  cards,
  selected,
  random,
  onPick,
  onRandom,
  onClose,
}: {
  cards: GachaCard[];
  selected: string | null;
  /** The hero is left to chance: another one is drawn for every game. */
  random: boolean;
  onPick: (heroId: string) => void;
  onRandom: () => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cards;
    return cards.filter((c) => (heroName(c.heroId) || c.heroId).toLowerCase().includes(q));
  }, [cards, query]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Chọn hero" onClick={(e) => e.stopPropagation()}
        className="tower-paper max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-xl p-4 sm:rounded-xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Hero của em ({cards.length})</h2>
          <button type="button" onClick={onClose} className="min-h-[44px] rounded-md border px-3 text-sm font-bold">Đóng</button>
        </div>
        {cards.length > 6 && (
          <label className="relative mb-3 block">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 opacity-60" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm hero…"
              className="min-h-[40px] w-full rounded-lg border border-current/20 bg-transparent pl-9 pr-3 text-base sm:text-sm"
            />
          </label>
        )}
        {cards.length === 0 && <p className="text-sm">Em chưa có hero nào. Mở rương để nhận hero đầu tiên.</p>}
        <div role="radiogroup" aria-label="Hero sở hữu" className="grid grid-cols-3 gap-2">
          {cards.length > 1 && !query.trim() && (
            <button type="button" role="radio" aria-checked={random}
              onClick={() => { onRandom(); onClose(); }}
              className={`relative flex min-w-0 cursor-pointer flex-col items-center gap-1 rounded-md border-2 p-2 transition-colors ${random ? 'border-amber-300 bg-amber-300/10' : 'border-current/20 hover:border-current/45'}`}>
              <span className="flex h-[72px] w-full items-center justify-center"><Dices size={40} aria-hidden="true" /></span>
              <span className="w-full truncate text-xs font-bold">Ngẫu nhiên</span>
              <span className="text-xs opacity-80">Mỗi lượt một hero</span>
              {random && <Check size={14} aria-hidden="true" className="absolute right-1 top-1" />}
            </button>
          )}
          {filtered.map((c) => {
            const on = !random && selected === c.heroId;
            return (
              <button key={c.heroId} type="button" role="radio" aria-checked={on}
                onClick={() => { onPick(c.heroId); onClose(); }}
                className={`relative flex min-w-0 cursor-pointer flex-col items-center gap-1 rounded-md border-2 p-2 transition-colors ${on ? 'border-amber-300 bg-amber-300/10' : 'border-current/20 hover:border-current/45'}`}>
                <span className="flex h-[72px] w-full items-end justify-center overflow-hidden">
                  <HeroSprite heroId={c.heroId} form={Math.min(4, Math.max(0, c.star))} scale={1} label="" />
                </span>
                <span className="w-full truncate text-xs font-bold">{heroName(c.heroId) || c.heroId}</span>
                <span className="text-xs opacity-80">{c.star}★</span>
                {on && <Check size={14} aria-hidden="true" className="absolute right-1 top-1" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
