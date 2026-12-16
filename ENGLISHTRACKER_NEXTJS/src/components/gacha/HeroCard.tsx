'use client';

import type { CSSProperties } from 'react';
import { Award, Film, Gift, Sword, Zap, type LucideIcon } from 'lucide-react';
import { HERO_CATALOG, type HeroCatalogEntry } from '@/lib/gacha/catalog';
import { RANKS, rankCardVars } from '@/lib/gacha/rank';
import { buildBeats, type FactMode } from '@/lib/gacha/facts';
import { nextStarTarget } from '@/lib/gacha/mastery';
import type { GachaCard } from '@/lib/gacha/api';
import { cn } from '@/lib/utils';
import { FormLadder } from './FormLadder';
import { HeroSprite } from './HeroSprite';
import { FormCrest } from './FormMark';
import { formLabel, formOf } from '@/lib/gacha/forms';

const FACT_ICON: Record<string, LucideIcon> = { rank: Award, work: Film, weapon: Sword, ulti: Zap };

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

  const progressLabel = next
    ? `Tiến độ ${hero.name}: ${card.mp} trên ${next.target} MP để lên Hình thái ${formOf(card.star + 1).roman}`
    : `${hero.name} đã đạt Hình thái IV và mở khóa Thẻ Quà`;

  return (
    <article
      className={cn('space-y-3 rounded-lg border-[1.5px] bg-surface p-3', className)}
      style={{ ...rankCardVars(hero.rank), borderColor: 'var(--rank-border)', boxShadow: 'var(--rank-glow)', backgroundImage: 'linear-gradient(to bottom, color-mix(in srgb, var(--rank) 10%, transparent), transparent 50%)' } as CSSProperties}
      aria-label={hero.name}
    >
      <div className="flex items-center gap-3">
        <HeroSprite heroId={hero.id} form={card.star} scale={2} label={hero.name} />
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold text-foreground">{hero.name}</h3>
          <p className="truncate text-xs text-muted-foreground">{hero.work}</p>
          <span className="mb-1 mt-0.5 flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase leading-none tracking-wide text-foreground" style={{ borderColor: 'var(--rank-border)' }}><span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: RANKS[hero.rank].hue }} />{RANKS[hero.rank].vi}</span>
          <span className="flex items-center gap-2"><FormCrest star={card.star} size={26} /><span className="text-xs font-semibold text-foreground">{formLabel(card.star)}</span></span>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            <Zap size={12} strokeWidth={1.75} aria-hidden="true" />
            {next ? `${card.mp}/${next.target} MP → Hình thái ${formOf(card.star + 1).roman}` : `${card.mp} MP`}
          </span>
          <span>
            {next ? `còn ${next.remaining} MP` : 'Hình thái IV · Thẻ Quà'}
          </span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-rail"
          role="progressbar"
          aria-label={progressLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((next?.ratio ?? 1) * 100)}
        >
          <div className="h-full bg-primary transition-[width] duration-200" style={{ width: `${(next?.ratio ?? 1) * 100}%` }} />
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-x-3 gap-y-1 text-xs sm:grid-cols-2">
        {facts.map((fact) => (
          <div key={fact.kind}>
            <dt className="flex items-center gap-1 text-muted-foreground">
              {(() => { const Icon = FACT_ICON[fact.kind]; return Icon ? <Icon size={12} strokeWidth={1.75} aria-hidden="true" /> : null; })()}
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
          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-primary/40 bg-primary/10 px-3 text-sm font-semibold text-primary hover:bg-primary/15"
        >
          <Gift size={16} strokeWidth={1.75} aria-hidden="true" />
          Gửi Thẻ quà cho bạn
        </button>
      )}
    </article>
  );
}
