'use client';

import { HeroSprite } from '@/components/gacha/HeroSprite';
import type { GachaCard } from '@/lib/gacha/api';

export function HeroPicker({
  cards,
  selected,
  onPick,
}: {
  cards: GachaCard[];
  selected: string | null;
  onPick: (heroId: string) => void;
}) {
  return (
    <div role="listbox" aria-label="Chọn hero" className="flex gap-2 overflow-x-auto pb-2">
      {cards.map((c) => (
        <button key={c.heroId} type="button" role="option" aria-selected={selected === c.heroId} onClick={() => onPick(c.heroId)}
          className={`flex h-[72px] w-[72px] shrink-0 items-end justify-center overflow-hidden rounded-md border-2 p-1 ${selected === c.heroId ? 'border-amber-300' : 'border-white/20 opacity-80'}`}>
          <HeroSprite heroId={c.heroId} form={Math.min(4, Math.max(0, c.star))} scale={1} label={c.heroId} />
        </button>
      ))}
    </div>
  );
}
