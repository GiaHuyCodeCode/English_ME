'use client';

import { useMemo, useState } from 'react';
import { Lock, Search, X } from 'lucide-react';
import { HERO_CATALOG, type HeroCatalogEntry } from '@/lib/gacha/catalog';
import { collectionTeaser, type FactMode } from '@/lib/gacha/facts';
import { readyToUpgrade } from '@/lib/gacha/mastery';
import type { GachaCard } from '@/lib/gacha/api';
import { cn } from '@/lib/utils';
import { cardWork } from '@/lib/gacha/short-names';
import { HeroArtCard } from './HeroArtCard';
import { HeroCard } from './HeroCard';

type OwnershipFilter = 'all' | 'owned' | 'upgrade';

/**
 * 100-hero collection grouped by series with sticky search & ownership filters,
 * clean unowned cells (no repeated ?/shadow placeholder), and an inspector modal with live 3D Ulti preview.
 */
export function CollectionGrid({ cards, factMode }: { cards: readonly GachaCard[]; factMode: FactMode }) {
  const owned = useMemo(() => new Map(cards.map((c) => [c.heroId, c] as const)), [cards]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<OwnershipFilter>('all');
  const [inspectCard, setInspectCard] = useState<GachaCard | null>(null);
  const [teaser, setTeaser] = useState<{ id: string; text: string } | null>(null);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map<string, HeroCatalogEntry[]>();
    for (const hero of HERO_CATALOG) {
      const card = owned.get(hero.id);
      if (filter === 'owned' && !card) continue;
      if (filter === 'upgrade' && (!card || !readyToUpgrade(card))) continue;
      if (q && !hero.name.toLowerCase().includes(q) && !hero.work.toLowerCase().includes(q)) continue;
      const list = map.get(hero.work) ?? [];
      list.push(hero);
      map.set(hero.work, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [owned, filter, query]);

  const show = (hero: HeroCatalogEntry) => {
    const t = collectionTeaser(hero, factMode);
    setTeaser({ id: hero.id, text: `${t.fact.label.en}: ${t.fact.value.en}${factMode === 'BI' && t.fact.value.vi ? ` · ${t.fact.value.vi}` : ''}` });
  };

  return (
    <section aria-label="Sưu tập" className="space-y-4">
      <div className="sticky top-2 z-20 flex flex-col gap-2 rounded-xl border border-border bg-surface/95 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lọc bộ sưu tập">
          {([
            ['all', `Tất cả (${HERO_CATALOG.length})`],
            ['owned', `Đã có (${cards.length})`],
            ['upgrade', 'Đủ MP nâng cấp'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={cn(
                'min-h-[36px] cursor-pointer rounded-lg px-3 text-xs font-bold transition-colors',
                filter === id ? 'bg-primary text-primary-foreground' : 'bg-rail text-foreground hover:bg-foreground/10'
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="relative flex items-center sm:w-64">
          <Search size={15} className="pointer-events-none absolute left-3 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm hero hoặc bộ truyện…"
            className="min-h-[38px] w-full rounded-lg border border-border bg-background pl-9 pr-3 text-base text-foreground placeholder:text-muted-foreground sm:text-sm"
          />
        </label>
      </div>

      {groups.length === 0 && (
        <p className="rounded-xl border border-border bg-surface p-6 text-center text-sm text-muted-foreground">
          Không tìm thấy hero phù hợp với bộ lọc hiện tại.
        </p>
      )}

      {groups.map(([work, heroes]) => {
        const have = heroes.filter((h) => owned.has(h.id)).length;
        const complete = have === heroes.length;
        return (
          <div key={work} className={cn('rounded-xl border p-3', complete ? 'border-amber-400/70' : 'border-border')}>
            <h3 className="mb-2.5 flex items-baseline justify-between gap-2 whitespace-nowrap text-sm font-bold text-foreground">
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
                      <HeroArtCard hero={hero} star={card.star} variant="poster" onClick={() => setInspectCard(card)} />
                    ) : (
                      <button
                        type="button"
                        onClick={() => show(hero)}
                        aria-label={`Hero chưa mở, từ ${hero.work}`}
                        className="group relative flex aspect-[4/5] w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-border bg-rail/60 p-3 text-center transition-colors hover:border-foreground/40 hover:bg-rail"
                      >
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground transition-transform group-hover:scale-105">
                          <Lock size={16} aria-hidden="true" />
                        </span>
                        <span className="line-clamp-2 text-[11px] font-medium leading-tight text-muted-foreground">{cardWork(hero.work)}</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            {teaser && heroes.some((h) => h.id === teaser.id) && (
              <div className="mt-2 flex items-center gap-2 rounded-lg bg-rail py-1.5 pl-3 pr-1.5 text-xs text-foreground" role="status">
                <p className="min-w-0 flex-1">{teaser.text}</p>
                <button type="button" onClick={() => setTeaser(null)} className="min-h-9 shrink-0 whitespace-nowrap rounded px-3 font-semibold text-muted-foreground hover:bg-foreground/10 hover:text-foreground">Bỏ qua</button>
              </div>
            )}
          </div>
        );
      })}

      {inspectCard && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
          onClick={() => setInspectCard(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Chi tiết Hero 3D"
            className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-background p-2.5 sm:rounded-2xl sm:p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setInspectCard(null)}
              aria-label="Đóng chi tiết hero"
              className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/70 text-white hover:bg-black/90"
            >
              <X size={16} aria-hidden="true" />
            </button>
            <HeroCard card={inspectCard} factMode={factMode} />
          </div>
        </div>
      )}
    </section>
  );
}
