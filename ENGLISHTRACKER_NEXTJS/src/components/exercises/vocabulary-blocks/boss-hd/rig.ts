// The shared skeleton behind every boss pose: where the weight is, where the hands go, what the face does.
// Each boss draws itself from these numbers, so a pose changes its whole silhouette, not just its position.
import type { BossActorPose } from '../combat-engine';
import type { Pt } from './painter';

/** `down` is the dazed body used while the boss lies knocked out. */
export type HdPose = Exclude<BossActorPose, 'fall' | 'defeated'> | 'down';

export type Face = 'calm' | 'blink' | 'roar' | 'laugh' | 'hurt' | 'dazed';

export interface Rig {
  pose: HdPose;
  frame: number;
  /** Upper body shift: negative x leans toward the hero. */
  lean: number;
  crouch: number;
  /** Chest rise of the breath, 0..2 px. */
  breath: number;
  head: Pt;
  /** Hand of the arm on the hero's side, and of the arm behind. */
  near: Pt;
  far: Pt;
  face: Face;
  /** Cloaks, wings and hair: 0 hanging .. 3 blown out. */
  flare: number;
  /** Slow side-to-side drift of loose cloth and tails. */
  sway: number;
}

/** How many distinct frames each pose cycles through. */
export const POSE_FRAMES: Record<HdPose, number> = {
  idle: 8, dash: 1, windup: 2, attack: 2, hit: 2, stunned: 4, laugh: 4, flex: 2, down: 1,
};

const BREATH = [0, 0, 1, 2, 2, 1, 0, 0];
const SWAY = [0, 1, 1, 2, 1, 0, -1, -1];

export function rigFor(pose: HdPose, frame: number): Rig {
  const f = ((Math.trunc(frame) % POSE_FRAMES[pose]) + POSE_FRAMES[pose]) % POSE_FRAMES[pose];
  const odd = f % 2;
  const base: Rig = { pose, frame: f, lean: 0, crouch: 0, breath: 0, head: [0, 0], near: [22, 50], far: [76, 50], face: 'calm', flare: 0, sway: 0 };
  switch (pose) {
    case 'idle':
      return { ...base, breath: BREATH[f], sway: SWAY[f], head: [0, f >= 3 && f <= 4 ? 1 : 0], near: [22, 50 - (f === 5 ? 1 : 0)], far: [76, 50 + (f === 2 ? 1 : 0)], face: f === 6 ? 'blink' : 'calm' };
    case 'dash':
      return { ...base, lean: -7, crouch: 3, head: [-3, 2], near: [13, 46], far: [85, 38], flare: 3, face: 'roar' };
    case 'windup':
      return { ...base, lean: 5 + odd, crouch: 1, head: [2, -1], near: [36, 12 + odd], far: [84, 36], flare: 1, face: 'roar' };
    case 'attack':
      return { ...base, lean: -9, crouch: 2, head: [-3, 3], near: [8, 40 + odd], far: [86, 44], flare: 2, face: 'roar' };
    case 'hit':
      return { ...base, lean: 5 + odd, head: [4, -3], near: [20, 34], far: [82, 32], flare: 2, face: 'hurt' };
    case 'stunned':
      return { ...base, lean: [0, 1, 0, -1][f], crouch: 4, head: [-1, 5], near: [28, 62], far: [72, 62], sway: [1, 0, -1, 0][f], face: 'dazed' };
    case 'laugh':
      return { ...base, lean: 2, crouch: odd, head: [1, -3 + odd], near: [34, 42], far: [86, 30 + odd], flare: 1, face: 'laugh' };
    case 'flex':
      return { ...base, crouch: 1, breath: 2, head: [0, -2], near: [13, 22 + odd], far: [87, 22 + odd], flare: 3, face: 'roar' };
    case 'down':
      return { ...base, crouch: 2, head: [1, 1], near: [24, 56], far: [78, 56], face: 'dazed' };
  }
}

/** A point of the upper body: follows the lean, the crouch and the breath. */
export const upper = (r: Rig, x: number, y: number): Pt => [x + r.lean, y + r.crouch - r.breath];

/** A point of the head. */
export const headAt = (r: Rig, x: number, y: number): Pt => [x + r.lean + r.head[0], y + r.crouch - Math.min(1, r.breath) + r.head[1]];

/** The elbow of an arm: halfway to the hand, bent out by `bend` px. */
export function elbow(shoulder: Pt, hand: Pt, bend: number): Pt {
  const dx = hand[0] - shoulder[0], dy = hand[1] - shoulder[1];
  const len = Math.hypot(dx, dy) || 1;
  return [(shoulder[0] + hand[0]) / 2 - (dy / len) * bend, (shoulder[1] + hand[1]) / 2 + (dx / len) * bend];
}
