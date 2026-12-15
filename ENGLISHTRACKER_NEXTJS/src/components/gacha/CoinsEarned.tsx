'use client';

import { Coins } from 'lucide-react';
import { useEffect, useSyncExternalStore } from 'react';
import { coinsEarnedSince, getGachaState, refreshGachaState, subscribeGacha } from '@/lib/gacha/store';

/** "+N coin" for the battle that just finished, read from the wallet change since the battle started. */
export function CoinsEarned() {
  useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  useEffect(() => {
    void refreshGachaState().catch(() => {});
  }, []);
  const earned = coinsEarnedSince();
  return (
    <div
      role="status"
      className="mx-auto flex w-fit items-center gap-2 rounded-md border border-amber-400/50 bg-amber-100/60 px-4 py-2 text-sm font-semibold text-amber-900"
    >
      <Coins size={16} strokeWidth={1.75} aria-hidden="true" />
      <span>{earned > 0 ? `+${earned} coin` : 'Coin của bài này đã được tính'}</span>
    </div>
  );
}
