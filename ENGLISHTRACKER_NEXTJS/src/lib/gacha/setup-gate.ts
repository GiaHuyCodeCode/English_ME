import type { BattleMode } from '../../components/exercises/vocabulary-blocks/battle-mode';
import type { PlayStyle } from './play-style';

const KEY = 'et-battle-setup-done';

/** True until the student has confirmed the pre-battle sheet once; later quests start without asking. */
export function needsBattleSetup(): boolean {
  try {
    return globalThis.localStorage?.getItem(KEY) !== '1';
  } catch {
    return false;
  }
}

export function markBattleSetupDone(): void {
  try {
    globalThis.localStorage?.setItem(KEY, '1');
  } catch {}
}

/** The existing battle frame setting that matches the sheet's choice. */
export function battleModeFor(mode: PlayStyle['mode']): BattleMode {
  return mode === 'CINEMATIC' ? 'cinematic' : 'normal';
}
