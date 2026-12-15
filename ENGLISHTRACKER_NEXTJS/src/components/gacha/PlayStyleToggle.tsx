'use client';

import { useState, useSyncExternalStore } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { chooseBattleMode } from '@/components/exercises/vocabulary-blocks/battle-mode';
import { getGachaState, getPlayStyle, savePlayStyle, subscribeGacha } from '@/lib/gacha/store';
import { battleModeFor, markBattleSetupDone } from '@/lib/gacha/setup-gate';
import type { PlayStyle } from '@/lib/gacha/play-style';
import { BattleSetupSheet } from './BattleSetupSheet';

/** Opens the battle setup sheet from the Lobby; shows the current style at a glance. */
export function PlayStyleToggle({ className }: { className?: string }) {
  const state = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  const [open, setOpen] = useState(false);
  const style = getPlayStyle();
  const hero = style.hero === 'FIXED' ? 'Hero chỉ định' : 'Random';
  const mode = style.mode === 'CINEMATIC' ? 'Cinematic' : 'Normal';

  const confirm = (next: PlayStyle) => {
    chooseBattleMode(battleModeFor(next.mode));
    markBattleSetupDone();
    void savePlayStyle(next).catch(() => {});
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        className={className ?? 'tower-back inline-flex cursor-pointer items-center gap-1.5'}
        onClick={() => setOpen(true)}
        aria-label={`Phong cách chơi: ${mode}, ${hero}. Bấm để đổi.`}
      >
        <SlidersHorizontal size={14} aria-hidden="true" /> {mode} · {hero}
      </button>
      <BattleSetupSheet open={open} style={style} chest={state.cards} onClose={() => setOpen(false)} onConfirm={confirm} />
    </>
  );
}
