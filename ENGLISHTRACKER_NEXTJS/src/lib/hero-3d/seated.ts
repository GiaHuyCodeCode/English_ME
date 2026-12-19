import type { DanceJoints } from './dances-3d';

export type SeatedKind = 'kart' | 'boat' | 'plane';

const SEAT_Y = 0.5;
/** Thighs flat on the seat, shins down: the vehicle's body hides everything below the waist. */
const SIT: [number, number, number] = [-1.5, 0, 0];

/**
 * Racing: a Roblox hero seated in a vehicle, seen from the side. Pure function of time so it can be tested.
 * `crashed` is the head-shake of a driver who just typed a wrong word.
 */
export type SeatedView = 'side' | 'rear';

export function seatedJoints(kind: SeatedKind, timeSec: number, crashed = false, view: SeatedView = 'side', steer = 0): DanceJoints {
  const s = (hz: number, ph = 0) => Math.sin(timeSec * Math.PI * 2 * hz + ph);
  const base: DanceJoints = {
    // Side view: turned to the vehicle's front. Rear view (chase camera): back to the camera, looking down the road.
    rootYaw: view === 'rear' ? Math.PI : 1.2,
    hipsY: SEAT_Y,
    spine: [0.06, 0, 0],
    head: [0, 0, 0],
    armL: [-1.2, 0, -0.1],
    armR: [-1.2, 0, 0.1],
    legL: [...SIT],
    legR: [...SIT],
  };
  if (kind === 'kart') {
    // Both hands on the wheel, turning it left and right, the body leaning into the bends.
    base.armL = [-1.25 + 0.12 * s(0.6), 0.1 * s(0.6), -0.12];
    base.armR = [-1.25 - 0.12 * s(0.6), -0.1 * s(0.6), 0.12];
    base.spine = [0.06, 0, 0.07 * s(0.6)];
    base.head = [0, 0.15 * s(0.3), 0];
  } else if (kind === 'boat') {
    // Rowing: the arms pull in turn and the back rocks with every stroke.
    base.armL = [-0.9 + 0.7 * s(0.7), 0, -0.2];
    base.armR = [-0.9 - 0.7 * s(0.7), 0, 0.2];
    base.spine = [0.1 + 0.22 * s(0.7, -Math.PI / 2), 0, 0];
    base.head = [-0.05, 0, 0];
  } else {
    // Flying: leaning forward, hands on the yoke, head tipped up into the wind.
    base.armL = [-1.3 + 0.1 * s(0.55), 0, -0.1];
    base.armR = [-1.3 - 0.1 * s(0.55), 0, 0.1];
    base.spine = [0.2, 0, 0.04 * s(0.55)];
    base.head = [-0.12, 0, 0];
    base.hipsY = SEAT_Y + 0.02 * s(0.55);
  }
  if (steer !== 0) {
    // The driver leans into the turn; the wheel hands follow, and a rower pulls the oar on the outside harder.
    base.spine = [base.spine[0], base.spine[1], base.spine[2] + 0.22 * steer];
    base.head = [base.head[0], base.head[1], base.head[2] + 0.12 * steer];
    if (kind === 'kart') {
      base.armL = [base.armL[0], base.armL[1] + 0.25 * steer, base.armL[2]];
      base.armR = [base.armR[0], base.armR[1] + 0.25 * steer, base.armR[2]];
    } else if (kind === 'boat') {
      const left = 1 + 0.9 * Math.max(0, steer) - 0.5 * Math.max(0, -steer);
      const right = 1 + 0.9 * Math.max(0, -steer) - 0.5 * Math.max(0, steer);
      base.armL = [-0.9 + (base.armL[0] + 0.9) * left, base.armL[1], base.armL[2]];
      base.armR = [-0.9 + (base.armR[0] + 0.9) * right, base.armR[1], base.armR[2]];
    }
  }
  if (crashed) {
    base.head = [0.45, 0.6 * s(2.2), 0];
    base.spine = [0.25, 0, 0];
  }
  return base;
}
