'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { HeroCatalogEntry } from '@/lib/gacha/catalog';
import { RANKS } from '@/lib/gacha/rank';
import { formLabel, formOf } from '@/lib/gacha/forms';
import { FormCrest, FormGems } from './FormMark';
import { cardName, cardWork } from '@/lib/gacha/short-names';
import { HeroSprite } from './HeroSprite';
import { FACTION_ICON, FactionTag } from './FactionCrest';
import { FACTION_COLORS, frameColors } from '@/lib/gacha/factions';
import { SCHOOLS } from '@/components/exercises/vocabulary-blocks/hero-schools';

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

/** A hero card made from the hero's artwork, framed in its faction's colours (gold for legendary); the form is on the crest and gems. */
export function HeroArtCard({ hero, star, chip, variant, onClick, className = '' }: Props) {
  const rank = RANKS[hero.rank];
  const form = formOf(star);
  const [main, sub] = frameColors(hero.school, hero.legendary);
  const Emblem = FACTION_ICON[hero.school];
  // Only legendary cards glow (wider with each form); the rest cast an ordinary shadow.
  const shadow = hero.legendary ? `0 0 ${4 + form.n * 3}px color-mix(in srgb, ${main} 65%, transparent)` : '0 3px 10px rgba(0,0,0,.28)';
  const frame: CSSProperties = {
    padding: variant === 'trading' || hero.legendary ? 3 : 2,
    background: `linear-gradient(150deg, ${main}, ${sub} 50%, ${main})`,
    boxShadow: shadow,
  };
  const aspect = variant === 'trading' ? 'aspect-[5/7]' : 'aspect-[4/5]';
  const inner = (
    <span className={`group relative block w-full overflow-hidden bg-[#0f1322] ${aspect} ${variant === 'trading' ? 'rounded-[11px]' : ''}`}>
      <span className="absolute inset-0 transition-transform duration-300 group-hover:scale-[1.03]">
        <HeroArt hero={hero} star={star} />
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: `linear-gradient(to top,rgba(0,0,0,.92),color-mix(in srgb, ${FACTION_COLORS[hero.school][0]} 45%, transparent) 30%,transparent 60%)` }}
      />
      <Emblem aria-hidden="true" size={76} strokeWidth={1.25} className="pointer-events-none absolute -bottom-2 -right-3 text-white opacity-[.16]" />
      <span className="absolute left-1.5 right-1.5 top-1.5 flex items-start justify-between gap-1 sm:left-2 sm:right-2 sm:top-2">
        <RankPill rank={hero.rank} />
        <FormCrest star={star} size={30} />
      </span>
      <span className="absolute inset-x-2.5 bottom-2 block text-left text-white">
        <FactionTag school={hero.school} className="mb-1" />
        <span className="block truncate text-[13px] font-bold leading-tight">{cardName(hero.name)}</span>
        <span className="mb-1 block truncate text-[11px] leading-tight text-white/85">{cardWork(hero.work)}</span>
        <span className="flex items-center justify-between gap-2">
          <FormGems star={star} />
          {chip && <span className="whitespace-nowrap text-[11px] font-semibold tabular-nums text-white/90">{chip}</span>}
        </span>
      </span>
    </span>
  );
  const common = `block w-full overflow-hidden ${variant === 'trading' ? 'rounded-[13px]' : 'rounded-xl'} ${className}`;
  return onClick ? (
    <button type="button" onClick={onClick} aria-label={`${hero.name}, ${SCHOOLS[hero.school].name}, ${rank.vi}, ${formLabel(star)}. Xem chi tiết`} className={`${common} cursor-pointer transition-transform hover:-translate-y-0.5`} style={frame}>
      {inner}
    </button>
  ) : (
    <div className={common} style={frame} aria-label={`${hero.name}, ${SCHOOLS[hero.school].name}, ${rank.vi}, ${formLabel(star)}`}>{inner}</div>
  );
}
