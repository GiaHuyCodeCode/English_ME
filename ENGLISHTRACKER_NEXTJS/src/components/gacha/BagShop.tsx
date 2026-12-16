'use client';

import { Button } from '@/components/ui/button';
import type { BagKind, GachaState, ShopEntry } from '@/lib/gacha/api';
import { bagPrice } from '@/lib/gacha/prices';
import { HERO_CATALOG } from '@/lib/gacha/catalog';
import { LEGENDARY_RATE_PERCENT, RANKS, RANK_ORDER } from '@/lib/gacha/rank';
import { useChestTap } from './ChestTap';
import { Coins, Compass, ChevronsUp, Shuffle, type LucideIcon } from 'lucide-react';
import { ChestArt, CHEST_TIER } from './ChestArt';
import { CoinAmount } from './Stars';

const BAGS: { kind: BagKind; icon: LucideIcon; promise: string }[] = [
  { kind: 'THUONG', icon: Shuffle, promise: 'Một hero bất kỳ trong 100 hero. Nếu trùng, hero đó nhận thêm 60 MP.' },
  { kind: 'KHAM_PHA', icon: Compass, promise: 'Luôn ra một hero bạn chưa có.' },
  { kind: 'NANG_SAO', icon: ChevronsUp, promise: 'Cộng 60 MP cho một hero bạn đã có, để lên hình thái nhanh hơn.' },
];

interface Props {
  state: GachaState;
  busy: boolean;
  onOpen: (entry: ShopEntry, kind: BagKind) => void;
}

/** A chest in the shop answers a tap: it rattles, sparks fly off the lock and the lock is picked at (sound). */
function TappableChest({ kind, dim }: { kind: BagKind; dim: boolean }) {
  const chest = useChestTap();
  return (
    <button
      type="button"
      onClick={chest.tap}
      aria-label={`Thử cạy khoá ${CHEST_TIER[kind].name}`}
      className={`${chest.className} relative block w-full cursor-pointer rounded-md`}
    >
      <ChestArt kind={kind} className={`h-24 w-[104px] md:mx-auto md:h-32 md:w-36 ${dim ? 'opacity-50 grayscale' : ''}`} />
      {chest.sparks}
    </button>
  );
}

const legendary = HERO_CATALOG.filter((h) => h.rank === 'huyen_thoai').length;
const regular = HERO_CATALOG.length - legendary;

export function BagShop({ state, busy, onOpen }: Props) {
  const entry = state.shop.find((e) => e.scopeType === 'ALL');
  if (!entry) return null;
  const limitReached = state.bagsToday >= state.dailyLimit;
  const pity = state.pityScope === `ALL:${entry.scopeId}` ? state.pity : 0;
  const complete = entry.owned >= entry.size;

  return (
    <section aria-label="Cửa hàng rương" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <h2 className="text-lg font-bold text-foreground">Chọn rương</h2>
          <p className="text-sm text-muted-foreground">
            Bạn đã có {entry.owned}/{entry.size} hero. Rương nào cũng rút từ cả bộ.
          </p>
        </div>
        <p className="text-sm font-semibold text-foreground tabular-nums" aria-live="polite">
          Hôm nay {state.bagsToday}/{state.dailyLimit} rương
          {state.freeKhamPha > 0 && <span className="ml-2 text-amber-700">· {state.freeKhamPha} rương Khám phá miễn phí</span>}
          {state.freeThuong > 0 && <span className="ml-2 text-amber-700">· {state.freeThuong} rương Thường miễn phí (thưởng bảng nhiệm vụ)</span>}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-rail p-3.5 text-xs text-secondary-foreground md:grid-cols-2">
        <div className="flex items-start gap-2">
          <Coins className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p className="leading-relaxed">
            <b className="text-foreground">Cách kiếm coin (xu):</b> hoàn thành bài tập (+20 coin + 1,5 coin/từ đúng + thưởng chuỗi 5/10/15/20), đạt mục tiêu 50 từ/ngày (+100 coin; chuỗi 7 ngày tặng 1 rương Khám phá), hoặc xong hết bảng nhiệm vụ (tặng 1 rương Thường).
          </p>
        </div>
        <div className="flex items-start gap-2">
          <ChevronsUp className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="leading-relaxed">
            <b className="text-foreground">Trùng Hero &amp; Nâng hình thái:</b> mở trúng hero đã sở hữu cộng ngay <b>+60 MP</b> (mốc hình thái: 100 MP → II, 400 MP → III, 1.000 MP → IV).{' '}
            {state.config.weeklySchool
              ? <>Nhóm Trường tuần (<b>{state.config.weeklySchool}</b>) được giảm 10% giá túi.</>
              : 'Nhóm Trường học của tuần được giảm 10% giá túi.'}
          </p>
        </div>
      </div>

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {BAGS.map((bag) => {
          const price = entry.prices[bag.kind];
          const base = bagPrice(bag.kind, entry.size);
          const free = (bag.kind === 'KHAM_PHA' && state.freeKhamPha > 0) || (bag.kind === 'THUONG' && state.freeThuong > 0);
          const reason =
            bag.kind === 'KHAM_PHA' && complete ? 'Đã đủ bộ'
            : bag.kind === 'NANG_SAO' && entry.owned === 0 ? 'Chưa có hero'
            : limitReached ? 'Hết lượt hôm nay'
            : !free && state.coins < price ? 'Chưa đủ coin'
            : null;
          return (
            <li key={bag.kind} className="flex items-center gap-4 rounded-lg border border-border bg-surface p-4 md:flex-col md:items-stretch md:text-center">
              <div className="relative shrink-0 md:rounded-md md:bg-rail md:py-4">
                <TappableChest kind={bag.kind} dim={reason !== null} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3 md:flex-none">
                <div className="space-y-1">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <bag.icon size={14} strokeWidth={1.75} aria-hidden="true" />
                    {CHEST_TIER[bag.kind].tier}
                  </p>
                  <h3 className="text-base font-bold text-foreground">{CHEST_TIER[bag.kind].name}</h3>
                  <p className="text-sm text-muted-foreground">{bag.promise}</p>
                </div>
                <div className="flex items-center gap-3 md:flex-col md:gap-2">
                  <Button className="min-h-[44px] md:w-full" disabled={busy || reason !== null} onClick={() => onOpen(entry, bag.kind)}>
                    {reason ?? (free ? 'Mở miễn phí' : <>Mở · <CoinAmount value={price} /></>)}
                  </Button>
                  {!reason && !free && price !== base && <s className="text-xs text-muted-foreground tabular-nums">{base}</s>}
                </div>
                {bag.kind === 'THUONG' && (
                  <p className="text-xs text-muted-foreground tabular-nums">
                    Bảo hiểm: rương Thường thứ 5 liên tiếp chắc chắn ra hero mới. Hiện {pity}/5.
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
          <li>Hero được xếp hạng theo lối chiến đấu. Bảy hạng thường ngang nhau: mọi hero thường có cùng tỉ lệ ra.</li>
          <li>
            <b className="text-foreground">{RANK_ORDER.filter((r) => r !== 'huyen_thoai').map((r) => RANKS[r].vi).join(' · ')}</b>:{' '}
            {100 - LEGENDARY_RATE_PERCENT}% chia đều ({regular} hero, mỗi hero ~{((100 - LEGENDARY_RATE_PERCENT) / regular).toFixed(2)}%)
          </li>
          <li>
            <b className="text-foreground">{RANKS.huyen_thoai.vi}</b>: {LEGENDARY_RATE_PERCENT}% ({legendary} hero, mỗi hero ~{(LEGENDARY_RATE_PERCENT / legendary).toFixed(2)}%)
          </li>
          <li>Rương Khám phá chỉ ra hero chưa có. Rương Nâng sao chỉ ra hero đã có (+60 MP).</li>
          <li>Tối đa {state.dailyLimit} rương mỗi ngày, làm mới lúc 0h giờ Việt Nam.</li>
        </ul>
      </details>
    </section>
  );
}
