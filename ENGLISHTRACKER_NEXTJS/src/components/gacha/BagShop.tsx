'use client';

import { Button } from '@/components/ui/button';
import type { BagKind, GachaState, ShopEntry } from '@/lib/gacha/api';
import { bagPrice } from '@/lib/gacha/prices';
import { BagArt } from './BagArt';
import { CoinAmount } from './Stars';

const BAGS: { kind: BagKind; label: string; promise: string }[] = [
  { kind: 'THUONG', label: 'Túi thường', promise: 'Một hero bất kỳ trong 100 hero. Có thể trùng, khi trùng hero nhận thêm MP.' },
  { kind: 'KHAM_PHA', label: 'Túi Khám phá', promise: 'Luôn ra hero bạn chưa có.' },
  { kind: 'NANG_SAO', label: 'Túi Nâng sao', promise: '+60 MP cho một hero bạn đã có.' },
];

interface Props {
  state: GachaState;
  busy: boolean;
  onOpen: (entry: ShopEntry, kind: BagKind) => void;
}

/** The bag shop: three bag tiers over the whole hero roster. The student picks a tier, never a school or a series. */
export function BagShop({ state, busy, onOpen }: Props) {
  const entry = state.shop.find((e) => e.scopeType === 'ALL');
  if (!entry) return null;
  const limitReached = state.bagsToday >= state.dailyLimit;
  const pity = state.pityScope === `ALL:${entry.scopeId}` ? state.pity : 0;
  const complete = entry.owned >= entry.size;

  return (
    <section aria-label="Cửa hàng túi" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <h2 className="text-lg font-bold text-foreground">Chọn loại túi</h2>
          <p className="text-sm text-muted-foreground">
            Bạn đã có {entry.owned}/{entry.size} hero. Mở túi nào cũng rút từ cả bộ.
          </p>
        </div>
        <p className="text-sm font-semibold text-foreground" aria-live="polite">
          Hôm nay {state.bagsToday}/{state.dailyLimit} túi
          {state.freeKhamPha > 0 && <span className="ml-2 text-amber-600">· {state.freeKhamPha} túi Khám phá miễn phí</span>}
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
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
            <li key={bag.kind} className="flex items-center gap-4 rounded-lg border border-border bg-surface p-4 md:flex-col md:items-stretch md:text-center">
              <BagArt kind={bag.kind} className={`h-24 w-[86px] shrink-0 md:mx-auto md:h-32 md:w-28 ${reason ? 'opacity-50 grayscale' : ''}`} />
              <div className="flex min-w-0 flex-1 flex-col gap-3 md:flex-none">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-foreground">{bag.label}</h3>
                  <p className="text-sm text-muted-foreground">{bag.promise}</p>
                </div>
                <div className="flex items-center gap-3 md:flex-col md:gap-2">
                  <Button className="md:w-full" disabled={busy || reason !== null} onClick={() => onOpen(entry, bag.kind)}>
                    {reason ?? (free ? 'Mở miễn phí' : <>Mở · <CoinAmount value={price} /></>)}
                  </Button>
                  {!reason && !free && price !== base && <s className="text-xs text-muted-foreground">{base}</s>}
                </div>
                {bag.kind === 'THUONG' && (
                  <p className="text-xs text-muted-foreground">
                    Bảo hiểm: túi thường thứ 5 liên tiếp chắc chắn ra hero mới. Hiện {pity}/5.
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <details className="rounded-lg border border-border bg-rail p-3 text-xs text-muted-foreground">
        <summary className="cursor-pointer font-semibold text-foreground">Tỉ lệ rơi (công khai)</summary>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>Mọi hero có cùng tỉ lệ 1/{entry.size}; không có bậc hiếm, hero nào cũng độc bản.</li>
          <li>Túi Khám phá chỉ ra hero chưa có. Túi Nâng sao chỉ ra hero đã có (+60 MP).</li>
          <li>Tối đa {state.dailyLimit} túi mỗi ngày, làm mới lúc 0h giờ Việt Nam.</li>
        </ul>
      </details>
    </section>
  );
}
