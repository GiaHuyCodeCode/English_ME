'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { chooseBattleMode, useBattleMode, type BattleMode } from '@/components/exercises/vocabulary-blocks/battle-mode';
import { getGachaState, getPlayStyle, refreshGachaState, savePlayStyle, subscribeGacha } from '@/lib/gacha/store';
import type { PlayStyle } from '@/lib/gacha/play-style';
import { MODES } from '@/components/exercises/vocabulary-blocks/BattleModeSwitch';
import { HeroSprite } from './HeroSprite';
import { HERO_CATALOG } from '@/lib/gacha/catalog';
import { BattleSetupSheet } from './BattleSetupSheet';

/** Opens the battle setup sheet from the Lobby; shows the current style at a glance. */
export function PlayStyleToggle({ className }: { className?: string }) {
  const state = useSyncExternalStore(subscribeGacha, getGachaState, getGachaState);
  const [open, setOpen] = useState(false);
  const style = getPlayStyle();
  // Always list the signed-in student's own chest, never a copy left from earlier.
  useEffect(() => { if (open) void refreshGachaState().catch(() => {}); }, [open]);
  const battle = useBattleMode().mode;
  const fixed = battle !== 'simple' && style.hero === 'FIXED' ? state.cards.find((c) => c.heroId === style.fixedHeroId) : undefined;
  const fixedName = fixed ? HERO_CATALOG.find((h) => h.id === fixed.heroId)?.name : undefined;
  const hero = battle === 'simple' ? '' : style.hero === 'FIXED' ? fixedName ? ` · ${fixedName}` : ' · Hero chỉ định' : ' · Random';
  const mode = MODES.find((m) => m.id === battle)?.label ?? 'Normal';

  const confirm = (next: PlayStyle, battleMode: BattleMode) => {
    chooseBattleMode(battleMode);
    // The battle sheet does not know the student's character: keep it.
    void savePlayStyle({ ...next, avatarId: getPlayStyle().avatarId }).catch(() => {});
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        className={className ?? 'tower-back inline-flex cursor-pointer items-center gap-1.5'}
        onClick={() => setOpen(true)}
        aria-label={`Phong cách chơi: ${mode}${hero}. Bấm để đổi.`}
      >
        {fixed
          ? <HeroSprite heroId={fixed.heroId} form={fixed.star} scale={0.5} label={fixedName} />
          : <SlidersHorizontal size={16} aria-hidden="true" />} <span data-tool-text>{mode}{hero}</span>
      </button>
      <BattleSetupSheet open={open} style={style} chest={state.cards} onClose={() => setOpen(false)} onConfirm={confirm} />
    </>
  );
}
