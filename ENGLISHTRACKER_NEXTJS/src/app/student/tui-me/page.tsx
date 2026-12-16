'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, PackageOpen, Swords } from 'lucide-react';
import { CoinAmount } from '@/components/gacha/Stars';
import { BagShop } from '@/components/gacha/BagShop';
import { ScrollTopButton } from '@/components/gacha/ScrollTopButton';
import { CollectionGrid } from '@/components/gacha/CollectionGrid';
import { HeroChest } from '@/components/gacha/HeroChest';
import { gachaEnabled, clearLegacyDeck } from '@/lib/gacha/rollout';
import { OpeningHost } from '@/components/gacha/OpeningHost';
import { ChestGuideDialog } from '@/components/gacha/ChestGuideDialog';
import { StarterPicker, STARTER_CHESTS } from '@/components/gacha/StarterPicker';
import { HelpButton } from '@/components/onboarding/HelpButton';
import type { BagKind, OpenResult, ShopEntry } from '@/lib/gacha/api';
import {
  ackOpening,
  getGachaState,
  getHeroGate,
  markStarterCompletedLocal,
  openBag,
  pendingOpenings,
  refreshGachaState,
  subscribeGacha,
} from '@/lib/gacha/store';
import { sanitizeReturnTo } from '@/lib/hero-gate';
import { hydrateFromBackend } from '@/lib/local-store';
import { getOnboardingState, subscribeOnboarding } from '@/lib/onboarding/store';
import { cn } from '@/lib/utils';

type Tab = 'shop' | 'chest' | 'collection';
const TABS: { id: Tab; label: string }[] = [
  { id: 'shop', label: 'Cửa hàng' },
  { id: 'chest', label: 'Rương' },
  { id: 'collection', label: 'Sưu tập' },
];

export default function TuiMePage() {
  const state = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  const onboarding = useSyncExternalStore(subscribeOnboarding, getOnboardingState, getOnboardingState);
  const [tab, setTab] = useState<Tab>('shop');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<OpenResult | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [pityBefore, setPityBefore] = useState(0);
  const [bagKind, setBagKind] = useState<BagKind>('THUONG');
  const [needHero, setNeedHero] = useState(false);
  const [returnTo, setReturnTo] = useState('/');
  const [justFinishedStarter, setJustFinishedStarter] = useState(false);
  const sawStarterPendingRef = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNeedHero(params.get('need') === 'hero' || params.get('onboarding') === 'starter');
    setReturnTo(sanitizeReturnTo(params.get('returnTo'), '/'));
  }, []);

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

  useEffect(() => {
    if (!loaded) return;
    if (state.starterLeft > 0 || state.cards.length === 0) {
      sawStarterPendingRef.current = true;
      return;
    }
    if (state.starterLeft === 0 && state.cards.length >= 1) {
      const gate = getHeroGate();
      if (gate?.gateRequired || sawStarterPendingRef.current) {
        markStarterCompletedLocal();
      }
      if (sawStarterPendingRef.current) {
        setJustFinishedStarter(true);
        sawStarterPendingRef.current = false;
      }
    }
  }, [loaded, state.starterLeft, state.cards.length]);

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

  const starterBlocked = loaded && (state.cards.length === 0 || state.starterLeft > 0);
  const starterOpened = Math.max(0, Math.min(STARTER_CHESTS, STARTER_CHESTS - state.starterLeft));
  const starterProgressPct = (starterOpened / STARTER_CHESTS) * 100;
  const starterDone = loaded && state.starterLeft === 0 && state.cards.length >= 1 && (justFinishedStarter || needHero);
  const showSandboxPrimary = !onboarding.sandboxCompleted && !onboarding.sandboxDismissed;
  const hasSpecificReturn = returnTo !== '/' && returnTo !== '/student' && returnTo !== '/student/tui-me';
  const sandboxHref = `/student/sandbox?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <div className="min-h-dvh bg-background text-foreground">
    <main className="mx-auto max-w-5xl space-y-5 p-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Về sảnh"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-border hover:bg-rail"
          >
            <ArrowLeft size={16} />
          </Link>
          <h1 className="text-xl font-bold text-foreground">Túi Mê</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="inline-flex min-h-[44px] items-center rounded-md border border-amber-400/50 bg-amber-100/60 px-3 py-1.5 text-sm font-bold text-amber-900 tabular-nums" aria-live="polite">
            <CoinAmount value={`${state.coins} coin`} size={16} />
          </p>
          <HelpButton defaultTopic="heroes" variant="light" compact />
        </div>
      </header>

      <div role="tablist" aria-label="Túi Mê" className="flex gap-6 border-b border-border">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={cn('-mb-px min-h-[44px] cursor-pointer border-b-2 px-1 text-sm font-semibold', tab === t.id ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>
            {t.label}
          </button>
        ))}
      </div>

      {(needHero || starterBlocked) && starterBlocked && (
        <section
          role="status"
          aria-live="polite"
          className="space-y-2.5 rounded-lg border border-amber-400 bg-amber-50 p-4 text-foreground"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PackageOpen className="h-5 w-5 shrink-0 text-amber-800" aria-hidden="true" />
              <h2 className="text-sm font-bold text-foreground">
                Mở đủ 4/4 rương khởi đầu miễn phí để vào làm bài
              </h2>
            </div>
            <span className="font-mono text-xs font-bold tabular-nums text-amber-900">
              {starterOpened}/{STARTER_CHESTS} rương
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-amber-200/70">
            <div
              className="h-full rounded-full bg-amber-600 transition-[width] duration-200 motion-reduce:transition-none"
              style={{ width: `${starterProgressPct}%` }}
            />
          </div>
          <p className="text-sm text-secondary-foreground">
            Bạn cần mở hết cả 4 rương khởi đầu bên dưới để nhận đội hình Hero đầu tiên trước khi bắt đầu bài tập.
          </p>
          {tab !== 'shop' && (
            <button
              type="button"
              onClick={() => setTab('shop')}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-amber-500 bg-amber-200/70 px-3.5 text-sm font-bold text-amber-950 hover:bg-amber-200"
            >
              Về tab Cửa hàng để mở rương
            </button>
          )}
        </section>
      )}

      {starterDone && (
        <section
          role="status"
          aria-live="polite"
          className="space-y-3 rounded-lg border border-[#a5d8bc] bg-[#edf8f1] p-4 text-[#145534]"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1d6843]" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-base font-bold">Đã mở đủ 4/4 rương khởi đầu!</h2>
              <p className="text-sm">
                Đội hình Hero của bạn đã sẵn sàng. Hãy vào Sân Tập 2 từ để làm quen nút Nghe lại, Gợi ý và Parry trước khi làm bài thật.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {showSandboxPrimary && (
              <Link
                href={sandboxHref}
                className="tower-cta inline-flex min-h-[44px] items-center gap-2 rounded-md border px-4 text-sm font-bold"
              >
                <Swords className="h-4 w-4" aria-hidden="true" />
                Vào Sân Tập 2 từ (Làm quen nút bấm &amp; phím tắt)
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            {hasSpecificReturn && (
              <Link
                href={returnTo}
                className={cn(
                  'inline-flex min-h-[44px] items-center gap-2 rounded-md border px-4 text-sm font-bold',
                  showSandboxPrimary
                    ? 'border-[#1d6843]/40 bg-white text-[#145534] hover:bg-[#e2f5ea]'
                    : 'tower-cta',
                )}
              >
                Quay lại bài đang chọn
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#1d6843]/30 bg-white px-4 text-sm font-semibold text-[#145534] hover:bg-[#e2f5ea]"
            >
              Về Sảnh Nhiệm Vụ
            </Link>
          </div>
        </section>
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
