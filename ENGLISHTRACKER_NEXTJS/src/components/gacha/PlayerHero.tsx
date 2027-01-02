'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { HERO_CATALOG } from '@/lib/gacha/catalog';
import { getGachaState, getPlayStyle, refreshGachaState, subscribeGacha } from '@/lib/gacha/store';
import { heroEntry } from './HeroCard';
import { HeroSprite } from './HeroSprite';

/** The hero that stands for the student: the one they picked, else the one fixed for battles, else their highest-star card, else a sample. */
export function usePlayerHero() {
  const state = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  useEffect(() => { void refreshGachaState().catch(() => {}); }, []);
  const style = getPlayStyle();
  const fixed = style.hero === 'FIXED' ? state.cards.find((c) => c.heroId === style.fixedHeroId) : undefined;
  const chosen = state.cards.find((c) => c.heroId === style.avatarId);
  const card = chosen ?? fixed ?? [...state.cards].sort((a, b) => b.star - a.star)[0];
  return { hero: (card && heroEntry(card.heroId)) ?? HERO_CATALOG[0], form: card?.star ?? 1, owned: Boolean(card) };
}

/** Decoration only: the hero's sprite, hidden from screen readers. */
export function PlayerHero({ scale, className }: { scale: number; className?: string }) {
  const { hero, form } = usePlayerHero();
  return (
    <span className={className} aria-hidden="true">
      <HeroSprite heroId={hero.id} form={form} scale={scale} eager />
    </span>
  );
}
