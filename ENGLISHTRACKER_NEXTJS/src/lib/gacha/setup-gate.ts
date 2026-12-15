import type { BattleMode } from '../../components/exercises/vocabulary-blocks/battle-mode';
import type { PlayStyle } from './play-style';

// There is no "choose first" step any more: a student who never opens the play-style sheet fights in Normal
// mode with Random heroes (DEFAULT_PLAY_STYLE). The sheet is optional, opened from the Lobby's style button.

/** The existing battle frame setting that matches the sheet's choice. */
export function battleModeFor(mode: PlayStyle['mode']): BattleMode {
  return mode === 'CINEMATIC' ? 'cinematic' : 'normal';
}
