'use client';

import type { BagKind, GachaState, ShopEntry } from '@/lib/gacha/api';
import { SCHOOLS, type SchoolId } from '@/components/exercises/vocabulary-blocks/hero-schools';
import { bagPrice } from '@/lib/gacha/prices';
import { HERO_CATALOG } from '@/lib/gacha/catalog';
import { LEGENDARY_RATE_PERCENT, RANKS, RANK_ORDER } from '@/lib/gacha/rank';
import { useChestTap } from './ChestTap';
import { useRef, useState } from 'react';
import { Compass, Flower2, Shuffle, type LucideIcon } from 'lucide-react';
import { CHEST_TIER } from './ChestArt';
import { PixelChest } from './PixelChest';
import { ShopFx, type ShopFxHandle } from './ShopFx';
import { ShopScene } from './ShopScene';
import styles from './BagShop.module.css';
import { CoinAmount } from './Stars';
import { LANGUAGE } from '@/lib/language';

const BAGS: { kind: BagKind; icon: LucideIcon; promise: string }[] = [
  { kind: 'THUONG', icon: Shuffle, promise: 'Một hero bất kỳ. Trùng thì +60 MP.' },
  { kind: 'KHAM_PHA', icon: Compass, promise: 'Luôn ra hero bạn chưa có.' },
  { kind: 'WAIFU', icon: Flower2, promise: 'Chỉ ra hero nữ. Trùng thì +60 MP.' },
];

interface Props {
  state: GachaState;
  busy: boolean;
  onOpen: (entry: ShopEntry, kind: BagKind, count: number) => void;
  /** Opens one of the free starter chests; they are counted on the Rương Lữ Hành card. */
  onOpenStarter: () => void;
}

const BEAM: Record<BagKind, string> = {
  THUONG: '#f0b97055',
  KHAM_PHA: '#7ff0d066',
  WAIFU: '#ff8fb877',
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
const waifuAll = HERO_CATALOG.filter((h) => h.female);
const waifuLegendary = waifuAll.filter((h) => h.rank === 'huyen_thoai').length;
const waifuRegular = waifuAll.length - waifuLegendary;

/** What stops a chest from opening besides coins, if anything. */
function blockReason(kind: BagKind, state: GachaState, entry: ShopEntry): string | null {
  if (kind === 'KHAM_PHA' && entry.owned >= entry.size) return 'Đã đủ bộ';
  return null;
}
/** Free chests of both kinds are counted on the Rương Lữ Hành card; Thường credits go first, Khám phá credits last. */
function freeTotal(state: GachaState) {
  return state.freeThuong + state.freeKhamPha;
}
function freeKind(state: GachaState): BagKind {
  return state.freeThuong > 0 ? 'THUONG' : 'KHAM_PHA';
}

export function BagShop({ state, busy, onOpen, onOpenStarter }: Props) {
  const fx = useRef<ShopFxHandle>(null);
  const [qtys, setQtys] = useState<Partial<Record<BagKind, number>>>({});
  const entry = state.shop.find((e) => e.scopeType === 'ALL');
  if (!entry) return null;
  const pity = state.pityScope === `ALL:${entry.scopeId}` ? state.pity : 0;
  // A free Khám phá credit is spent from the Rương Lữ Hành card, so the paid Khám phá chest waits until it is used.
  const starter = state.starterLeft > 0;
  /** Whether `n` chests of this kind can be opened together: enough coins (or free credits), enough of the day left. */
  const canOpen = (kind: BagKind, n = 1) => {
    if (kind === 'THUONG' && starter) return n === 1;
    if (kind === 'THUONG' && freeTotal(state) > 0) return n <= (freeKind(state) === 'THUONG' ? state.freeThuong : state.freeKhamPha) && blockReason(freeKind(state), state, entry) === null;
    if (kind === 'KHAM_PHA' && entry.size - entry.owned < n) return false;
    return blockReason(kind, state, entry) === null && (kind !== 'KHAM_PHA' || state.freeKhamPha === 0) && state.coins >= entry.prices[kind] * n;
  };
  /** The most chests of one kind that can be opened at once (never above MAX_QTY, at least 1). */
  const MAX_QTY = 5;
  const maxFor = (kind: BagKind) => {
    let m = 1;
    for (let n = 2; n <= MAX_QTY; n++) if (canOpen(kind, n)) m = n;
    return m;
  };
  const qtyFor = (kind: BagKind) => Math.min(qtys[kind] ?? 1, maxFor(kind));
  const litKey = BAGS.map((bag) => (canOpen(bag.kind, qtyFor(bag.kind)) ? '1' : '0')).join('');

  return (
    <section aria-label="Cửa hàng rương" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <h2 className="text-lg font-bold text-[#f1c583]">Tế Đàn</h2>
          <p className="text-sm text-[#c4c9dc]">
            Đã có {entry.owned}/{entry.size} hero
          </p>
        </div>
      </div>

      <div className={styles.stage}>
        <ShopScene />
        <ShopFx ref={fx} litKey={litKey} />
        <ul className={styles.row}>
          {BAGS.map((bag) => {
            const price = entry.prices[bag.kind];
            const base = bagPrice(bag.kind, entry.size);
            const free = bag.kind === 'THUONG' && (starter || freeTotal(state) > 0);
            const freeCount = starter ? state.starterLeft : freeTotal(state);
            const waitsForFree = bag.kind === 'KHAM_PHA' && state.freeKhamPha > 0;
            const n = starter && bag.kind === 'THUONG' ? 1 : qtyFor(bag.kind);
            const maxN = maxFor(bag.kind);
            const short = !free && !waitsForFree && state.coins < price * n;
            // A coin shortfall keeps the price on the button; the chest just stays dark. Other blocks name themselves.
            const reason = bag.kind === 'THUONG' && starter ? null : blockReason(free ? freeKind(state) : bag.kind, state, entry);
            const lit = canOpen(bag.kind, n);
            const tier = CHEST_TIER[bag.kind];
            return (
              <li key={bag.kind} className={`${styles.slot} ${tier.grade === 'Cao cấp' ? styles.premium : ''} ${bag.kind === 'WAIFU' ? styles.waifu : ''}`}>
                <TappableChest kind={bag.kind} lit={lit} />
                <div className={`${styles.info} flex min-w-0 flex-col items-start md:items-center`}>
                  <div className={styles.plate}>
                    <span className={styles.grade}>{tier.grade}</span>
                    <h3>{tier.name}</h3>
                    <p>{bag.promise}</p>
                  </div>
                  {!(starter && bag.kind === 'THUONG') && (
                    <div className={styles.stepper} role="group" aria-label={`Số ${tier.name} mở một lần`}>
                      <button type="button" aria-label="Giảm một rương" disabled={n <= 1} onClick={() => setQtys((q) => ({ ...q, [bag.kind]: Math.max(1, n - 1) }))}>−</button>
                      <output aria-live="polite">{n}</output>
                      <button type="button" aria-label="Thêm một rương" disabled={n >= maxN} onClick={() => setQtys((q) => ({ ...q, [bag.kind]: Math.min(maxN, n + 1) }))}>+</button>
                    </div>
                  )}
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      className={styles.open}
                      disabled={busy || !lit}
                      onClick={(e) => {
                        if (bag.kind === 'THUONG' && starter) { onOpenStarter(); return; }
                        if (!free) fx.current?.coin(e.currentTarget.closest('li')?.querySelector('[data-fx-kind]') ?? e.currentTarget);
                        onOpen(entry, free ? freeKind(state) : bag.kind, n);
                      }}
                    >
                      {reason ?? (free ? <>Mở{n > 1 ? ` ×${n}` : ''} · còn {freeCount}</> : <>Mở{n > 1 ? ` ×${n}` : ''} · <CoinAmount value={price * n} /></>)}
                      {waitsForFree && !reason && <span className="sr-only"> (dùng rương Khám phá miễn phí ở Rương Lữ Hành trước)</span>}
                      {short && !reason && <span className="sr-only"> (chưa đủ coin)</span>}
                    </button>
                    {lit && !free && price !== base && <s className={styles.was}>{base * n}</s>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className={styles.pityBar}>
          <p className={styles.pity} role="img" aria-label={`Bảo hiểm: ${Math.min(pity, 9)} trên 9 lần quay chưa ra huyền thoại`}>
            <span>Bảo hiểm</span>
            {Array.from({ length: 9 }, (_, i) => <i key={i} className={i < pity ? styles.on : ''} />)}
            <i className={`${styles.star} ${pity >= 9 ? styles.on : ''}`} />
          </p>
          <p className="text-sm text-[#c4c9dc]" aria-live="polite">
            {pity >= 9
              ? 'Rương kế tiếp (Lữ Hành, Khám Phá hoặc Waifu) chắc ra hero Huyền Thoại.'
              : pity === 0
                ? 'Cứ 10 lần quay (Lữ Hành, Khám Phá, Waifu) chắc chắn có 1 hero Huyền Thoại.'
                : `Đã quay ${pity}/10 lần chưa ra Huyền Thoại. Còn ${10 - pity} lần nữa là chắc chắn có.`}
          </p>
        </div>
      </div>

      <details className="rounded-lg border-2 border-[#333951] bg-[#151a2e] px-3 text-xs text-[#c4c9dc]">
        <summary className="cursor-pointer py-3 text-sm font-semibold text-[#fff3d6]">Luật rương và tỉ lệ rơi (công khai)</summary>
        <ul className="list-disc space-y-1 pb-3 pl-4">
          <li>
            Trùng hero: +60 MP (100 → II, 400 → III, 1.000 → IV).{' '}
            {state.config.weeklySchool ? <>Phe tuần ({SCHOOLS[state.config.weeklySchool as SchoolId]?.name ?? state.config.weeklySchool}) giảm 10%.</> : 'Trường của tuần giảm 10%.'}
          </li>
          <li>
            <b className="text-[#fff3d6]">{RANK_ORDER.filter((r) => r !== 'huyen_thoai').map((r) => RANKS[r].en).join(' · ')}</b>:{' '}
            {100 - LEGENDARY_RATE_PERCENT}% chia đều ({regular} hero, ~{((100 - LEGENDARY_RATE_PERCENT) / regular).toFixed(2)}% mỗi hero).
          </li>
          <li>
            <b className="text-[#fff3d6]">{RANKS.huyen_thoai.en}</b>: {LEGENDARY_RATE_PERCENT}% ({legendary} hero, ~{(LEGENDARY_RATE_PERCENT / legendary).toFixed(2)}% mỗi hero).
          </li>
          <li>Rương Lữ Hành: hero bạn chưa có có tỉ lệ gấp đôi hero đã có, nên ra trùng khó hơn ra mới.</li>
          <li>
            <b className="text-[#ffd6e8]">Rương Waifu</b>: chỉ xuất hiện {waifuAll.length} hero nữ (ngẫu nhiên đều, không nhân đôi tỉ lệ mới; trùng +60 MP; tính chung bảo hiểm 10 lần):{' '}
            {waifuLegendary} Huyền Thoại nữ ({LEGENDARY_RATE_PERCENT}%, ~{(LEGENDARY_RATE_PERCENT / waifuLegendary).toFixed(2)}%/hero) và{' '}
            {waifuRegular} hero nữ còn lại ({100 - LEGENDARY_RATE_PERCENT}%, ~{((100 - LEGENDARY_RATE_PERCENT) / waifuRegular).toFixed(2)}%/hero).
          </li>
          <li>Mỗi ngày vào {LANGUAGE.brand} lần đầu được tặng 1 rương Lữ Hành miễn phí.</li>
          <li>Không giới hạn số rương mở mỗi ngày.</li>
        </ul>
      </details>
    </section>
  );
}
