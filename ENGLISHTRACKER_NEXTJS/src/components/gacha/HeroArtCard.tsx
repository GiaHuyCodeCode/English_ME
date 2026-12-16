'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { HeroCatalogEntry } from '@/lib/gacha/catalog';
import { RANKS } from '@/lib/gacha/rank';
import { formLabel, formOf } from '@/lib/gacha/forms';
import { FormCrest, FormGems } from './FormMark';
import { cardName, cardWork } from '@/lib/gacha/short-names';
import { HeroSprite } from './HeroSprite';

/** NEXT_PUBLIC_CHIBI_ART=false switches Túi Mê back to the old artwork without a code change. */
const CHIBI_ART = !(process.env.NEXT_PUBLIC_CHIBI_ART === 'false' || process.env.NEXT_PUBLIC_CHIBI_ART === '0');

/** The hero's artwork (public/heroes/art/<id>.webp). Falls back to the pixel sprite when a hero has no file. */
export function HeroArt({ hero, star }: { hero: HeroCatalogEntry; star: number }) {
  const [missing, setMissing] = useState(false);
  const [noChibi, setNoChibi] = useState(!CHIBI_ART);
  if (!noChibi) {
    // New chibi base (front view, 128px frame, hero 100px tall). Pixel-art, so it is scaled with nearest-neighbour.
    const hue = RANKS[hero.rank].hue;
    return (
      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 38%, color-mix(in srgb, ${hue} 38%, #1a1630) 0%, #0d1020 78%)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/heroes/chibi/${hero.id}.png`}
          alt={hero.name}
          loading="lazy"
          decoding="async"
          onError={() => setNoChibi(true)}
          className="absolute left-1/2 top-[2%] h-[84%] w-auto -translate-x-1/2"
          style={{ imageRendering: 'pixelated', aspectRatio: '1 / 1' }}
        />
      </div>
    );
  }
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

/** A hero card made from the hero's artwork, framed in the colour of its form (the rank is on the pill). */
export function HeroArtCard({ hero, star, chip, variant, onClick, className = '' }: Props) {
  const rank = RANKS[hero.rank];
  const form = formOf(star);
  // The frame carries the form (platinum, gold, rose gold, diamond) and glows more as the form grows; the rank stays on the pill.
  const glow = [0, 0.3, 0.45, 0.7][form.n - 1];
  const edge = form.main;
  const shadow = `0 3px 12px rgba(0,0,0,.3)${glow ? `, 0 0 ${10 + form.n * 5}px color-mix(in srgb, ${form.main} ${Math.round(glow * 100)}%, transparent)` : ''}`;
  const frame: CSSProperties = variant === 'trading'
    ? {
        padding: 2,
        background: `linear-gradient(150deg, ${form.hi}, ${edge} 45%, ${form.hi})`,
        boxShadow: shadow,
      }
    : { border: `2px solid ${edge}`, boxShadow: shadow };
  const aspect = variant === 'trading' ? 'aspect-[5/7]' : 'aspect-[4/5]';
  const inner = (
    <span className={`relative block w-full overflow-hidden bg-black ${aspect} ${variant === 'trading' ? 'rounded-[11px]' : ''}`}>
      <HeroArt hero={hero} star={star} />
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to top,rgba(0,0,0,.88),rgba(0,0,0,.45) 32%,transparent 60%)' }}
      />
      {form.n === 4 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{ background: 'linear-gradient(115deg,transparent 35%,rgba(255,255,255,.16) 47%,rgba(124,243,255,.12) 53%,rgba(255,150,210,.12) 60%,transparent 72%)' }}
        />
      )}
      <span className="absolute left-1.5 right-1.5 top-1.5 flex items-start justify-between gap-1 sm:left-2 sm:right-2 sm:top-2">
        <RankPill rank={hero.rank} />
        <FormCrest star={star} size={30} />
      </span>
      <span className="absolute inset-x-2.5 bottom-2 block text-left text-white">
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
    <button type="button" onClick={onClick} aria-label={`${hero.name}, ${rank.vi}, ${formLabel(star)}. Xem chi tiết`} className={`${common} cursor-pointer transition-transform hover:-translate-y-0.5`} style={frame}>
      {inner}
    </button>
  ) : (
    <div className={common} style={frame} aria-label={`${hero.name}, ${rank.vi}, ${formLabel(star)}`}>{inner}</div>
  );
}
