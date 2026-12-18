'use client';

import { useState, type CSSProperties } from 'react';
import { Award, ChevronsUp, Film, Gift, Sword, Zap, type LucideIcon } from 'lucide-react';
import { HERO_CATALOG, type HeroCatalogEntry } from '@/lib/gacha/catalog';
import { RANKS } from '@/lib/gacha/rank';
import { buildBeats, type FactMode } from '@/lib/gacha/facts';
import { nextStarTarget, readyToUpgrade } from '@/lib/gacha/mastery';
import { upgradeCard } from '@/lib/gacha/store';
import { UpgradeCeremony } from './UpgradeCeremony';
import type { GachaCard } from '@/lib/gacha/api';
import { cn } from '@/lib/utils';
import { HeroArt } from './HeroArtCard';
import { FormLadder } from './FormLadder';
import { HeroSprite } from './HeroSprite';
import { usePixelStyle } from '@/lib/pixel-style';
import { CHIBI_SHEET_IDS } from '@/lib/chibi-sheet-ids';
import { FormCrest } from './FormMark';
import { formLabel, formOf } from '@/lib/gacha/forms';
import { useBattleTuning } from '@/components/exercises/vocabulary-blocks/battle-tuning';

const FACT_ICON: Record<string, LucideIcon> = { rank: Award, work: Film, school: Sword, ulti: Zap };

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

/** One owned hero: artwork header with the sprite, form and rank, a clear MP bar, the hero facts and the four forms. */
export function HeroCard({ card, factMode, onGift, className }: Props) {
  const [upgrading, setUpgrading] = useState(false);
  const [upgradeError, setUpgradeError] = useState('');
  const [ceremony, setCeremony] = useState<{ from: number; to: number } | null>(null);
  const hero = heroEntry(card.heroId);
  const style = usePixelStyle();
  const artStyle = useBattleTuning().heroArtStyle;
  if (!hero) return null;
  const newHero = artStyle !== 'roblox3d' && style === 'new' && CHIBI_SHEET_IDS.includes(hero.id);
  const next = nextStarTarget(card.star, card.mp);
  const facts = buildBeats(hero, factMode);
  const form = formOf(card.star);
  const rank = RANKS[hero.rank];

  const progressLabel = next
    ? `Tiến độ ${hero.name}: ${card.mp} trên ${next.target} MP để lên Hình thái ${formOf(card.star + 1).roman}`
    : `${hero.name} đã đạt Hình thái IV và mở khóa Thẻ Quà`;

  return (
    <article
      className={cn('overflow-hidden rounded-xl border-2 bg-surface', className)}
      style={{ borderColor: form.main, boxShadow: `0 0 0 1px rgba(0,0,0,.25), 0 6px 22px color-mix(in srgb, ${form.main} 38%, transparent)` } as CSSProperties}
      aria-label={hero.name}
    >
      <header className="relative flex items-center gap-3 overflow-hidden bg-[#0f1322] p-3 text-white">
        {newHero ? null : <HeroArt hero={hero} star={card.star} />}
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#0f1322]/95 via-[#0f1322]/75 to-[#0f1322]/35" />
        <span className="relative flex h-[112px] w-[144px] shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-[#171c30]/90" style={{ borderColor: form.main }}>
          {newHero ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/heroes/chibi/${hero.id}${card.star > 1 ? `_t${Math.min(4, card.star)}` : ''}.png`} alt={hero.name} width={112} height={112} style={{ imageRendering: 'pixelated' }} />
          ) : (
            <HeroSprite heroId={hero.id} form={card.star} scale={2} label={hero.name} />
          )}
        </span>
        <div className="relative min-w-0 space-y-1.5">
          <h3 className="truncate text-lg font-extrabold leading-tight">{hero.name}</h3>
          <p className="truncate text-xs text-white/80">{hero.work}</p>
          <span className="flex w-fit items-center gap-1.5 rounded-full bg-black/60 px-2 py-1 text-[10px] font-semibold uppercase leading-none tracking-wide">
            <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: rank.hue }} />{rank.vi}
          </span>
          <span className="flex items-center gap-2">
            <FormCrest star={card.star} size={26} />
            <span className="text-xs font-bold" style={{ color: form.hi }}>{formLabel(card.star)}</span>
          </span>
        </div>
      </header>

      <div className="space-y-3 p-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-foreground">
              <Zap size={13} strokeWidth={2} aria-hidden="true" />
              {next ? `${card.mp}/${next.target} MP` : `${card.mp} MP`}
            </span>
            <span className="text-secondary-foreground">{next ? `→ Hình thái ${formOf(card.star + 1).roman}` : 'Tối đa'}</span>
          </div>
          <div
            className="h-2.5 overflow-hidden rounded-full border border-border-strong bg-foreground/10"
            role="progressbar"
            aria-label={progressLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round((next?.ratio ?? 1) * 100)}
          >
            <div className="h-full transition-[width] duration-200" style={{ width: `${(next?.ratio ?? 1) * 100}%`, background: `linear-gradient(90deg, ${form.main}, ${form.hi})` }} />
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
          {facts.filter((f) => f.kind === 'school' || f.kind === 'ulti').map((fact) => (
            <div key={fact.kind} className="rounded-lg border border-border bg-rail px-2.5 py-1.5">
              <dt className="flex items-center gap-1 text-secondary-foreground">
                {(() => { const Icon = FACT_ICON[fact.kind]; return Icon ? <Icon size={12} strokeWidth={1.75} aria-hidden="true" /> : null; })()}
                {fact.label.en}{factMode === 'BI' && fact.label.vi ? ` · ${fact.label.vi}` : ''}
              </dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {fact.value.en}{factMode === 'BI' && fact.value.vi ? ` · ${fact.value.vi}` : ''}
              </dd>
            </div>
          ))}
        </dl>

        <FormLadder heroId={hero.id} star={card.star} />

        {readyToUpgrade(card) && !ceremony && (
          <div className="space-y-2 rounded-lg border-2 p-3" style={{ borderColor: formOf(card.star + 1).main }}>
            <p className="text-sm font-bold text-foreground">Đủ MP để lên Hình thái {formOf(card.star + 1).roman}</p>
            <button
              type="button"
              disabled={upgrading}
              onClick={async () => {
                setUpgrading(true);
                setUpgradeError('');
                try {
                  const next = await upgradeCard(card.heroId);
                  setCeremony({ from: card.star, to: next.star });
                } catch (e) {
                  setUpgradeError(e instanceof Error ? e.message : 'Chưa nâng cấp được. Thử lại sau.');
                } finally {
                  setUpgrading(false);
                }
              }}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-extrabold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              <ChevronsUp size={18} strokeWidth={2} aria-hidden="true" />
              {upgrading ? 'Đang nâng cấp…' : `Nâng cấp lên Hình thái ${formOf(card.star + 1).roman}`}
            </button>
            {upgradeError && <p role="alert" className="text-xs text-destructive">{upgradeError}</p>}
          </div>
        )}
        {ceremony && <UpgradeCeremony heroId={hero.id} name={hero.name} from={ceremony.from} to={ceremony.to} onClose={() => setCeremony(null)} />}

        {card.star >= 4 && onGift && (
          <button
            type="button"
            onClick={() => onGift(card)}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-bold text-primary-foreground hover:bg-primary/90"
          >
            <Gift size={16} strokeWidth={1.75} aria-hidden="true" />
            Gửi Thẻ quà cho bạn
          </button>
        )}
      </div>
    </article>
  );
}
