import type { ChibiCombatPose } from '../hero-3d/registry';

/** Tempo of the dance on the hero's detail card. */
export const SHOW_BPM = 116;

/** Height of the hero's jump (0..1): six beats of dancing, then two jumps to close every bar of eight. */
export function hopAt(sec: number): number {
  const beat = ((sec * SHOW_BPM) / 60) % 8;
  return beat < 6 ? 0 : Math.abs(Math.sin(Math.PI * beat));
}

const ULTI_SEC = 2.8;
/** Long enough for the last effect to burn out before the next round. */
const REST_SEC = 1.2;

/** Where a looping ultimate is: which round, effect progress `t` (1 while resting) and the hero's pose. */
export function ultiPhaseAt(sec: number): { loop: number; t: number; pose: ChibiCombatPose; moveT: number } {
  const loop = Math.floor(sec / (ULTI_SEC + REST_SEC));
  const into = sec % (ULTI_SEC + REST_SEC);
  const t = Math.min(1, into / ULTI_SEC);
  if (t < 0.22) return { loop, t, pose: 'windup', moveT: t / 0.22 };
  if (t < 0.84) return { loop, t, pose: 'attack', moveT: (t - 0.22) / 0.62 };
  return { loop, t, pose: 'idle', moveT: 0 };
}

/** How hard the target is being hit right now: 1 as an effect lands, fading to 0. */
export function strikeAt(t: number, hits: readonly number[]): number {
  if (t >= 1) return 0;
  let power = 0;
  for (const start of hits) {
    const at = Math.max(0.3, start + 0.04);
    if (t >= at) power = Math.max(power, 1 - (t - at) / 0.16);
  }
  return Math.max(0, power);
}
