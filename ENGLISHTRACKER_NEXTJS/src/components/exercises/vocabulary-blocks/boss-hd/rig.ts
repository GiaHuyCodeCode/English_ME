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

type MotionFrame = Partial<Omit<Rig, 'pose' | 'frame'>>;

const WINDUP: readonly MotionFrame[] = [
  { lean: 0, crouch: 0, head: [0, 0], near: [22, 50], far: [76, 50], face: 'calm', flare: 0 },
  { lean: 2, crouch: 1, head: [1, -1], near: [26, 42], far: [80, 45], face: 'calm', flare: 0 },
  { lean: 5, crouch: 2, head: [2, -2], near: [30, 31], far: [84, 38], face: 'roar', flare: 1 },
  { lean: 7, crouch: 3, head: [3, -2], near: [34, 22], far: [86, 32], face: 'roar', flare: 2 },
];

const ATTACK: readonly MotionFrame[] = [
  { lean: 4, crouch: 1, head: [2, 0], near: [28, 42], far: [82, 44], face: 'roar', flare: 1 },
  { lean: 1, crouch: 1, head: [0, 1], near: [19, 34], far: [80, 48], face: 'roar', flare: 2 },
  { lean: -4, crouch: 2, head: [-1, 1], near: [12, 36], far: [77, 50], face: 'roar', flare: 3 },
  { lean: -10, crouch: 5, head: [-3, 2], near: [6, 46], far: [70, 54], face: 'roar', flare: 3 },
  { lean: -5, crouch: 3, head: [-1, 0], near: [14, 51], far: [82, 48], face: 'roar', flare: 1 },
];

const HIT: readonly MotionFrame[] = [
  { lean: 1, head: [1, 0], near: [24, 46], far: [78, 44], face: 'hurt', flare: 1 },
  { lean: 7, head: [4, -2], near: [16, 35], far: [84, 30], face: 'hurt', flare: 2 },
  { lean: 10, head: [5, -4], near: [20, 34], far: [86, 34], face: 'hurt', flare: 3 },
  { lean: 4, crouch: 2, head: [1, -1], near: [25, 50], far: [76, 44], face: 'hurt', flare: 1 },
];

const STUNNED: readonly MotionFrame[] = [
  { lean: 0, crouch: 4, head: [-1, 5], near: [28, 62], far: [72, 62], face: 'dazed', sway: 1 },
  { lean: 1, crouch: 5, head: [0, 6], near: [26, 60], far: [74, 61], face: 'dazed', sway: 0 },
  { lean: 0, crouch: 4, head: [-1, 5], near: [28, 62], far: [72, 62], face: 'dazed', sway: -1 },
  { lean: -1, crouch: 3, head: [-2, 4], near: [30, 61], far: [70, 60], face: 'dazed', sway: 0 },
  { lean: 0, crouch: 4, head: [-1, 5], near: [28, 62], far: [72, 62], face: 'dazed', sway: 1 },
  { lean: 1, crouch: 5, head: [0, 6], near: [26, 60], far: [74, 61], face: 'dazed', sway: 0 },
];

const LAUGH: readonly MotionFrame[] = [
  { lean: 2, crouch: 0, head: [1, -3], near: [34, 42], far: [86, 30], face: 'laugh', flare: 1 },
  { lean: 3, crouch: 1, head: [2, -2], near: [34, 44], far: [84, 27], face: 'laugh', flare: 1 },
  { lean: 2, crouch: 0, head: [1, -4], near: [32, 40], far: [86, 29], face: 'laugh', flare: 2 },
  { lean: 1, crouch: 1, head: [0, -2], near: [34, 43], far: [84, 32], face: 'laugh', flare: 1 },
  { lean: 2, crouch: 0, head: [1, -3], near: [34, 42], far: [86, 30], face: 'laugh', flare: 1 },
  { lean: 3, crouch: 1, head: [2, -2], near: [34, 44], far: [84, 27], face: 'laugh', flare: 1 },
];

const FLEX: readonly MotionFrame[] = [
  { crouch: 1, breath: 2, head: [0, -1], near: [22, 34], far: [74, 34], flare: 1, face: 'calm' },
  { crouch: 1, breath: 2, head: [0, -2], near: [18, 28], far: [80, 28], flare: 2, face: 'roar' },
  { crouch: 1, breath: 3, head: [0, -3], near: [13, 22], far: [87, 22], flare: 3, face: 'roar' },
  { crouch: 1, breath: 2, head: [0, -2], near: [16, 25], far: [84, 25], flare: 2, face: 'roar' },
];

/** More keyframes give each boss a readable wind-up, impact and recoil instead of a two-frame wobble. */
export const POSE_FRAMES: Record<HdPose, number> = {
  idle: 8, dash: 1, windup: WINDUP.length, attack: ATTACK.length, hit: HIT.length,
  stunned: STUNNED.length, laugh: LAUGH.length, flex: FLEX.length, down: 1,
};

const BREATH = [0, 1, 2, 3, 3, 2, 1, 0];
const SWAY = [0, 1, 2, 1, 0, -1, -2, -1];
const IDLE_HEAD: readonly Pt[] = [[0, 0], [0, 0], [1, 0], [1, 1], [0, 1], [-1, 0], [-1, 0], [0, 0]];

export function rigFor(pose: HdPose, frame: number): Rig {
  const f = ((Math.trunc(frame) % POSE_FRAMES[pose]) + POSE_FRAMES[pose]) % POSE_FRAMES[pose];
  const base: Rig = { pose, frame: f, lean: 0, crouch: 0, breath: 0, head: [0, 0], near: [22, 50], far: [76, 50], face: 'calm', flare: 0, sway: 0 };
  switch (pose) {
    case 'idle':
      return { ...base, breath: BREATH[f], sway: SWAY[f], head: IDLE_HEAD[f],
        near: [22, 50 - (f === 5 ? 1 : 0)], far: [76, 50 + (f === 2 ? 1 : 0)], face: f === 6 ? 'blink' : 'calm' };
    case 'dash':
      return { ...base, lean: -7, crouch: 3, head: [-3, 2], near: [13, 46], far: [85, 38], flare: 3, face: 'roar' };
    case 'windup':
      return { ...base, ...WINDUP[f] };
    case 'attack':
      return { ...base, ...ATTACK[f] };
    case 'hit':
      return { ...base, ...HIT[f] };
    case 'stunned':
      return { ...base, ...STUNNED[f] };
    case 'laugh':
      return { ...base, ...LAUGH[f] };
    case 'flex':
      return { ...base, ...FLEX[f] };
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
