'use client';

import { HERO_CATALOG, type HeroCatalogEntry } from '@/lib/gacha/catalog';
import { buildBeats, type FactMode } from '@/lib/gacha/facts';
import { nextStarTarget } from '@/lib/gacha/mastery';
import type { GachaCard } from '@/lib/gacha/api';
import { cn } from '@/lib/utils';
import { FormLadder } from './FormLadder';
import { HeroSprite } from './HeroSprite';

const BY_ID = new Map(HERO_CATALOG.map((h) => [h.id as string, h]));

export function heroEntry(id: string): HeroCatalogEntry | undefined {
  return BY_ID.get(id);
}

interface Props {
  card: GachaCard;
  factMode: FactMode;
  onGift?: (card: GachaCard) => void;
  className?: string;
}

/** One owned hero: sprite, English name, work, stars, Mastery bar, hero facts and the four forms. */
export function HeroCard({ card, factMode, onGift, className }: Props) {
  const hero = heroEntry(card.heroId);
  if (!hero) return null;
  const next = nextStarTarget(card.star, card.mp);
  const facts = buildBeats(hero, factMode);

  return (
    <article className={cn('space-y-3 rounded-lg border border-border bg-surface p-3', className)} aria-label={hero.name}>
      <div className="flex items-center gap-3">
        <HeroSprite heroId={hero.id} form={card.star} scale={2} label={hero.name} />
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold text-foreground">{hero.name}</h3>
          <p className="truncate text-xs text-muted-foreground">{hero.work}</p>
          <p className="text-amber-500" aria-label={`${card.star} sao`}>
            {'★'.repeat(card.star)}<span className="text-border">{'★'.repeat(4 - card.star)}</span>
          </p>
        </div>
      </div>

      <div>
        <div className="flex justify-between text-[11px] text-muted-foreground">
          <span>Mastery {card.mp} MP</span>
          <span>{next ? `còn ${next.remaining} MP lên ★${card.star + 1}` : 'Đã đạt ★4'}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-rail" role="progressbar" aria-valuemin={0} aria-valuemax={100}
          aria-valuenow={Math.round((next?.ratio ?? 1) * 100)}>
          <div className="h-full bg-primary" style={{ width: `${(next?.ratio ?? 1) * 100}%` }} />
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-x-3 gap-y-1 text-xs sm:grid-cols-2">
        {facts.map((fact) => (
          <div key={fact.kind}>
            <dt className="text-muted-foreground">
              {fact.label.en}{factMode === 'BI' && fact.label.vi ? ` · ${fact.label.vi}` : ''}
            </dt>
            <dd className="font-medium text-foreground">
              {fact.value.en}{factMode === 'BI' && fact.value.vi ? ` · ${fact.value.vi}` : ''}
            </dd>
          </div>
        ))}
      </dl>

      <FormLadder heroId={hero.id} star={card.star} />

      {card.star >= 4 && onGift && (
        <button
          type="button"
          onClick={() => onGift(card)}
          className="w-full cursor-pointer rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/15"
        >
          Gửi Thẻ quà cho bạn
        </button>
      )}
    </article>
  );
}
