'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { Star } from 'lucide-react';
import type { HeroCatalogEntry } from '@/lib/gacha/catalog';
import { RANKS } from '@/lib/gacha/rank';
import { cardName, cardWork } from '@/lib/gacha/short-names';
import { HeroSprite } from './HeroSprite';

/** The hero's artwork (public/heroes/art/<id>.webp). Falls back to the pixel sprite when a hero has no file. */
export function HeroArt({ hero, star }: { hero: HeroCatalogEntry; star: number }) {
  const [missing, setMissing] = useState(false);
  if (missing) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-neutral-900">
        <HeroSprite heroId={hero.id} form={star} scale={3} label={hero.name} />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/heroes/art/${hero.id}.webp`}
      alt={hero.name}
      loading="lazy"
      decoding="async"
      onError={() => setMissing(true)}
      className="absolute inset-0 h-full w-full object-cover"
      style={{ objectPosition: '50% 22%' }}
    />
  );
}

function RankPill({ rank }: { rank: HeroCatalogEntry['rank'] }) {
  const r = RANKS[rank];
  return (
    <span className="inline-flex max-w-full items-center gap-1 whitespace-nowrap rounded-full bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold normal-case leading-none tracking-normal text-white sm:gap-1.5 sm:px-2 sm:uppercase sm:tracking-wide">
      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: r.hue }} />
      <span className="truncate">{r.vi}</span>
    </span>
  );
}

function StarRow({ count, size }: { count: number; size: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${count} sao`}>
      {Array.from({ length: 4 }, (_, i) => (
        <Star key={i} size={size} strokeWidth={1.5} aria-hidden="true" className={i < count ? 'fill-amber-400 text-amber-400' : 'text-white/45'} />
      ))}
    </span>
  );
}

interface Props {
  hero: HeroCatalogEntry;
  star: number;
  /** Shown as a small chip in the top corner (the Rương uses it for MP). */
  chip?: string;
  /** "poster": Siêu tập cell with a solid rank frame. "trading": Rương card with a foil border. */
  variant: 'poster' | 'trading';
  onClick?: () => void;
  className?: string;
}

/** A hero card made from the hero's artwork, framed in the colour of its rank (Huyền Thoại: gold, glowing). */
export function HeroArtCard({ hero, star, chip, variant, onClick, className = '' }: Props) {
  const rank = RANKS[hero.rank];
  const legendary = hero.rank === 'huyen_thoai';
  const hue = rank.hue;
  const edge = `color-mix(in srgb, ${hue} ${legendary ? 85 : 60}%, transparent)`;
  const frame: CSSProperties = variant === 'trading'
    ? {
        padding: 2,
        background: `linear-gradient(150deg, ${edge}, color-mix(in srgb, ${hue} 25%, transparent) 55%, ${edge})`,
        boxShadow: '0 4px 14px rgba(0,0,0,.28)',
      }
    : { border: `1.5px solid ${edge}`, boxShadow: '0 2px 8px rgba(0,0,0,.22)' };
  const aspect = variant === 'trading' ? 'aspect-[5/7]' : 'aspect-[4/5]';
  const inner = (
    <span className={`relative block w-full overflow-hidden bg-black ${aspect} ${variant === 'trading' ? 'rounded-[11px]' : ''}`}>
      <HeroArt hero={hero} star={star} />
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to top,rgba(0,0,0,.88),rgba(0,0,0,.45) 32%,transparent 60%)' }}
      />
      <span className="absolute left-1.5 right-1.5 top-1.5 flex items-center justify-between gap-1 sm:left-2 sm:right-2 sm:top-2">
        <RankPill rank={hero.rank} />
      </span>
      <span className="absolute inset-x-2.5 bottom-2 block text-left text-white">
        <span className="block truncate text-[13px] font-bold leading-tight">{cardName(hero.name)}</span>
        <span className="mb-1 block truncate text-[11px] leading-tight text-white/85">{cardWork(hero.work)}</span>
        <span className="flex items-center justify-between gap-2">
          <StarRow count={star} size={12} />
          {chip && <span className="whitespace-nowrap text-[11px] font-semibold tabular-nums text-white/90">{chip}</span>}
        </span>
      </span>
    </span>
  );
  const common = `block w-full overflow-hidden ${variant === 'trading' ? 'rounded-[13px]' : 'rounded-xl'} ${className}`;
  return onClick ? (
    <button type="button" onClick={onClick} aria-label={`${hero.name}, ${rank.vi}, ${star} sao. Xem chi tiết`} className={`${common} cursor-pointer transition-transform hover:-translate-y-0.5`} style={frame}>
      {inner}
    </button>
  ) : (
    <div className={common} style={frame} aria-label={`${hero.name}, ${rank.vi}, ${star} sao`}>{inner}</div>
  );
}
