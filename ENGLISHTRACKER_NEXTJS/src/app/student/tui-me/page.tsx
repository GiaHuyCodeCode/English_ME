'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { CoinAmount } from '@/components/gacha/Stars';
import { BagShop } from '@/components/gacha/BagShop';
import { ScrollTopButton } from '@/components/gacha/ScrollTopButton';
import { CollectionGrid } from '@/components/gacha/CollectionGrid';
import { HeroChest } from '@/components/gacha/HeroChest';
import { gachaEnabled, clearLegacyDeck } from '@/lib/gacha/rollout';
import { OpeningHost } from '@/components/gacha/OpeningHost';
import { ChestGuideDialog } from '@/components/gacha/ChestGuideDialog';
import { StarterPicker } from '@/components/gacha/StarterPicker';
import type { BagKind, OpenResult, ShopEntry } from '@/lib/gacha/api';
import { ackOpening, getGachaState, openBag, pendingOpenings, refreshGachaState, subscribeGacha } from '@/lib/gacha/store';
import { hydrateFromBackend } from '@/lib/local-store';
import { cn } from '@/lib/utils';

type Tab = 'shop' | 'chest' | 'collection';
const TABS: { id: Tab; label: string }[] = [
  { id: 'shop', label: 'Cửa hàng' },
  { id: 'chest', label: 'Rương' },
  { id: 'collection', label: 'Sưu tập' },
];

export default function TuiMePage() {
  const state = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  const [tab, setTab] = useState<Tab>('shop');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<OpenResult | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [pityBefore, setPityBefore] = useState(0);
  const [bagKind, setBagKind] = useState<BagKind>('THUONG');
  const [needHero, setNeedHero] = useState(false);
  useEffect(() => { setNeedHero(new URLSearchParams(window.location.search).get('need') === 'hero'); }, []);

  const refresh = useCallback(async () => {
    try {
      await refreshGachaState();
      const pending = await pendingOpenings();
      // A scene that was left unfinished plays again until the student has seen it.
      if (pending.length) setResult((cur) => cur ?? pending[0]);
    } catch {
      setError('Không tải được Túi Mê. Thử lại sau.');
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') clearLegacyDeck(window.localStorage);
    void hydrateFromBackend().catch(() => {});
    void refresh();
  }, [refresh]);

  const open = async (entry: ShopEntry, kind: BagKind) => {
    setBusy(true);
    setError('');
    try {
      setPityBefore(state.pity);
      setBagKind(kind);
      const r = await openBag({ kind, scopeType: entry.scopeType, scopeId: entry.scopeId });
      setResult(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không mở được rương.');
    } finally {
      setBusy(false);
    }
  };

  const done = async () => {
    const r = result;
    setResult(null);
    if (r) await ackOpening(r.openingId).catch(() => {});
    await refresh();
  };

  if (!gachaEnabled()) return <main className="p-6 text-sm text-muted-foreground">Túi Mê chưa mở trong môi trường này.</main>;

  return (
    <div className="min-h-dvh bg-background text-foreground">
    <main className="mx-auto max-w-5xl space-y-5 p-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Về sảnh" className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border">
            <ArrowLeft size={16} />
          </Link>
          <h1 className="text-xl font-bold text-foreground">Túi Mê</h1>
        </div>
        <p className="rounded-md border border-amber-400/50 bg-amber-100/60 px-3 py-1.5 text-sm font-bold text-amber-900" aria-live="polite">
          <CoinAmount value={`${state.coins} coin`} size={16} />
        </p>
      </header>

      <div role="tablist" aria-label="Túi Mê" className="flex gap-6 border-b border-border">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={cn('-mb-px min-h-[44px] cursor-pointer border-b-2 px-1 text-sm font-semibold', tab === t.id ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>
            {t.label}
          </button>
        ))}
      </div>

      {needHero && state.cards.length === 0 && (
        <p role="status" className="rounded-md border border-primary/40 bg-primary/10 p-3 text-sm text-foreground">
          Bạn chưa có hero nào. Mở rương đầu tiên ở đây, rồi quay lại bảng nhiệm vụ để vào bài.
        </p>
      )}
      {error && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      {!loaded && <p role="status" className="text-sm text-muted-foreground">Đang tải…</p>}

      {loaded && state.starterLeft > 0 && tab === 'shop' && (
        <StarterPicker left={state.starterLeft} onDone={refresh} onResult={(r) => { setBagKind('THUONG'); setPityBefore(0); setResult(r); }} />
      )}
      {loaded && tab === 'shop' && <BagShop state={state} busy={busy} onOpen={open} />}
      {loaded && tab === 'chest' && <HeroChest cards={state.cards} factMode={state.config.factMode} onChanged={refresh} />}
      {loaded && tab === 'collection' && <CollectionGrid cards={state.cards} factMode={state.config.factMode} />}

      {loaded && !result && <ChestGuideDialog context="bag" />}
      <ScrollTopButton />
      <OpeningHost result={result} factMode={state.config.factMode} pityBefore={pityBefore} bagKind={bagKind} onDone={done} />
    </main>
    </div>
  );
}
