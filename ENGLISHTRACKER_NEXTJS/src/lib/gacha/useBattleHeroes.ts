'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { resolveBattleHeroes, type BattleHeroSetup } from './battle-heroes';
import { getGachaState, getPlayStyle, refreshGachaState, subscribeGacha } from './store';

/** The heroes this student may fight with, from their chest and remembered play style. */
export function useBattleHeroes(): BattleHeroSetup {
  const state = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  useEffect(() => {
    void refreshGachaState().catch(() => {});
  }, []);
  const style = getPlayStyle();
  return useMemo(
    () => resolveBattleHeroes(style, state.cards),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.cards, style.hero, style.fixedHeroId],
  );
}
