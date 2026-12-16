'use client';

import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { HERO_CATALOG, type HeroCatalogEntry } from '@/lib/gacha/catalog';
import { collectionTeaser, type FactMode } from '@/lib/gacha/facts';
import { RANKS, rankCardVars } from '@/lib/gacha/rank';
import type { GachaCard } from '@/lib/gacha/api';
import { cn } from '@/lib/utils';
import { HeroSprite } from './HeroSprite';
import { Stars } from './Stars';

/**
 * 100 cells grouped by series (the anime or manhwa the hero comes from). Unowned cells are identical "?" cells with the series name; tapping one shows a
 * single vague teaser. Hero art for heroes the student does not own is never requested.
 */
export function CollectionGrid({ cards, factMode }: { cards: readonly GachaCard[]; factMode: FactMode }) {
  const owned = useMemo(() => new Map(cards.map((c) => [c.heroId, c] as const)), [cards]);
  const groups = useMemo(() => {
    const map = new Map<string, HeroCatalogEntry[]>();
    for (const hero of HERO_CATALOG) {
      const list = map.get(hero.work) ?? [];
      list.push(hero);
      map.set(hero.work, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, []);
  const [teaser, setTeaser] = useState<{ id: string; text: string } | null>(null);

  const show = (hero: HeroCatalogEntry) => {
    const t = collectionTeaser(hero, factMode);
    setTeaser({ id: hero.id, text: `${t.fact.label.en}: ${t.fact.value.en}${factMode === 'BI' && t.fact.value.vi ? ` · ${t.fact.value.vi}` : ''}` });
  };

  return (
    <section aria-label="Sưu tập" className="space-y-5">
      <p className="text-sm text-muted-foreground" role="status">
        Đã sưu tầm {cards.length}/{HERO_CATALOG.length} hero. Chạm vào ô "?" để xem gợi ý.
      </p>
      {groups.map(([work, heroes]) => {
        const have = heroes.filter((h) => owned.has(h.id)).length;
        const complete = have === heroes.length;
        return (
          <div key={work} className={cn('rounded-lg border p-3', complete ? 'border-amber-400' : 'border-border')}>
            <h3 className="mb-2 flex items-baseline justify-between text-sm font-bold text-foreground">
              <span>{work}</span>
              <span className="text-xs text-muted-foreground">{have}/{heroes.length}{complete ? ' · đủ bộ, nhận khung avatar' : ''}</span>
            </h3>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {heroes.map((hero) => {
                const card = owned.get(hero.id);
                return (
                  <li key={hero.id}>
                    {card ? (
                      <div
                        className="flex h-28 flex-col items-center justify-center rounded-md border-2 text-center"
                        style={{ ...rankCardVars(hero.rank), borderColor: 'var(--rank-border)', background: 'var(--rank-bg)', boxShadow: 'var(--rank-glow)' } as CSSProperties}
                      >
                        <HeroSprite heroId={hero.id} form={card.star} scale={1} label={hero.name} />
                        <span className="w-full truncate px-1 text-[11px] font-semibold text-foreground">{hero.name}</span>
                        <span className="rounded-full px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-white" style={{ background: RANKS[hero.rank].hue, textShadow: '0 1px 1px rgba(0,0,0,.45)' }}>{RANKS[hero.rank].vi}</span>
                        <Stars count={card.star} size={11} />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => show(hero)}
                        aria-label={`Hero chưa mở, từ ${hero.work}`}
                        className="flex h-28 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-border bg-rail px-1 text-center"
                      >
                        <span className="text-2xl font-black text-muted-foreground">?</span>
                        <span className="line-clamp-2 text-[10px] text-muted-foreground">{hero.work}</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            {teaser && heroes.some((h) => h.id === teaser.id) && (
              <p className="mt-2 rounded bg-rail px-2 py-1 text-xs text-foreground" role="status">{teaser.text}</p>
            )}
          </div>
        );
      })}
    </section>
  );
}
