'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { Star } from 'lucide-react';
import type { HeroCatalogEntry } from '@/lib/gacha/catalog';
import { RANKS } from '@/lib/gacha/rank';
import { HeroSprite } from './HeroSprite';

/** The hero's artwork (public/heroes/art/<id>.webp). Falls back to the pixel sprite when a hero has no file. */
function HeroArt({ hero, star }: { hero: HeroCatalogEntry; star: number }) {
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
    <span
      className="inline-flex max-w-full items-center gap-0.5 whitespace-nowrap rounded-full px-1.5 py-px text-[8px] font-bold uppercase tracking-normal text-white sm:gap-1 sm:px-2 sm:text-[9px] sm:tracking-wide"
      style={{ background: r.hue, textShadow: '0 1px 1px rgba(0,0,0,.5)' }}
    >
      <span aria-hidden="true">{r.icon}</span>{r.vi}
    </span>
  );
}

function StarRow({ count, size }: { count: number; size: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${count} sao`}>
      {Array.from({ length: 4 }, (_, i) => (
        <Star key={i} size={size} strokeWidth={1.5} aria-hidden="true" className={i < count ? 'fill-amber-400 text-amber-400' : 'text-white/40'} />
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
  const frame: CSSProperties = variant === 'trading'
    ? {
        padding: 4,
        background: legendary
          ? 'conic-gradient(from 200deg,#ffd24a,#fff6c2,#ff9d2e,#ffd24a,#fff6c2,#ffd24a)'
          : `conic-gradient(from 200deg,${hue},rgba(255,255,255,.6),${hue},color-mix(in srgb,${hue} 55%,transparent),${hue})`,
        boxShadow: `0 6px 18px color-mix(in srgb,${hue} 45%,transparent)`,
      }
    : {
        border: `3px solid ${hue}`,
        boxShadow: legendary ? `0 0 18px color-mix(in srgb,${hue} 66%,transparent)` : `0 2px 8px color-mix(in srgb,${hue} 33%,transparent)`,
      };
  const aspect = variant === 'trading' ? 'aspect-[5/7]' : 'aspect-[4/5]';
  const inner = (
    <span className={`relative block w-full overflow-hidden bg-black ${aspect} ${variant === 'trading' ? 'rounded-xl' : ''}`}>
      <HeroArt hero={hero} star={star} />
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: variant === 'trading' ? 'linear-gradient(to top,rgba(0,0,0,.9),rgba(0,0,0,.2) 35%,transparent 60%)' : `linear-gradient(to top,color-mix(in srgb,${hue} 87%,transparent),rgba(0,0,0,.65) 30%,transparent 62%)` }}
      />
      <span className="absolute left-1.5 right-1.5 top-1.5 flex items-center justify-between gap-1 sm:left-2 sm:right-2 sm:top-2">
        <RankPill rank={hero.rank} />
        {chip && <span className="rounded-full bg-black/55 px-2 py-px text-[10px] font-bold tabular-nums text-white">{chip}</span>}
      </span>
      <span className="absolute inset-x-2.5 bottom-2 block text-left text-white">
        <span className="block truncate text-sm font-extrabold" style={{ textShadow: '0 1px 4px #000' }}>{hero.name}</span>
        <span className="mb-0.5 block truncate text-[10px] opacity-80">{hero.work}</span>
        <StarRow count={star} size={12} />
      </span>
    </span>
  );
  const common = `block w-full overflow-hidden ${variant === 'trading' ? 'rounded-2xl' : 'rounded-xl'} ${className}`;
  return onClick ? (
    <button type="button" onClick={onClick} aria-label={`${hero.name}, ${rank.vi}, ${star} sao. Xem chi tiết`} className={`${common} cursor-pointer transition-transform hover:-translate-y-0.5`} style={frame}>
      {inner}
    </button>
  ) : (
    <div className={common} style={frame} aria-label={`${hero.name}, ${rank.vi}, ${star} sao`}>{inner}</div>
  );
}
