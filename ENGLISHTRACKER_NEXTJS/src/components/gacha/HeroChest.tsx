'use client';

import { useMemo, useState } from 'react';
import { Package } from 'lucide-react';
import type { GachaCard } from '@/lib/gacha/api';
import type { FactMode } from '@/lib/gacha/facts';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';
import { GiftDialog } from './GiftDialog';
import { HeroCard } from './HeroCard';
import { Stars } from './Stars';

type Filter = 0 | 1 | 2 | 3 | 4;

/** The student's heroes, filtered by star level. Names and techniques stay in English. */
export function HeroChest({ cards, factMode, onChanged }: { cards: readonly GachaCard[]; factMode: FactMode; onChanged: () => void }) {
  const [giftHero, setGiftHero] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>(0);
  const counts = useMemo(() => {
    const c = [cards.length, 0, 0, 0, 0];
    for (const card of cards) c[card.star] += 1;
    return c;
  }, [cards]);

  if (cards.length === 0) {
    return (
      <EmptyState
        icon={<Package size={20} strokeWidth={1.75} />}
        title="Rương còn trống"
        description="Mở rương ở tab Cửa hàng để có hero đầu tiên."
      />
    );
  }
  const shown = cards.filter((c) => filter === 0 || c.star === filter).sort((a, b) => b.star - a.star || b.mp - a.mp);
  return (
    <section className="space-y-4" aria-label="Rương hero">
      <div role="radiogroup" aria-label="Lọc theo sao" className="flex flex-wrap gap-2">
        {([0, 4, 3, 2, 1] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={filter === f}
            disabled={f !== 0 && counts[f] === 0}
            onClick={() => setFilter(f)}
            className={cn(
              'inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40',
              filter === f ? 'border-primary bg-primary/10 text-foreground' : 'border-border text-muted-foreground hover:bg-rail',
            )}
          >
            {f === 0 ? 'Tất cả' : <Stars count={f} size={13} />}
            <span className="tabular-nums text-xs text-muted-foreground">{counts[f]}</span>
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {shown.map((card) => (
          <li key={card.heroId}>
            <HeroCard card={card} factMode={factMode} onGift={(c) => setGiftHero(c.heroId)} />
          </li>
        ))}
      </ul>
      <GiftDialog heroId={giftHero} onClose={() => setGiftHero(null)} onSent={onChanged} />
    </section>
  );
}
