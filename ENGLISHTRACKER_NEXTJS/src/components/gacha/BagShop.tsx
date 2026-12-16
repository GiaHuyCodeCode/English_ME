'use client';

import type { BagKind, GachaState, ShopEntry } from '@/lib/gacha/api';
import { bagPrice } from '@/lib/gacha/prices';
import { HERO_CATALOG } from '@/lib/gacha/catalog';
import { LEGENDARY_RATE_PERCENT, RANKS, RANK_ORDER } from '@/lib/gacha/rank';
import { useChestTap } from './ChestTap';
import { useRef } from 'react';
import { Compass, ChevronsUp, Shuffle, type LucideIcon } from 'lucide-react';
import { CHEST_TIER } from './ChestArt';
import { PixelChest } from './PixelChest';
import { ShopFx, type ShopFxHandle } from './ShopFx';
import styles from './BagShop.module.css';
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

const BEAM: Record<BagKind, string> = {
  THUONG: '#f0b97055',
  KHAM_PHA: '#7ff0d066',
  NANG_SAO: '#ffd86a77',
};

/** A chest in the shop answers a tap: it rattles, sparks fly off the lock and the lock is picked at (sound). */
function TappableChest({ kind, lit }: { kind: BagKind; lit: boolean }) {
  const chest = useChestTap();
  return (
    <div data-fx-kind={kind} data-fx-lit={lit ? '1' : '0'} className={`${styles.chestWrap} ${lit ? styles.lit : styles.dim}`} style={{ ['--beam' as string]: BEAM[kind] }}>
      <span className={styles.spot} aria-hidden="true" />
      <span className={styles.pool} aria-hidden="true" />
      <button
        type="button"
        onClick={chest.tap}
        aria-label={`Thử cạy khoá ${CHEST_TIER[kind].name}`}
        className={`${chest.className} ${styles.chestBtn}`}
      >
        <PixelChest kind={kind} className={styles.chest} />
        {chest.sparks}
      </button>
    </div>
  );
}

const legendary = HERO_CATALOG.filter((h) => h.rank === 'huyen_thoai').length;
const regular = HERO_CATALOG.length - legendary;

/** What stops a chest from opening besides coins, if anything. */
function blockReason(kind: BagKind, state: GachaState, entry: ShopEntry): string | null {
  if (kind === 'KHAM_PHA' && entry.owned >= entry.size) return 'Đã đủ bộ';
  if (kind === 'NANG_SAO' && entry.owned === 0) return 'Chưa có hero';
  if (state.bagsToday >= state.dailyLimit) return 'Hết lượt hôm nay';
  return null;
}
function isFree(kind: BagKind, state: GachaState) {
  return (kind === 'KHAM_PHA' && state.freeKhamPha > 0) || (kind === 'THUONG' && state.freeThuong > 0);
}

export function BagShop({ state, busy, onOpen }: Props) {
  const fx = useRef<ShopFxHandle>(null);
  const entry = state.shop.find((e) => e.scopeType === 'ALL');
  if (!entry) return null;
  const pity = state.pityScope === `ALL:${entry.scopeId}` ? state.pity : 0;
  // A free Khám phá credit is spent from the Rương Lữ Hành card, so the paid Khám phá chest waits until it is used.
  const canOpen = (kind: BagKind) =>
    blockReason(kind, state, entry) === null &&
    (kind === 'KHAM_PHA' ? state.freeKhamPha === 0 && state.coins >= entry.prices[kind] : isFree(kind, state) || state.coins >= entry.prices[kind]);
  const litKey = BAGS.map((bag) => (canOpen(bag.kind) ? '1' : '0')).join('');

  return (
    <section aria-label="Cửa hàng rương" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <h2 className="text-lg font-bold text-foreground">Tế Đàn</h2>
          <p className="text-sm text-muted-foreground">
            Bạn đã có {entry.owned}/{entry.size} hero. Rương nào cũng rút từ cả bộ.
          </p>
        </div>
        <p className="text-sm font-semibold text-foreground tabular-nums" aria-live="polite">
          Hôm nay {state.bagsToday}/{state.dailyLimit} rương
        </p>
      </div>

      <div className={styles.stage}>
        <div className={styles.table} aria-hidden="true" />
        <ShopFx ref={fx} litKey={litKey} />
        <ul className={styles.row}>
          {BAGS.map((bag) => {
            const price = entry.prices[bag.kind];
            const base = bagPrice(bag.kind, entry.size);
            const free = bag.kind === 'THUONG' && state.freeThuong > 0;
            const waitsForFree = bag.kind === 'KHAM_PHA' && state.freeKhamPha > 0;
            const short = !free && !waitsForFree && state.coins < price;
            // A coin shortfall keeps the price on the button; the chest just stays dark. Other blocks name themselves.
            const reason = blockReason(bag.kind, state, entry);
            const lit = canOpen(bag.kind);
            const tier = CHEST_TIER[bag.kind];
            return (
              <li key={bag.kind} className={`${styles.slot} ${tier.grade === 'Cao cấp' ? styles.premium : ''}`}>
                <TappableChest kind={bag.kind} lit={lit} />
                <div className="flex min-w-0 flex-col items-start md:items-center">
                  <div className={styles.plate}>
                    <span className={styles.grade}>{tier.grade}</span>
                    <h3>{tier.name}</h3>
                    <p>{bag.promise}</p>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      className={styles.open}
                      disabled={busy || !lit}
                      onClick={(e) => { if (!free) fx.current?.coin(e.currentTarget.closest('li')?.querySelector('[data-fx-kind]') ?? e.currentTarget); onOpen(entry, bag.kind); }}
                    >
                      {reason ?? (free ? <>Mở · x{state.freeThuong}</> : <>Mở · <CoinAmount value={price} /></>)}
                      {waitsForFree && !reason && <span className="sr-only"> (dùng rương Khám phá miễn phí ở Rương Lữ Hành trước)</span>}
                      {short && !reason && <span className="sr-only"> (chưa đủ coin)</span>}
                    </button>
                    {lit && !free && price !== base && <s className={styles.was}>{base}</s>}
                  </div>
                  {bag.kind === 'THUONG' && state.freeKhamPha > 0 && (
                    <button
                      type="button"
                      className={styles.freeOpen}
                      disabled={busy || blockReason('KHAM_PHA', state, entry) !== null}
                      onClick={() => onOpen(entry, 'KHAM_PHA')}
                    >
                      Khám phá miễn phí · x{state.freeKhamPha}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <div className={styles.pityBar}>
          <p className={styles.pity} role="img" aria-label={`Bảo hiểm ${pity} trên 5`}>
            <span>Bảo hiểm</span>
            {Array.from({ length: 5 }, (_, i) => <i key={i} className={i < pity ? styles.on : ''} />)}
          </p>
          <p className="text-sm text-[#c4c9dc]">Rương Lữ Hành thứ 5 liên tiếp chắc chắn ra hero mới.</p>
        </div>
      </div>

      <details className="rounded-lg border border-border bg-rail p-3 text-xs text-muted-foreground">
        <summary className="cursor-pointer font-semibold text-foreground">Luật rương và tỉ lệ rơi (công khai)</summary>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>
            <b className="text-foreground">Trùng hero và nâng hình thái:</b> mở trúng hero đã có cộng ngay +60 MP (100 MP → II, 400 MP → III, 1.000 MP → IV).{' '}
            {state.config.weeklySchool
              ? <>Nhóm Trường tuần ({state.config.weeklySchool}) được giảm 10% giá.</>
              : 'Nhóm Trường học của tuần được giảm 10% giá.'}
          </li>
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
