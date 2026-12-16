// Enter skips the rest of the hero's battle animation: the scene jumps to the exchange's end and the usual
// hand-over (warrior reveal, stage-clear pause, next word) follows exactly once.
import { HERO_TRANSFORM_MS, STAGE_CLEAR_PAUSE_MS } from './combat-engine';

export type ExchangeEnter = 'skip' | 'wait' | 'advance';

/**
 * What Enter does after a correct answer. While the exchange plays, the first Enter skips it; a second one waits
 * for the scene's hand-over (cutting the warrior reveal short would swap heroes mid-animation). Afterwards it advances.
 */
export function exchangeEnterAction(nowMs: number, exchangeEndsAtMs: number, skipped: boolean): ExchangeEnter {
  if (nowMs >= exchangeEndsAtMs) return 'advance';
  return skipped ? 'wait' : 'skip';
}

/** What still plays once the exchange itself is over: the stage-clear pause and the new warrior's reveal. */
export function heroSequenceTailMs(params: { isStageClear: boolean; isPromoting: boolean; transformMs?: number }): number {
  return (params.isStageClear ? STAGE_CLEAR_PAUSE_MS : 0) + (params.isPromoting ? params.transformMs ?? HERO_TRANSFORM_MS : 0) + 200;
}
