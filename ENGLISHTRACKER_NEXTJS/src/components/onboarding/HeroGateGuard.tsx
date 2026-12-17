'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { PackageOpen } from 'lucide-react';
import { buildHeroGateRedirect, isHeroGateBlocked } from '@/lib/hero-gate';
import { gachaEnabled } from '@/lib/gacha/rollout';
import {
  getGachaState,
  getHeroGate,
  refreshGachaState,
  subscribeGacha,
} from '@/lib/gacha/store';
import { fetchSessionUser, getCurrentUser, hydrateFromBackend } from '@/lib/local-store';
import { isOffline, isOfflineGuest } from '@/lib/offline';
import type { HeroGateSnapshot } from '@/lib/types';

interface HeroGateGuardProps {
  children: React.ReactNode;
}

/**
 * Enforces the mandatory 4-chest starter Hero Gate on student exercise routes.
 * Admins, offline guests, and offline sessions without a server gate are not blocked.
 */
export function HeroGateGuard({ children }: HeroGateGuardProps) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const gachaState = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  const heroGate = useSyncExternalStore(subscribeGacha, getHeroGate, getHeroGate);
  const [phase, setPhase] = useState<'checking' | 'allowed' | 'blocked'>('checking');
  const [gachaLoaded, setGachaLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    const verify = async () => {
      if (!gachaEnabled()) {
        if (active) setPhase('allowed');
        return;
      }

      if (isOffline()) {
        if (active) setPhase('allowed');
        return;
      }

      let user = getCurrentUser();
      if (!user) {
        try {
          user = await fetchSessionUser();
        } catch {
          if (active) setPhase('allowed');
          return;
        }
      }

      if (!active) return;

      if (!user || user.role !== 'student' || isOfflineGuest(user)) {
        setPhase('allowed');
        return;
      }

      let gate: HeroGateSnapshot | null = getHeroGate();
      if (!gate) {
        await hydrateFromBackend().catch(() => false);
        if (!active) return;
        gate = getHeroGate();
      }

      if (!gate) {
        try {
          const refreshed = await refreshGachaState();
          if (!active) return;
          setGachaLoaded(true);
          gate = {
            heroCount: refreshed.cards.length,
            starterLeft: refreshed.starterLeft,
            gateRequired: refreshed.cards.length === 0 || refreshed.starterLeft > 0,
          };
        } catch {
          // Network or server waking failure: fail open rather than trapping the student.
          if (active) setPhase('allowed');
          return;
        }
      }

      if (!active) return;

      if (isHeroGateBlocked(gate)) {
        setPhase('blocked');
        const search = typeof window !== 'undefined' ? window.location.search : '';
        router.replace(buildHeroGateRedirect(`${pathname}${search}`));
        return;
      }

      if (getGachaState().cards.length === 0) {
        try {
          await refreshGachaState();
        } catch {
          // Network or server waking failure: fail open rather than trapping the student.
        }
        if (!active) return;
      }

      setPhase('allowed');
    };

    void verify();
    return () => {
      active = false;
    };
  }, [pathname, router]);

  useEffect(() => {
    if (!gachaEnabled() || isOffline()) return;
    const user = getCurrentUser();
    if (!user || user.role !== 'student' || isOfflineGuest(user)) return;

    const effectiveGate: HeroGateSnapshot | null = heroGate ?? (gachaLoaded
      ? {
          heroCount: gachaState.cards.length,
          starterLeft: gachaState.starterLeft,
          gateRequired: gachaState.cards.length === 0 || gachaState.starterLeft > 0,
        }
      : null);

    if (!effectiveGate) return;

    if (isHeroGateBlocked(effectiveGate)) {
      setPhase('blocked');
      const search = typeof window !== 'undefined' ? window.location.search : '';
      router.replace(buildHeroGateRedirect(`${pathname}${search}`));
    } else if (phase === 'blocked') {
      setPhase('allowed');
    }
  }, [heroGate, gachaState, gachaLoaded, pathname, phase, router]);

  if (phase === 'allowed') {
    return <>{children}</>;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="tower-paper tower-workbench mx-auto my-8 flex max-w-md flex-col items-center gap-3 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-rail text-primary">
        <PackageOpen className="h-5 w-5" aria-hidden="true" />
      </div>
      <h1 className="text-base font-bold text-foreground">
        {phase === 'blocked'
          ? 'Cần mở đủ 4 rương khởi đầu tại Túi Mê'
          : 'Đang kiểm tra đội hình Hero…'}
      </h1>
      <p className="text-sm text-muted-foreground">
        {phase === 'blocked'
          ? 'Đang chuyển bạn đến Túi Mê để nhận 4 Hero miễn phí trước khi làm bài.'
          : 'Vui lòng chờ trong giây lát.'}
      </p>
    </div>
  );
}
