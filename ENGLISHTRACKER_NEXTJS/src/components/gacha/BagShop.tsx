'use client';

import { SCHOOLS, type SchoolId } from '@/components/exercises/vocabulary-blocks/hero-schools';
import type { BagKind, GachaState, ShopEntry } from '@/lib/gacha/api';
import { SCHOOL_EN } from '@/lib/gacha/facts';
import { bagPrice } from '@/lib/gacha/prices';
import { cn } from '@/lib/utils';
import { BagArt, schoolHue } from './BagArt';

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

function schoolName(entry: ShopEntry, bilingual: boolean): { en: string; vi?: string } {
  const id = entry.scopeId as SchoolId;
  return { en: SCHOOL_EN[id] ?? id, vi: bilingual ? SCHOOLS[id]?.name : undefined };
}

/** The bag shop: one shelf per fighting school. Bags name the school, never a series. */
export function BagShop({ state, busy, onOpen }: Props) {
  const entries = state.shop.filter((e) => e.scopeType === 'SCHOOL');
  const limitReached = state.bagsToday >= state.dailyLimit;
  const bilingual = state.config.factMode === 'BI';

  return (
    <section aria-label="Cửa hàng túi" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">Chọn trường phái, mở túi</h2>
          <p className="text-sm text-muted-foreground">Mỗi túi chứa hero của đúng một trường phái.</p>
        </div>
        <p className="text-sm font-semibold text-foreground" aria-live="polite">
          Đã mở {state.bagsToday}/{state.dailyLimit} túi hôm nay
          {state.freeKhamPha > 0 && <span className="ml-2 text-amber-500">· {state.freeKhamPha} túi Khám phá miễn phí</span>}
        </p>
      </div>

      <details className="rounded-lg border border-border bg-rail p-3 text-xs text-muted-foreground">
        <summary className="cursor-pointer font-semibold text-foreground">Tỉ lệ rơi (công khai)</summary>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>Mọi hero trong một bộ có cùng tỉ lệ 1/n; không có bậc hiếm, hero nào cũng độc bản.</li>
          <li>Túi Khám phá chỉ ra hero chưa có. Túi Nâng sao chỉ ra hero đã có (+60 MP).</li>
          <li>Pity: túi thường thứ 5 liên tiếp cùng bộ chắc chắn ra hero mới (khi còn hero chưa có).</li>
          <li>Tối đa {state.dailyLimit} túi mỗi ngày, làm mới lúc 0h giờ Việt Nam.</li>
        </ul>
      </details>

      <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {entries.map((entry) => {
          const name = schoolName(entry, bilingual);
          const scope = `${entry.scopeType}:${entry.scopeId}`;
          const pity = state.pityScope === scope ? state.pity : 0;
          const complete = entry.owned >= entry.size;
          const hue = schoolHue(entry.scopeId);
          return (
            <li
              key={scope}
              className="relative overflow-hidden rounded-xl border border-border bg-surface p-4"
              style={{ backgroundImage: `radial-gradient(120% 90% at 0% 0%, hsl(${hue} 80% 55% / 0.16), transparent 60%)` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-bold leading-tight text-foreground">{name.en}</h3>
                  {name.vi && <p className="text-sm text-secondary-foreground">{name.vi}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {entry.owned}/{entry.size} hero · mỗi hero 1/{entry.size}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  {entry.weekly && <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-500">Tuần này −10%</span>}
                  <PityDots count={pity} />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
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
                  const hot = bag.kind === 'THUONG' && pity >= 3 && !reason;
                  return (
                    <button
                      key={bag.kind}
                      type="button"
                      disabled={busy || reason !== null}
                      title={bag.hint}
                      onClick={() => onOpen(entry, bag.kind)}
                      className={cn(
                        'group flex min-w-0 cursor-pointer flex-col items-center gap-1 rounded-lg border bg-background/40 px-1.5 pb-2.5 pt-3 text-center',
                        'transition-[transform,border-color,background-color] duration-150 enabled:hover:-translate-y-0.5 enabled:hover:border-border-strong enabled:hover:bg-surface-elevated enabled:active:translate-y-0',
                        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                        'disabled:cursor-not-allowed',
                        hot ? 'border-amber-400 shadow-[0_0_18px_hsl(43_96%_56%/0.35)]' : 'border-border',
                      )}
                    >
                      <BagArt
                        schoolId={entry.scopeId}
                        kind={bag.kind}
                        className={cn('h-20 w-[72px] transition-transform duration-200 group-enabled:group-hover:scale-105 sm:h-24 sm:w-20', reason && 'opacity-40 grayscale')}
                      />
                      <span className="text-[13px] font-semibold leading-tight text-foreground">{bag.label}</span>
                      <span className={cn('text-xs font-medium', reason ? 'text-muted-foreground' : 'text-amber-500')}>
                        {reason ?? (free ? 'Miễn phí' : (
                          <>
                            {price !== base && <s className="mr-1 text-muted-foreground">{base}</s>}🪙 {price}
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
