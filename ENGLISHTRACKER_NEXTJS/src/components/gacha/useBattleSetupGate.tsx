'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { chooseBattleMode, type BattleMode } from '@/components/exercises/vocabulary-blocks/battle-mode';
import { getGachaState, getPlayStyle, refreshGachaState, savePlayStyle, subscribeGacha } from '@/lib/gacha/store';
import { markBattleSetupDone, needsBattleSetup } from '@/lib/gacha/setup-gate';
import type { PlayStyle } from '@/lib/gacha/play-style';
import { gachaEnabled } from '@/lib/gacha/rollout';
import { BattleSetupSheet } from './BattleSetupSheet';

/**
 * Asks "Normal or Cinematic, Random or chosen hero" the first time a quest starts, then never again.
 * Attach {@code onStart} to a quest link's onClick; render {@code sheet} once in the page.
 */
export function useBattleSetupGate(): {
  onStart: (event: MouseEvent<HTMLElement>, href: string) => void;
  sheet: ReactNode;
} {
  const router = useRouter();
  const state = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  const [open, setOpen] = useState(false);
  const pending = useRef<string | null>(null);
  const loaded = useRef(false);
  useEffect(() => {
    void refreshGachaState().then(() => { loaded.current = true; }).catch(() => { loaded.current = true; });
  }, []);

  const onStart = useCallback((event: MouseEvent<HTMLElement>, href: string) => {
    if (!needsBattleSetup()) return;
    event.preventDefault();
    pending.current = href;
    // A student with no hero yet opens a bag first: the shop, then back to the quest board.
    const decide = () => {
      if (gachaEnabled() && getGachaState().cards.length === 0) {
        pending.current = null;
        router.push('/student/tui-me?need=hero');
        return;
      }
      setOpen(true);
    };
    if (loaded.current) decide();
    else void refreshGachaState().catch(() => {}).finally(() => { loaded.current = true; decide(); });
  }, [router]);

  const confirm = (next: PlayStyle, battleMode: BattleMode) => {
    chooseBattleMode(battleMode);
    markBattleSetupDone();
    void savePlayStyle(next).catch(() => {});
    setOpen(false);
    const href = pending.current;
    pending.current = null;
    if (href) router.push(href);
  };

  const sheet = (
    <BattleSetupSheet
      open={open}
      style={getPlayStyle()}
      chest={state.cards}
      onClose={() => { setOpen(false); pending.current = null; }}
      onConfirm={confirm}
      confirmLabel="Vào trận"
    />
  );
  return { onStart, sheet };
}
