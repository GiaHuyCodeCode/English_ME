'use client';

import { useState } from 'react';
import { SCHOOLS, type SchoolId } from '@/components/exercises/vocabulary-blocks/hero-schools';
import type { BagKind, GachaState, ShopEntry } from '@/lib/gacha/api';
import { SCHOOL_EN } from '@/lib/gacha/facts';
import { bagPrice } from '@/lib/gacha/prices';
import { cn } from '@/lib/utils';

const BAGS: { kind: BagKind; label: string; hint: string }[] = [
  { kind: 'THUONG', label: 'Túi thường', hint: 'Ra một hero bất kỳ trong bộ (có thể trùng)' },
  { kind: 'KHAM_PHA', label: 'Túi Khám phá', hint: 'Chỉ ra hero bạn chưa có' },
  { kind: 'NANG_SAO', label: 'Túi Nâng sao', hint: '+60 MP cho một hero bạn đã có' },
];

interface Props {
  state: GachaState;
  busy: boolean;
  onOpen: (entry: ShopEntry, kind: BagKind) => void;
}

function PityDots({ count }: { count: number }) {
  return (
    <span className="inline-flex gap-1" role="img" aria-label={`Pity ${count} trên 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={cn('h-2 w-2 rounded-full border', i < count ? 'border-amber-500 bg-amber-400' : 'border-border')} />
      ))}
    </span>
  );
}

function entryName(entry: ShopEntry, bilingual: boolean): { en: string; vi?: string } {
  if (entry.scopeType === 'ANIME') return { en: entry.scopeId };
  const id = entry.scopeId as SchoolId;
  return { en: SCHOOL_EN[id] ?? id, vi: bilingual ? SCHOOLS[id]?.name : undefined };
}

/** The bag shop: schools always, anime sets only when the teacher has switched them on. */
export function BagShop({ state, busy, onOpen }: Props) {
  const animeOn = state.shop.filter((e) => e.scopeType === 'ANIME');
  const [tab, setTab] = useState<'SCHOOL' | 'ANIME'>('SCHOOL');
  const showTab = animeOn.length > 0 ? tab : 'SCHOOL';
  const entries = state.shop.filter((e) => e.scopeType === showTab);
  const limitReached = state.bagsToday >= state.dailyLimit;
  const bilingual = state.config.factMode === 'BI';

  return (
    <section aria-label="Cửa hàng túi" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Loại bộ" className="inline-flex gap-1 rounded-md border border-border bg-rail p-0.5">
          <button role="tab" aria-selected={showTab === 'SCHOOL'} onClick={() => setTab('SCHOOL')}
            className={cn('cursor-pointer rounded-sm px-3 py-1.5 text-sm font-medium', showTab === 'SCHOOL' && 'bg-surface-elevated')}>
            Trường phái
          </button>
          {animeOn.length > 0 && (
            <button role="tab" aria-selected={showTab === 'ANIME'} onClick={() => setTab('ANIME')}
              className={cn('cursor-pointer rounded-sm px-3 py-1.5 text-sm font-medium', showTab === 'ANIME' && 'bg-surface-elevated')}>
              Anime
            </button>
          )}
        </div>
        <p className="text-sm font-semibold text-foreground" aria-live="polite">
          Đã mở {state.bagsToday}/{state.dailyLimit} túi hôm nay
          {state.freeKhamPha > 0 && <span className="ml-2 text-amber-600">· {state.freeKhamPha} túi Khám phá miễn phí</span>}
        </p>
      </div>

      <details className="rounded-md border border-border bg-rail p-3 text-xs text-muted-foreground">
        <summary className="cursor-pointer font-semibold text-foreground">Tỉ lệ rơi (công khai)</summary>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>Mọi hero trong một bộ có cùng tỉ lệ 1/n; không có bậc hiếm, hero nào cũng độc bản.</li>
          <li>Túi Khám phá chỉ ra hero chưa có. Túi Nâng sao chỉ ra hero đã có (+60 MP).</li>
          <li>Pity: túi thường thứ 5 liên tiếp cùng bộ chắc chắn ra hero mới (khi còn hero chưa có).</li>
          <li>Tối đa {state.dailyLimit} túi mỗi ngày, làm mới lúc 0h giờ Việt Nam.</li>
        </ul>
      </details>

      <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {entries.map((entry) => {
          const name = entryName(entry, bilingual);
          const scope = `${entry.scopeType}:${entry.scopeId}`;
          const pity = state.pityScope === scope ? state.pity : 0;
          const complete = entry.owned >= entry.size;
          return (
            <li key={scope} className="space-y-3 rounded-lg border border-border bg-surface p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-foreground">{name.en}</h3>
                  {name.vi && <p className="text-xs text-muted-foreground">{name.vi}</p>}
                  <p className="text-xs text-muted-foreground">
                    {entry.owned}/{entry.size} hero · mỗi hero 1/{entry.size}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {entry.weekly && <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">Tuần này −10%</span>}
                  <PityDots count={pity} />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {BAGS.map((bag) => {
                  const price = entry.prices[bag.kind];
                  const base = bagPrice(bag.kind, entry.size);
                  const free = bag.kind === 'KHAM_PHA' && state.freeKhamPha > 0;
                  const reason =
                    bag.kind === 'KHAM_PHA' && complete ? 'Đã đủ bộ'
                    : bag.kind === 'NANG_SAO' && entry.owned === 0 ? 'Chưa có hero'
                    : limitReached ? 'Hết lượt hôm nay'
                    : !free && state.coins < price ? 'Chưa đủ coin'
                    : null;
                  return (
                    <button
                      key={bag.kind}
                      type="button"
                      disabled={busy || reason !== null}
                      title={bag.hint}
                      onClick={() => onOpen(entry, bag.kind)}
                      className={cn(
                        'flex min-h-[64px] cursor-pointer flex-col items-center justify-center rounded-md border px-2 py-2 text-center transition-colors',
                        reason ? 'border-border opacity-50' : 'border-primary/40 bg-primary/5 hover:bg-primary/10',
                        bag.kind === 'THUONG' && pity >= 3 && !reason && 'ring-2 ring-amber-400',
                      )}
                    >
                      <span className="text-sm font-semibold text-foreground">{bag.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {reason ?? (free ? 'Miễn phí' : (
                          <>
                            {price !== base && <s className="mr-1">{base}</s>}🪙 {price}
                          </>
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
