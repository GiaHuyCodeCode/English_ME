'use client';

import { Suspense, useEffect, useSyncExternalStore } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';
import { SandboxBattleTrainer } from '@/components/onboarding/SandboxBattleTrainer';
import { sanitizeReturnTo } from '@/lib/hero-gate';
import { getGachaState, refreshGachaState, subscribeGacha } from '@/lib/gacha/store';
import { hydrateFromBackend } from '@/lib/local-store';
import { IS_ENGLISH } from '@/lib/language';

function SandboxPageContent() {
  const searchParams = useSearchParams();
  const returnTo = sanitizeReturnTo(searchParams?.get('returnTo'), '/');
  const gacha = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);

  const router = useRouter();
  // The practice deck is English words: other servers have no sandbox.
  useEffect(() => {
    if (!IS_ENGLISH) router.replace(returnTo);
  }, [router, returnTo]);

  useEffect(() => {
    void hydrateFromBackend().catch(() => {});
    void refreshGachaState().catch(() => {});
  }, []);

  if (!IS_ENGLISH) return null;

  return (
    <SandboxBattleTrainer
      heroCard={gacha.cards[0] ?? null}
      returnTo={returnTo}
    />
  );
}

export default function StudentSandboxPage() {
  return (
    <HeroGateGuard>
      <Suspense fallback={null}>
        <SandboxPageContent />
      </Suspense>
    </HeroGateGuard>
  );
}
