// The twelve ways an ultimate is staged. A staging fixes the rhythm (when things gather, hold still and land);
// a hero's cast in ultimates.ts supplies the three effects that make the rhythm theirs.
import { u, type FxCue, type UltiPhase } from './types';
import type { PixelFxId } from '../pixel-fx-catalog';

export type StagingId = 'K1' | 'K2' | 'K3' | 'K4' | 'K5' | 'K6' | 'K7' | 'K8' | 'K9' | 'K10' | 'K11' | 'K12';

/** An effect of a cast: just its name, or a cue when it needs a nudge, its own palette or options. */
export type Part = PixelFxId | FxCue;

export type UltiCast = readonly [staging: StagingId, a: Part, b: Part, c: Part];

/** Which of a, b, c carries the payload: two heroes of one school sharing a staging must differ in it. */
export const STAGING_PAYLOAD: Record<StagingId, 'a' | 'b' | 'c'> = {
  K1: 'c', K2: 'c', K3: 'b', K4: 'c', K5: 'b', K6: 'c', K7: 'b', K8: 'c', K9: 'b', K10: 'c', K11: 'c', K12: 'b',
};

const at = (start: number, part: Part, o: Omit<UltiPhase, 'fx' | 'start'> = {}): UltiPhase => {
  const cue = typeof part === 'string' ? { fx: part } : part;
  const { fx, ...rest } = { ...o, ...cue };
  return u(start, fx, rest);
};

/** Only the stagings that end on one decisive contact flash an impact frame. */
const flash = (start: number): UltiPhase => u(start, 'impactFrame');

const STAGINGS: Record<StagingId, (a: Part, b: Part, c: Part) => UltiPhase[]> = {
  // Draw, silence, one line, and the burst arrives late.
  K1: (a, b, c) => [at(0.02, a, { at: 'hero' }), at(0.52, b, { fit: 0.5 }), at(0.7, c, { shake: 4 })],
  // A domain: the backdrop changes, the boss is held, then the blows land.
  K2: (a, b, c) => [at(0.05, a, { at: 'screen', fit: 2.4 }), at(0.35, b, { fit: 1.1 }), at(0.55, c, { shake: 3 }), at(0.8, c, { dx: 10, fit: 0.6 })],
  // An orb grows overhead, is thrown, and bursts.
  K3: (a, b, c) => [
    at(0.05, a, { at: 'hero', dy: -20, fit: 1.4 }),
    at(0.55, a, { travel: true, fit: 0.45 }), flash(0.68), at(0.7, b, { shake: 5 }), at(0.82, c),
  ],
  // Charge, then a beam held on the boss.
  K4: (a, b, c) => [at(0.02, a, { at: 'hero' }), flash(0.5), at(0.5, b, { at: 'hero', fit: 1.2 }), at(0.62, c, { shake: 4 }), at(0.85, b, { at: 'hero', fit: 0.3 })],
  // An army rises one by one and charges together.
  K5: (a, b, c) => [at(0.05, a, { at: 'floor', dx: -34 }), at(0.17, a, { at: 'floor', dx: -16 }), at(0.29, a, { at: 'floor', dx: 14 }), at(0.55, b, { shake: 3 }), at(0.7, c)],
  // A flurry that speeds up into one heavy blow.
  K6: (a, b, c) => [at(0.3, a, { fit: 0.5 }), at(0.45, b, { dx: 8, fit: 0.45 }), at(0.66, a, { dx: -8, fit: 0.35, flip: true }), flash(0.9), at(0.9, c, { shake: 5 })],
  // An omen on the floor, then something falls on the boss.
  K7: (a, b, c) => [at(0.08, a, { at: 'floor' }), at(0.4, b, { dy: -18, fit: 0.8 }), flash(0.6), at(0.62, b, { shake: 5 }), at(0.76, c, { at: 'floor' })],
  // Cracks run, then waves erupt closer and closer.
  K8: (a, b, c) => [at(0.05, a, { at: 'floor' }), at(0.3, b, { at: 'floor', dx: -34, fit: 0.7 }), at(0.45, b, { at: 'floor', dx: -16, fit: 0.7 }), at(0.6, c, { at: 'floor', shake: 5 })],
  // Transform, hold still, one enormous blow.
  K9: (a, b, c) => [at(0.02, a, { at: 'hero' }), flash(0.55), at(0.56, b, { shake: 6 }), at(0.7, c)],
  // Time stops, the blows are placed, colour returns and everything goes off.
  K10: (a, b, c) => [at(0.05, a, { at: 'hero' }), at(0.28, b, { dx: -10, dy: -8 }), at(0.46, b, { dx: 10, dy: 6, flip: true }), at(0.66, c, { shake: 5 })],
  // A binding flies out, tightens, then judgement.
  K11: (a, b, c) => [at(0.1, a, { travel: true, fit: 0.8 }), at(0.4, b), at(0.66, c, { shake: 4 }), at(0.82, b, { fit: 0.5 })],
  // Gather, then one sweep across the whole arena.
  K12: (a, b, c) => [at(0.02, a, { at: 'hero' }), at(0.5, b, { travel: true, fit: 0.55 }), at(0.58, b, { shake: 3 }), at(0.74, c, { at: 'floor' })],
};

export function stagePhases([staging, a, b, c]: UltiCast): UltiPhase[] {
  return STAGINGS[staging](a, b, c);
}
