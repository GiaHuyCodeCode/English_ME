'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { chestSignature, resolveBattleHeroes, type BattleHeroSetup } from './battle-heroes';
import { getGachaState, getPlayStyle, refreshGachaState, subscribeGacha } from './store';

/** The heroes this student may fight with, from their chest and remembered play style. */
export function useBattleHeroes(): BattleHeroSetup {
  const state = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  useEffect(() => {
    void refreshGachaState().catch(() => {});
  }, []);
  const style = getPlayStyle();
  // Keyed on what the chest holds, not on the array: every refresh of the wallet brings a new array with the same
  // heroes, and a new setup re-draws the lineup, so the hero on stage changed before the student had answered.
  const signature = chestSignature(state.cards);
  return useMemo(
    () => resolveBattleHeroes(style, state.cards),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [signature, style.hero, style.fixedHeroId],
  );
}
