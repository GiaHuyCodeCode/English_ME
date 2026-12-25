'use client';

import { useEffect, useMemo, useState } from 'react';
import { Package, Zap } from 'lucide-react';
import type { GachaCard } from '@/lib/gacha/api';
import type { FactMode } from '@/lib/gacha/facts';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';
import { GiftDialog } from './GiftDialog';
import { Dialog } from '@/components/ui/dialog';
import { HeroCard, heroEntry } from './HeroCard';
import { HeroArtCard } from './HeroArtCard';
import { FormCrest } from './FormMark';
import { formOf } from '@/lib/gacha/forms';
import { readyToUpgrade } from '@/lib/gacha/mastery';
import { CHEST_SORT_HINT, sortHeroCards } from '@/lib/gacha/chest-sort';

type Filter = 0 | 1 | 2 | 3 | 4;

/** The student's heroes, filtered by star level. Names and techniques stay in English. */
export function HeroChest({ cards, factMode, onChanged, focusHero }: { cards: readonly GachaCard[]; factMode: FactMode; onChanged: () => void; focusHero?: string | null }) {
  const [giftHero, setGiftHero] = useState<string | null>(null);
  const [openHero, setOpenHero] = useState<string | null>(focusHero ?? null);
  useEffect(() => { if (focusHero) setOpenHero(focusHero); }, [focusHero]);
  const [filter, setFilter] = useState<Filter>(0);
  const counts = useMemo(() => {
    const c = [cards.length, 0, 0, 0, 0];
    for (const card of cards) c[card.star] += 1;
    return c;
  }, [cards]);
  const shown = useMemo(
    () => sortHeroCards(cards.filter((c) => filter === 0 || c.star === filter)),
    [cards, filter],
  );

  if (cards.length === 0) {
    return (
      <EmptyState
        icon={<Package size={20} strokeWidth={1.75} />}
        title="Rương còn trống"
        description="Mở rương ở tab Cửa hàng để có hero đầu tiên."
      />
    );
  }
  return (
    <section className="space-y-4" aria-label="Rương hero">
      <div className="flex flex-wrap items-start gap-2 rounded-lg border border-border bg-rail px-3.5 py-2.5 text-xs text-secondary-foreground">
        <Zap className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="leading-relaxed">
          <b className="text-foreground">Hình thái:</b>{' '}
          <span className="font-mono tabular-nums">100 MP → II · 400 → III · 1.000 → IV</span>
          <br />Mỗi từ đúng cộng MP. Mở trùng hero: +60 MP. Đủ MP thì mở hero và bấm Nâng cấp. Hình thái IV mở khóa Thẻ quà.
        </p>
      </div>

      <div role="radiogroup" aria-label="Lọc theo hình thái" className="flex flex-wrap gap-2">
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
            {f === 0 ? 'Tất cả' : (<><FormCrest star={f} size={20} /><span>{formOf(f).roman}</span></>)}
            <span className="tabular-nums text-xs text-muted-foreground">{counts[f]}</span>
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{CHEST_SORT_HINT}</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {shown.map((card) => {
          const hero = heroEntry(card.heroId);
          return hero ? (
            <li key={card.heroId}>
              <HeroArtCard hero={hero} star={card.star} chip={readyToUpgrade(card) ? 'Nâng cấp được' : `${card.mp} MP`} variant="trading" onClick={() => setOpenHero(card.heroId)} />
            </li>
          ) : null;
        })}
      </ul>
      <Dialog open={openHero !== null} onClose={() => setOpenHero(null)} title="Chi tiết hero">
        {(() => {
          const card = cards.find((c) => c.heroId === openHero);
          return card ? <HeroCard card={card} onGift={(c) => { setOpenHero(null); setGiftHero(c.heroId); }} /> : null;
        })()}
      </Dialog>
      <GiftDialog heroId={giftHero} onClose={() => setGiftHero(null)} onSent={onChanged} />
    </section>
  );
}
