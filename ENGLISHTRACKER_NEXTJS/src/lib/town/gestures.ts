import type { DanceJoints } from '../hero-3d/dances-3d';

/** What a hero in a town scene is doing. */
export const MOODS = ['idle', 'talk', 'listen', 'nod', 'scratch', 'wave'] as const;
export type Mood = (typeof MOODS)[number];
export type Side = 'npc' | 'you';

/** The joints of a hero `t` seconds into a mood; `mouthOpen` only while talking. */
export function gesture(mood: Mood, t: number, side: Side): { joints: DanceJoints; mouthOpen?: number } {
  const breath = Math.sin(t * 2.2);
  const joints: DanceJoints = {
    rootYaw: side === 'npc' ? -0.5 : 0.8,
    hipsY: 0.68 + breath * 0.008,
    spine: [0, 0, 0],
    head: [0, 0, 0],
    armL: [-0.08, 0, 0.12 + breath * 0.02],
    armR: [-0.08, 0, -0.12 - breath * 0.02],
    legL: [0, 0, 0.05],
    legR: [0, 0, -0.05],
    elbowL: -0.2,
    elbowR: -0.2,
  };
  if (mood === 'talk') {
    joints.armR = [-0.9 - Math.sin(t * 5) * 0.2, 0, -0.35];
    joints.elbowR = -0.8 - Math.sin(t * 5 + 1) * 0.25;
    joints.head = [Math.sin(t * 6) * 0.04, 0, 0];
    return { joints, mouthOpen: Math.abs(Math.sin(t * 11)) * 0.8 };
  }
  if (mood === 'listen') {
    joints.head = [0.05, side === 'npc' ? -0.1 : 0.1, side === 'npc' ? 0.1 : -0.1];
    joints.armL = [-0.35, 0, 0.1];
    joints.armR = [-0.35, 0, -0.1];
    joints.elbowL = joints.elbowR = -0.9;
  }
  if (mood === 'nod') joints.head = [0.12 + Math.abs(Math.sin(t * 6)) * 0.16, 0, 0];
  if (mood === 'scratch') {
    joints.armR = [-2.5, 0, 0.1];
    joints.elbowR = -1.6 - Math.sin(t * 14) * 0.15;
    joints.head = [0.12, -0.1, -0.16];
  }
  if (mood === 'wave') {
    joints.armR = [-2.6, 0, -0.35 - Math.sin(t * 9) * 0.3];
    joints.elbowR = -0.4;
  }
  return { joints };
}
