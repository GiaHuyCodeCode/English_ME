/**
 * Dance moves for the Roblox 3D hero rig (Audition mode). Pure functions of time and tempo: every dance loops
 * every two beats and no two dances move the body the same way, so players on one stage never mirror each other.
 */
export type Vec3 = [number, number, number];

export interface DanceJoints {
  rootYaw: number;
  hipsY: number;
  spine: Vec3;
  head: Vec3;
  armL: Vec3;
  armR: Vec3;
  legL: Vec3;
  legR: Vec3;
}

export const DANCE_NAMES = ['Sóng tay', 'Nhún nhảy', 'Robot', 'Xoay vòng', 'Lắc hông', 'Chữ V'] as const;
export const DANCE_COUNT = DANCE_NAMES.length;

const REST_Y = 0.68;
const TAU = Math.PI * 2;

/** The dance a seat performs; seats beyond the last dance wrap around. */
export function danceStyleForSeat(seat: number): number {
  return ((Math.trunc(seat) % DANCE_COUNT) + DANCE_COUNT) % DANCE_COUNT;
}

// Robot: eight held poses per two beats, so the limbs snap instead of sweeping.
const ROBOT_ARMS: Array<[Vec3, Vec3]> = [
  [[-1.57, 0, -0.1], [0.1, 0, 0.18]],
  [[-1.57, 0, -0.1], [-1.57, 0, 0.1]],
  [[0.1, 0, -0.18], [-1.57, 0, 0.1]],
  [[-0.3, 0, -1.57], [-0.3, 0, 1.57]],
  [[-2.6, 0, -0.1], [-1.57, 0, 0.1]],
  [[-1.57, 0, -0.1], [-2.6, 0, 0.1]],
  [[-0.3, 0, -1.57], [-2.6, 0, 0.1]],
  [[0.1, 0, -0.18], [0.1, 0, 0.18]],
];

export function danceJoints(style: number, timeSec: number, bpm: number): DanceJoints {
  const beat = (timeSec * bpm) / 60;
  const p = ((beat / 2) % 1) * TAU; // one loop = two beats
  const s = Math.sin(p);
  const c = Math.cos(p);
  const s2 = Math.sin(2 * p);
  const c2 = Math.cos(2 * p);
  const s4 = Math.sin(4 * p);
  const base: DanceJoints = {
    rootYaw: 0,
    hipsY: REST_Y,
    spine: [0, 0, 0],
    head: [0, 0, 0],
    armL: [0.1, 0, -0.18],
    armR: [0.1, 0, 0.18],
    legL: [0, 0, 0],
    legR: [0, 0, 0],
  };

  switch (danceStyleForSeat(style)) {
    case 0: // Sóng tay: both arms sweep overhead in opposite phase
      return {
        ...base,
        hipsY: REST_Y + 0.025 * s2,
        spine: [0, 0.25 * s, 0],
        head: [0, 0, 0.18 * s],
        armL: [0, 0, -1.5 + 0.7 * s],
        armR: [0, 0, 1.5 + 0.7 * s],
      };
    case 1: // Nhún nhảy: bouncing knees, arms pumping
      return {
        ...base,
        hipsY: REST_Y - 0.05 + 0.07 * c2,
        spine: [0.12 + 0.08 * c2, 0, 0],
        head: [0.1 * c2, 0, 0],
        armL: [-1.0 + 0.55 * c2, 0, -0.3],
        armR: [-1.0 - 0.55 * c2, 0, 0.3],
        legL: [0.3 * c2, 0, -0.08],
        legR: [-0.3 * c2, 0, 0.08],
      };
    case 2: { // Robot: snapping poses
      const step = Math.floor(((beat / 2) % 1) * 8);
      const [aL, aR] = ROBOT_ARMS[step];
      return {
        ...base,
        spine: [0, step % 2 ? 0.35 : -0.35, 0],
        head: [0, step % 2 ? -0.4 : 0.4, 0],
        armL: aL,
        armR: aR,
        legL: [step % 4 < 2 ? 0.25 : 0, 0, 0],
        legR: [step % 4 < 2 ? 0 : 0.25, 0, 0],
      };
    }
    case 3: // Xoay vòng: one full turn every two beats, arms out
      return {
        ...base,
        rootYaw: Math.atan2(s, c),
        hipsY: REST_Y + 0.03 * s4,
        armL: [0.1, 0, -1.25 + 0.15 * s4],
        armR: [0.1, 0, 1.25 - 0.15 * s4],
        legL: [0.2 * s2, 0, 0],
        legR: [-0.2 * s2, 0, 0],
      };
    case 4: // Lắc hông: hands on hips, hips and shoulders swing against each other
      return {
        ...base,
        rootYaw: 0.35 * s,
        hipsY: REST_Y + 0.02 * c2,
        spine: [0, -0.3 * s, 0.22 * s],
        head: [0, 0.35 * s, -0.12 * s],
        armL: [-0.35, 0.7, -0.75 + 0.15 * s],
        armR: [-0.35, -0.7, 0.75 + 0.15 * s],
        legL: [0, 0, -0.1 - 0.12 * s],
        legR: [0, 0, 0.1 - 0.12 * s],
      };
    default: // Chữ V: jump with arms thrown into a V
      return {
        ...base,
        hipsY: REST_Y + 0.11 * Math.max(0, s2),
        spine: [-0.08, 0, 0],
        head: [-0.22, 0.15 * s, 0],
        armL: [-0.2, 0, -2.45 + 0.45 * c2],
        armR: [-0.2, 0, 2.45 - 0.45 * c2],
        legL: [0.1 * c2, 0, -0.2],
        legR: [-0.1 * c2, 0, 0.2],
      };
  }
}
