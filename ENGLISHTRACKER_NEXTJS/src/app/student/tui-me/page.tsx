'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, PackageOpen, Swords } from 'lucide-react';
import { CoinTips } from '@/components/gacha/CoinTips';
import { BagShop } from '@/components/gacha/BagShop';
import { ScrollTopButton } from '@/components/gacha/ScrollTopButton';
import { CollectionGrid } from '@/components/gacha/CollectionGrid';
import { HeroChest } from '@/components/gacha/HeroChest';
import { gachaEnabled, clearLegacyDeck } from '@/lib/gacha/rollout';
import { OpeningHost } from '@/components/gacha/OpeningHost';
import { revealedHeroIds } from '@/components/gacha/opening/fact-stage';
import { ChestGuideDialog } from '@/components/gacha/ChestGuideDialog';
import { STARTER_CHESTS } from '@/components/gacha/StarterPicker';
import { HelpButton } from '@/components/onboarding/HelpButton';
import { gachaApi, type BagKind, type OpenResult, type ShopEntry } from '@/lib/gacha/api';
import {
  ackOpening,
  getGachaState,
  getHeroGate,
  dismissLoginBag,
  markStarterCompletedLocal,
  openBag,
  pendingOpenings,
  refreshGachaState,
  subscribeGacha,
} from '@/lib/gacha/store';
import { sanitizeReturnTo } from '@/lib/hero-gate';
import { readyToUpgrade } from '@/lib/gacha/mastery';
import { heroEntry } from '@/components/gacha/HeroCard';
import { hydrateFromBackend } from '@/lib/local-store';
import { getOnboardingState, subscribeOnboarding } from '@/lib/onboarding/store';
import { cn } from '@/lib/utils';
import { IS_ENGLISH } from '@/lib/language';

type Tab = 'shop' | 'chest' | 'collection';
/** Navy theme tokens scoped to this page so Rương and Sưu tập follow the shop. */
const NAVY = {
  '--background': '230 43% 9%', '--rail': '228 30% 14%', '--surface': '228 30% 14%', '--surface-elevated': '228 30% 18%',
  '--muted': '228 30% 14%', '--foreground': '40 55% 94%', '--secondary-foreground': '228 20% 82%', '--muted-foreground': '228 16% 72%',
  '--border': '228 22% 25%', '--primary': '38 77% 74%', '--primary-foreground': '230 43% 9%',
} as React.CSSProperties;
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
  /** Chests opened together wait here; the first one is on stage. Each keeps the pity counter it was opened with. */
  const [queue, setQueue] = useState<{ result: OpenResult; pityBefore: number }[]>([]);
  const [skipAll, setSkipAll] = useState(false);
  const [focusHero, setFocusHero] = useState<string | null>(null);
  const result = queue[0]?.result ?? null;
  const setResult = (r: OpenResult | null) => setQueue(r ? [{ result: r, pityBefore: 0 }] : []);
  const [loaded, setLoaded] = useState(false);
  const [bagKind, setBagKind] = useState<BagKind>('THUONG');
  const [needHero, setNeedHero] = useState(false);
  const [returnTo, setReturnTo] = useState('/');
  const [justFinishedStarter, setJustFinishedStarter] = useState(false);
  const sawStarterPendingRef = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNeedHero(params.get('need') === 'hero' || params.get('onboarding') === 'starter');
    setReturnTo(sanitizeReturnTo(params.get('returnTo'), '/'));
    // A link from a result page ("hero X is ready to upgrade") lands on that hero's detail in the chest.
    const hero = params.get('hero');
    if (hero) { setTab('chest'); setFocusHero(hero); }
  }, []);

  // The layout around this page adds its own margins; paint the whole viewport navy so no strip shows.
  useEffect(() => {
    const els = [document.body, document.querySelector<HTMLElement>('.tower-learning')].filter((e): e is HTMLElement => !!e);
    const prev = els.map((e) => [e.style.backgroundColor, e.style.backgroundImage]);
    els.forEach((e) => { e.style.backgroundColor = '#0d1020'; e.style.backgroundImage = 'none'; });
    return () => { els.forEach((e, i) => { e.style.backgroundColor = prev[i][0]; e.style.backgroundImage = prev[i][1]; }); };
  }, []);

  const refresh = useCallback(async () => {
    try {
      await refreshGachaState();
      const pending = await pendingOpenings();
      // A scene that was left unfinished plays again until the student has seen it.
      if (pending.length) setQueue((cur) => (cur.length ? cur : pending.map((r) => ({ result: r, pityBefore: 0 }))));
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

  const open = async (entry: ShopEntry, kind: BagKind, count = 1) => {
    setBusy(true);
    setError('');
    const opened: { result: OpenResult; pityBefore: number }[] = [];
    try {
      setBagKind(kind);
      let pity = state.pity;
      for (let i = 0; i < count; i++) {
        const r = await openBag({ kind, scopeType: entry.scopeType, scopeId: entry.scopeId });
        opened.push({ result: r, pityBefore: pity });
        pity = r.pityAfter;
      }
    } catch (e) {
      setError(opened.length
        ? `Chỉ mở được ${opened.length}/${count} rương. ${e instanceof Error ? e.message : ''}`.trim()
        : e instanceof Error ? e.message : 'Không mở được rương.');
    } finally {
      if (opened.length) { setSkipAll(false); setQueue(opened); }
      setBusy(false);
    }
  };

  const openStarter = async () => {
    setBusy(true);
    setError('');
    try {
      const results = await gachaApi.starter();
      if (results?.length) { setBagKind('THUONG'); setSkipAll(false); setQueue([{ result: results[0], pityBefore: 0 }]); }
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không mở được rương khởi đầu.');
    } finally {
      setBusy(false);
    }
  };

  // Heroes won in this batch but not revealed yet must not show up in an earlier scene.
  const ownedIds = useMemo(() => revealedHeroIds(state.cards, queue.map((q) => q.result)), [state.cards, queue]);

  const done = async () => {
    const r = queue[0]?.result;
    setQueue((q) => q.slice(1));
    if (r) await ackOpening(r.openingId).catch(() => {});
    if (queue.length <= 1) { setSkipAll(false); await refresh(); }
  };

  if (!gachaEnabled()) return <main className="p-6 text-sm text-muted-foreground">Túi Mê chưa mở trong môi trường này.</main>;

  const readyHeroes = state.cards.filter(readyToUpgrade);
  const starterBlocked = loaded && (state.cards.length === 0 || state.starterLeft > 0);
  const starterOpened = Math.max(0, Math.min(STARTER_CHESTS, STARTER_CHESTS - state.starterLeft));
  const starterProgressPct = (starterOpened / STARTER_CHESTS) * 100;
  const starterDone = loaded && state.starterLeft === 0 && state.cards.length >= 1 && (justFinishedStarter || needHero);
  const showSandboxPrimary = IS_ENGLISH && !onboarding.sandboxCompleted && !onboarding.sandboxDismissed;
  const hasSpecificReturn = returnTo !== '/' && returnTo !== '/student' && returnTo !== '/student/tui-me';
  const sandboxHref = `/student/sandbox?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <div style={NAVY} className="min-h-dvh bg-[#0d1020] text-[#f6efe4]">
    <main className="mx-auto max-w-5xl space-y-5 p-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Về sảnh"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[#333951] bg-[#151a2e] text-[#f6efe4] hover:bg-[#1d2340]"
          >
            <ArrowLeft size={16} />
          </Link>
          <h1 className="text-xl font-bold text-[#fff3d6]">Túi Mê</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <CoinTips coins={state.coins} />
          <HelpButton defaultTopic="heroes" variant="tower" compact />
        </div>
      </header>

      {state.loginBag && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-md border-2 border-[#f1c583] bg-[#1d2340] px-4 py-3 text-sm font-semibold text-[#fff3d6]">
          <span>Quà đăng nhập hôm nay: +1 rương Lữ Hành miễn phí. Mai quay lại để nhận tiếp.</span>
          <button type="button" onClick={dismissLoginBag} className="tower-cta inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border px-3.5 text-sm font-bold">Đã hiểu</button>
        </div>
      )}
      {readyHeroes.length > 0 && tab !== 'chest' && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-md border-2 border-[#f1c583] bg-[#1d2340] px-4 py-3 text-sm font-semibold text-[#fff3d6]">
          <span>
            {readyHeroes.length === 1
              ? `${heroEntry(readyHeroes[0].heroId)?.name ?? 'Một hero'} đã đủ MP để nâng cấp.`
              : `${readyHeroes.length} hero đã đủ MP để nâng cấp.`}
          </span>
          <button type="button" onClick={() => { setFocusHero(readyHeroes[0].heroId); setTab('chest'); }} className="tower-cta inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border px-3.5 text-sm font-bold">
            Đến rương nâng cấp <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div role="tablist" aria-label="Túi Mê" className="flex gap-2 border-b-2 border-[#333951]">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={cn('-mb-[2px] min-h-[44px] cursor-pointer rounded-t-md border-2 border-b-0 px-4 text-sm font-bold', tab === t.id ? 'border-[#333951] bg-[#1d2340] text-[#f1c583] shadow-[inset_0_3px_0_#f1c583]' : 'border-transparent text-[#c4c9dc] hover:bg-[#151a2e] hover:text-[#fff3d6]')}>
            {t.label}
          </button>
        ))}
      </div>

      {starterBlocked && (
        <section role="status" aria-live="polite" className="space-y-2.5 rounded-lg border-2 border-[#f1c583]/60 bg-[#151a2e] p-4 text-[#f6efe4]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PackageOpen className="h-5 w-5 shrink-0 text-[#f1c583]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#fff3d6]">Mở 4 rương khởi đầu để vào làm bài</h2>
            </div>
            <span className="text-sm font-bold tabular-nums text-[#f1c583]">{starterOpened}/{STARTER_CHESTS}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#0d1020]">
            <div className="h-full rounded-full bg-[#f1c583] transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${starterProgressPct}%` }} />
          </div>
          <p className="text-sm text-[#c4c9dc]">Mở ở thẻ Rương Lữ Hành bên dưới. Mỗi rương một hero mới.</p>
          {tab !== 'shop' && (
            <button type="button" onClick={() => setTab('shop')} className="tower-cta inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border px-3.5 text-sm font-bold">
              Về Cửa hàng để mở rương
            </button>
          )}
        </section>
      )}

      {starterDone && (
        <section role="status" aria-live="polite" className="space-y-3 rounded-lg border-2 border-[#f1c583]/60 bg-[#151a2e] p-4 text-[#f6efe4]">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#f1c583]" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#fff3d6]">Đã mở đủ 4 rương khởi đầu!</h2>
              <p className="text-sm text-[#c4c9dc]">Đội hình đã sẵn sàng.{IS_ENGLISH && ' Vào Sân Tập để làm quen nút bấm trước khi làm bài thật.'}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {showSandboxPrimary && (
              <Link href={sandboxHref} className="tower-cta inline-flex min-h-[44px] items-center gap-2 rounded-md border px-4 text-sm font-bold">
                <Swords className="h-4 w-4" aria-hidden="true" />
                Vào Sân Tập
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            {hasSpecificReturn && (
              <Link
                href={returnTo}
                className={cn('inline-flex min-h-[44px] items-center gap-2 rounded-md border px-4 text-sm font-bold', showSandboxPrimary ? 'border-[#333951] bg-[#0d1020] text-[#f6efe4] hover:bg-[#1d2340]' : 'tower-cta')}
              >
                Quay lại bài đang chọn
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <Link href="/" className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#333951] bg-[#0d1020] px-4 text-sm font-semibold text-[#f6efe4] hover:bg-[#1d2340]">
              Về Sảnh Nhiệm Vụ
            </Link>
          </div>
        </section>
      )}

      {error && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      {!loaded && <p role="status" className="text-sm text-[#c4c9dc]">Đang tải…</p>}

      {loaded && tab === 'shop' && <BagShop state={state} busy={busy} onOpen={open} onOpenStarter={openStarter} />}
      {loaded && tab === 'chest' && (
        <div><HeroChest cards={state.cards} factMode={state.config.factMode} onChanged={refresh} focusHero={focusHero} /></div>
      )}
      {loaded && tab === 'collection' && (
        <div><CollectionGrid cards={state.cards} factMode={state.config.factMode} /></div>
      )}

      {loaded && !result && <ChestGuideDialog context="bag" />}
      <ScrollTopButton />
      <OpeningHost result={result} ownedIds={ownedIds} factMode={state.config.factMode} pityBefore={queue[0]?.pityBefore ?? 0} bagKind={bagKind} onDone={done} queueLeft={Math.max(0, queue.length - 1)} autoSkip={skipAll} onSkipAll={() => setSkipAll(true)} />
    </main>
    </div>
  );
}
