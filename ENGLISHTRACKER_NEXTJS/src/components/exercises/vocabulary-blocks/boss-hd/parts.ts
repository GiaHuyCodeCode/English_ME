// Limbs shared by the bosses, and the shape of a boss painter.
import { type Painter, type Pt, type Ramp, type LayerOptions } from './painter';
import { elbow, type Rig } from './rig';

export interface BossLook {
  /** Second phase: half the armour is gone and the boss changes shape. */
  phase: 1 | 2;
  /** Armour wear: 1 chips a piece off, 2 strips another. */
  damage: 0 | 1 | 2;
}

export type BossPainter = (p: Painter, r: Rig, look: BossLook) => void;

/** A two-segment limb as one piece: root -> joint -> tip, tapering r0 -> r1 -> r2. */
export function limb2(p: Painter, ramp: Ramp, root: Pt, joint: Pt, tip: Pt, r0: number, r1: number, r2: number, opts?: LayerOptions) {
  p.layer(ramp, (m) => {
    m.limb(root[0], root[1], joint[0], joint[1], r0, r1);
    m.limb(joint[0], joint[1], tip[0], tip[1], r1, r2);
  }, opts);
}

/** An arm from shoulder to hand with the elbow bent out; returns the elbow. */
export function arm(p: Painter, ramp: Ramp, shoulder: Pt, hand: Pt, r0: number, r1: number, r2: number, bend: number): Pt {
  const joint = elbow(shoulder, hand, bend);
  limb2(p, ramp, shoulder, joint, hand, r0, r1, r2);
  return joint;
}

export const SKIN: Ramp = ['#7d4a38', '#bd8063', '#e2ac8c', '#ffdcc0'];
export const BONE: Ramp = ['#7f7766', '#c2b9a0', '#e9e2cc', '#ffffff'];
export const VOID: Ramp = ['#02010a', '#02010a', '#02010a', '#02010a'];
