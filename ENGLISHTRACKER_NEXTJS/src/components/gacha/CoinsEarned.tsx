'use client';

import { Coins } from 'lucide-react';
import { useEffect, useSyncExternalStore } from 'react';
import { coinsEarnedSince, getGachaState, refreshGachaState, subscribeGacha } from '@/lib/gacha/store';
import { coinsMessage, type CoinsReward } from '@/lib/gacha/coins-message';

/**
 * "+N coin" for the battle that just finished. Uses what the server paid when it told us (practice, which pays less
 * each time), otherwise the wallet change since the battle started.
 */
export function CoinsEarned({ reward }: { reward?: CoinsReward | null }) {
  useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  useEffect(() => {
    void refreshGachaState().catch(() => {});
  }, []);
  const message = coinsMessage(reward, coinsEarnedSince());
  return (
    <div
      role="status"
      className="mx-auto flex w-fit max-w-full flex-col items-center gap-0.5 rounded-md border border-amber-400/50 bg-amber-100/60 px-4 py-2 text-center text-sm font-semibold text-amber-900"
    >
      <span className="flex items-center gap-2">
        <Coins size={16} strokeWidth={1.75} aria-hidden="true" />
        {message.title}
      </span>
      {message.detail && <span className="text-xs font-normal">{message.detail}</span>}
    </div>
  );
}
