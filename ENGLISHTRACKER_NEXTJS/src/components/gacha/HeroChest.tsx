'use client';

import { useState } from 'react';
import type { GachaCard } from '@/lib/gacha/api';
import type { FactMode } from '@/lib/gacha/facts';
import { EmptyState } from '@/components/ui/empty-state';
import { GiftDialog } from './GiftDialog';
import { HeroCard } from './HeroCard';

/** The student's heroes. Names and techniques stay in English. */
export function HeroChest({ cards, factMode, onChanged }: { cards: readonly GachaCard[]; factMode: FactMode; onChanged: () => void }) {
  const [giftHero, setGiftHero] = useState<string | null>(null);
  if (cards.length === 0) {
    return <EmptyState title="Rương còn trống" description="Mở túi ở tab Cửa hàng để có hero đầu tiên." />;
  }
  const sorted = [...cards].sort((a, b) => b.star - a.star || b.mp - a.mp);
  return (
    <>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" aria-label="Rương hero">
        {sorted.map((card) => (
          <li key={card.heroId}>
            <HeroCard card={card} factMode={factMode} onGift={(c) => setGiftHero(c.heroId)} />
          </li>
        ))}
      </ul>
      <GiftDialog heroId={giftHero} onClose={() => setGiftHero(null)} onSent={onChanged} />
    </>
  );
}
