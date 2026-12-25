import type { GachaCard } from './api';
import { HERO_CATALOG } from './catalog';
import { formOf } from './forms';
import { nextStarTarget, readyToUpgrade } from './mastery';

export type SortableHeroCard = Pick<GachaCard, 'heroId' | 'star' | 'mp'>;
export type MpMeterStatus = 'progress' | 'ready' | 'max';

export interface HeroMpMeter {
  /** 0..100 integer for bar width & aria-valuenow. */
  percent: number;
  /** Compact 1-line label for cards: "45/100 MP" | "Đủ MP (150)" | "1200 MP · Tối đa". */
  label: string;
  status: MpMeterStatus;
  /** Full Vietnamese description for screen readers. */
  ariaLabel: string;
}

/** Consistent sort hint shown across HeroChest, BattleSetupSheet, and PvP HeroPicker. */
export const CHEST_SORT_HINT = 'Ưu tiên: Huyền thoại → Hình thái cao → MP';

const HERO_META_BY_ID = new Map<string, { legendary: boolean; name: string }>(
  HERO_CATALOG.map((h) => [h.id, { legendary: h.legendary, name: h.name }]),
);

export function isLegendaryHero(heroId: string): boolean {
  return HERO_META_BY_ID.get(heroId)?.legendary ?? false;
}

export function heroDisplayName(heroId: string): string {
  return HERO_META_BY_ID.get(heroId)?.name ?? heroId;
}

/**
 * Canonical hero card comparator:
 * 1. Legendary before non-legendary (unknown IDs treated as non-legendary)
 * 2. Higher star (form) first
 * 3. Higher MP first
 * 4. Display name A–Z (deterministic fallback to heroId)
 */
export function compareHeroCards(a: SortableHeroCard, b: SortableHeroCard): number {
  const legDiff = Number(isLegendaryHero(b.heroId)) - Number(isLegendaryHero(a.heroId));
  if (legDiff !== 0) return legDiff;

  const starDiff = b.star - a.star;
  if (starDiff !== 0) return starDiff;

  const mpDiff = b.mp - a.mp;
  if (mpDiff !== 0) return mpDiff;

  const nameDiff = heroDisplayName(a.heroId).localeCompare(heroDisplayName(b.heroId), 'en', { sensitivity: 'base' });
  if (nameDiff !== 0) return nameDiff;

  return a.heroId.localeCompare(b.heroId, 'en');
}

/** Returns a new array sorted by canonical chest priority without mutating input. */
export function sortHeroCards<T extends SortableHeroCard>(cards: readonly T[]): T[] {
  return [...cards].sort(compareHeroCards);
}

/** Computes MP bar percentage, compact label, status, and accessible description for a hero card. */
export function heroMpMeter(card: Pick<GachaCard, 'star' | 'mp'>): HeroMpMeter {
  const safeMp = Number.isFinite(card.mp) ? Math.max(0, Math.floor(card.mp)) : 0;
  const next = nextStarTarget(card.star, safeMp);

  if (next === null) {
    return {
      percent: 100,
      status: 'max',
      label: `${safeMp} MP · Tối đa`,
      ariaLabel: `Đã đạt Hình thái IV tối đa với ${safeMp} MP`,
    };
  }

  const nextRoman = formOf(card.star + 1).roman;
  if (readyToUpgrade({ star: card.star, mp: safeMp })) {
    return {
      percent: 100,
      status: 'ready',
      label: `Đủ MP (${safeMp})`,
      ariaLabel: `Đủ MP (${safeMp} trên ${next.target} MP) để lên Hình thái ${nextRoman}`,
    };
  }

  const percent = Math.min(99, Math.max(0, Math.round(next.ratio * 100)));
  return {
    percent,
    status: 'progress',
    label: `${safeMp}/${next.target} MP`,
    ariaLabel: `Tiến độ MP: ${safeMp} trên ${next.target} MP để lên Hình thái ${nextRoman}`,
  };
}
