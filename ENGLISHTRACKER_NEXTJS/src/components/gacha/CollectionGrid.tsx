'use client';

import { useMemo, useState } from 'react';
import { HERO_CATALOG, type HeroCatalogEntry } from '@/lib/gacha/catalog';
import { collectionTeaser, type FactMode } from '@/lib/gacha/facts';
import type { GachaCard } from '@/lib/gacha/api';
import { cn } from '@/lib/utils';
import { cardWork } from '@/lib/gacha/short-names';
import { HeroArtCard } from './HeroArtCard';
import { HeroShadow } from './HeroShadow';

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
          <div key={work} className={cn('rounded-lg border p-3', complete ? 'border-amber-400/70' : 'border-border')}>
            <h3 className="mb-2 flex items-baseline justify-between gap-2 whitespace-nowrap text-sm font-bold text-foreground">
              <span className="min-w-0 truncate"><span className="sm:hidden">{cardWork(work)}</span><span className="hidden sm:inline">{work}</span></span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {have}/{heroes.length}
                {complete && (<><span className="sm:hidden"> · Đủ bộ</span><span className="hidden sm:inline"> · đủ bộ, nhận khung avatar</span></>)}
              </span>
            </h3>
            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {heroes.map((hero) => {
                const card = owned.get(hero.id);
                return (
                  <li key={hero.id}>
                    {card ? (
                      <HeroArtCard hero={hero} star={card.star} variant="poster" />
                    ) : (
                      <button
                        type="button"
                        onClick={() => show(hero)}
                        aria-label={`Hero chưa mở, từ ${hero.work}`}
                        className="relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-xl border-2 border-foreground/35 bg-foreground/[0.07] text-center shadow-sm transition-colors hover:border-foreground/60"
                      >
                        <HeroShadow />
                        <span aria-hidden="true" className="absolute left-1/2 top-[44%] flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-foreground/70 bg-background text-3xl font-black leading-none text-foreground shadow-md">?</span>
                        <span className="absolute inset-x-0 bottom-0 block truncate bg-background px-1 py-1.5 text-[11px] leading-tight text-muted-foreground">{cardWork(hero.work)}</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            {teaser && heroes.some((h) => h.id === teaser.id) && (
              <div className="mt-2 flex items-center gap-2 rounded bg-rail py-1 pl-2 pr-1 text-xs text-foreground" role="status">
                <p className="min-w-0 flex-1">{teaser.text}</p>
                <button type="button" onClick={() => setTeaser(null)} className="min-h-9 shrink-0 whitespace-nowrap rounded px-3 font-semibold text-muted-foreground hover:bg-foreground/10 hover:text-foreground">Bỏ qua</button>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
