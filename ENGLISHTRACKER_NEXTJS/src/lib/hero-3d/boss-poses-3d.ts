// How each 3D boss gathers power, strikes, takes a blow, goes down and gets up. Eight bosses, eight bodies: every
// one has its own charge (coil, press, release), its own way of reeling and its own weight. Pure maths, no drawing.
import type { Boss3DId } from './registry';
import type { Hero3DSkeleton } from './skeleton';
import { DASH_KEYS, GUARD, blendKeys, strikePose, type CombatKey, type StrikeFamily } from './combat-keys-3d';

type V = [number, number, number];

/** A body position plus what only a boss needs. `y` is ignored: the body is always set down on the floor, then `lift`ed. */
export interface BossKey extends CombatKey {
  /** Turn of the whole body: 0 faces the camera, 0.85 faces the hero. */
  yaw: number;
  /** The body tipped over its hips: -1.5 lies on its back. */
  tilt: number;
  /** Height off the floor. */
  lift: number;
  /** 0: the weapon rests as it does when standing idle, 1: held for combat. */
  grip: number;
}

export type BossAct = 'charge' | 'hold' | 'windup' | 'attack' | 'dash' | 'hit' | 'stagger' | 'recover' | 'fall';

/** Baked frames per act. Together they must fit the boss frame cache (see MAX_BOSS_FRAMES). */
export const BOSS_ACT_FRAMES: Record<BossAct, number> = {
  charge: 14, hold: 8, windup: 4, attack: 7, dash: 6, hit: 6, stagger: 8, recover: 5, fall: 20,
};
/** A blow snaps the boss one of three ways, in turn: folded over, spun left, thrown back. */
export const BOSS_HIT_KINDS = 3;

const FACING = 0.85;
const THIGH = 0.22;
const SHIN = 0.34;

const legDepth = (leg: V, knee: number) => (THIGH * Math.cos(leg[0]) + SHIN * Math.cos(leg[0] + knee)) * Math.cos(leg[2]);

/** Bends the longer leg until both soles are level, so neither foot hangs in the air. */
function level(k: BossKey): BossKey {
  const dl = legDepth(k.legL, k.kneeL), dr = legDepth(k.legR, k.kneeR);
  const goal = Math.min(dl, dr);
  const solve = (leg: V, knee: number) => {
    let lo = knee, hi = 2.6;
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (legDepth(leg, mid) > goal) lo = mid; else hi = mid;
    }
    return lo;
  };
  return dl > dr ? { ...k, kneeL: solve(k.legL, k.kneeL) } : { ...k, kneeR: solve(k.legR, k.kneeR) };
}

const FIGHT: BossKey = { ...GUARD, yaw: FACING, tilt: 0, lift: 0, grip: 1 };
const pose = (over: Partial<BossKey>, from: BossKey = FIGHT): BossKey => level({ ...from, ...over });
/** For bodies whose feet are not on the floor. */
const free = (over: Partial<BossKey>, from: BossKey = FIGHT): BossKey => ({ ...from, ...over });

/** The idle stance the boss leaves from and comes back to. */
export const BOSS_REST: BossKey = {
  y: 0, spine: [0, 0, 0], head: [0, 0, 0], armL: [0.1, 0, -0.18], armR: [0.1, 0, 0.18], elbowL: 0, elbowR: 0,
  legL: [0, 0, 0], legR: [0, 0, 0], kneeL: 0, kneeR: 0, wrist: 0, cape: 0.08, yaw: 0, tilt: 0, lift: 0, grip: 0,
};

interface BossBody {
  /** Drawing the power in, crushing it down, and the stance it is held in. */
  coil: BossKey;
  press: BossKey;
  release: BossKey;
  /** Shake of the muscles while pressing, radians. */
  tremor: number;
  /** Chest rise while holding, radians; `bob` is how far a floating boss drifts. */
  breath: number;
  bob: number;
  strike: StrikeFamily;
  /** How far a blow throws it: a titan hardly moves, an insect is flung. */
  recoil: number;
  /** Its own flinch, mixed into every blow. */
  flinch: BossKey;
  /** Swaying on its feet between blows. */
  dazed: BossKey;
  sway: number;
}

const BODIES: Record<Boss3DId, BossBody> = {
  // Ainz: a caster. Bows over the orb in his ribs, then rises off the floor with both palms open to the sky.
  spectral_lich: {
    coil: pose({ spine: [0.38, 0, 0], head: [0.35, 0, 0], armL: [-0.95, 0.5, 0.15], armR: [-0.95, -0.5, -0.15], elbowL: -1.5, elbowR: -1.5, legL: [-0.2, 0, -0.05], kneeL: 0.4, legR: [0.12, 0, 0.05], kneeR: 0.3, cape: 0.15, grip: 0.4 }),
    press: free({ spine: [0.3, 0, 0], head: [0.4, 0, 0], armL: [-0.5, 0, -0.75], armR: [-0.5, 0, 0.75], elbowL: -1.1, elbowR: -1.1, legL: [0.05, 0, -0.03], kneeL: 0.35, legR: [0.2, 0, 0.03], kneeR: 0.5, lift: 0.05, cape: 0.5, grip: 0.4 }),
    release: free({ spine: [-0.18, 0, 0], head: [-0.28, 0, 0], armL: [-1.05, 0, -1.3], armR: [-1.05, 0, 1.3], elbowL: -0.75, elbowR: -0.75, legL: [0.1, 0, -0.03], kneeL: 0.25, legR: [0.28, 0, 0.03], kneeR: 0.55, lift: 0.17, cape: 0.85, grip: 1, wrist: 0.5, yaw: 0.45 }),
    tremor: 0.012, breath: 0.03, bob: 0.03, strike: 'cast', recoil: 0.9,
    flinch: pose({ spine: [0.42, 0.2, 0.1], head: [0.3, -0.2, 0.1], armL: [-1.0, 0.6, 0.2], elbowL: -1.6, armR: [0.3, 0, 0.9], elbowR: -0.4, cape: 0.7 }),
    dazed: pose({ spine: [0.32, 0.1, 0.06], head: [0.34, 0, 0.12], armL: [-0.95, 0.55, 0.2], elbowL: -1.55, armR: [0.05, 0, 0.3], elbowR: -0.3, legL: [-0.35, 0, -0.08], kneeL: 0.75, legR: [0.25, 0, 0.08], kneeR: 0.7, cape: 0.2 }),
    sway: 0.07,
  },
  // Akainu: a horse stance. Crushes magma into one fist at his hip, then holds it up burning.
  magma_demon: {
    coil: pose({ spine: [0.2, -0.3, 0], head: [0.05, 0.25, 0], armR: [0.35, 0, 0.35], elbowR: -1.7, armL: [-0.8, 0.5, 0.1], elbowL: -1.2, legL: [-0.55, 0, -0.4], kneeL: 1.0, legR: [-0.2, 0, 0.45], kneeR: 0.85, cape: 0.2 }),
    press: pose({ spine: [0.42, -0.6, 0], head: [-0.15, 0.5, 0], armR: [0.6, 0, 0.3], elbowR: -1.95, armL: [-0.75, 0.9, 0.35], elbowL: -1.7, legL: [-0.95, 0, -0.42], kneeL: 1.6, legR: [-0.45, 0, 0.5], kneeR: 1.35, cape: 0.35 }),
    release: pose({ spine: [-0.12, -0.3, 0], head: [-0.12, 0.25, 0], armR: [-1.5, 0, 1.15], elbowR: -1.25, wrist: 0.35, armL: [0.1, 0, -0.85], elbowL: -1.1, legL: [-0.75, 0, -0.55], kneeL: 1.2, legR: [-0.2, 0, 0.6], kneeR: 0.9, cape: 0.8, yaw: 0.65 }),
    tremor: 0.03, breath: 0.05, bob: 0, strike: 'punch', recoil: 0.8,
    flinch: pose({ spine: [0.3, -0.35, 0], head: [0.1, -0.35, 0], armL: [-1.3, 0.3, 0], elbowL: -1.8, armR: [0.4, 0, 0.55], elbowR: -0.9, legL: [-0.5, 0, -0.3], kneeL: 0.9, legR: [0.35, 0, 0.3], kneeR: 0.7 }),
    dazed: pose({ spine: [0.5, -0.1, 0], head: [-0.2, 0.1, 0], armL: [-0.75, 0, -0.1], elbowL: -0.35, armR: [-0.3, 0, 0.35], elbowR: -0.6, legL: [-0.8, 0, -0.3], kneeL: 1.25, legR: [0.1, 0, 0.35], kneeR: 0.9, cape: 0.25 }),
    sway: 0.04,
  },
  // Reiner: locks his arms in front of his face like a gate, then throws the gate open and flexes the plate.
  crimson_juggernaut: {
    coil: pose({ spine: [0.28, 0, 0], head: [0.2, 0, 0], armL: [-1.5, 0.55, 0.25], armR: [-1.5, -0.55, -0.25], elbowL: -1.5, elbowR: -1.5, legL: [-0.45, 0, -0.25], kneeL: 0.9, legR: [0.05, 0, 0.3], kneeR: 0.75 }),
    press: pose({ spine: [0.62, 0, 0], head: [0.3, 0, 0], armL: [-1.45, 0.7, 0.35], armR: [-1.45, -0.7, -0.35], elbowL: -1.95, elbowR: -1.95, legL: [-0.95, 0, -0.3], kneeL: 1.65, legR: [-0.3, 0, 0.35], kneeR: 1.35, cape: 0.3 }),
    release: pose({ spine: [-0.2, 0, 0], head: [-0.08, 0, 0], armL: [-1.45, 0, -1.4], armR: [-1.45, 0, 1.4], elbowL: -1.5, elbowR: -1.5, wrist: 0.9, legL: [-0.45, 0, -0.5], kneeL: 0.8, legR: [0.0, 0, 0.55], kneeR: 0.65, cape: 0.7, yaw: 0.45 }),
    tremor: 0.028, breath: 0.045, bob: 0, strike: 'slam', recoil: 0.68,
    flinch: pose({ spine: [0.25, 0.3, 0], head: [0.15, 0.2, 0], armL: [-1.55, 0.4, 0.1], elbowL: -1.7, armR: [-0.4, 0, 0.6], elbowR: -1.0, legL: [-0.6, 0, -0.25], kneeL: 0.9, legR: [0.55, 0, 0.3], kneeR: 0.5 }),
    dazed: pose({ spine: [0.35, 0.15, 0], head: [0.05, -0.1, 0], armL: [-1.2, 0.35, 0.05], elbowL: -1.3, armR: [0.0, 0, 0.4], elbowR: -0.5, legL: [-0.7, 0, -0.25], kneeL: 1.15, legR: [0.35, 0, 0.3], kneeR: 0.75 }),
    sway: 0.035,
  },
  // Ashborn: sinks to one knee with a hand on the floor, then stands and calls the shadows up with a raised palm.
  shadow_monarch: {
    coil: pose({ spine: [0.35, 0.1, 0], head: [0.2, 0, 0], armL: [-0.6, 0, -0.1], elbowL: -0.4, armR: [0.3, 0, 0.35], elbowR: -0.5, legL: [-0.9, 0, -0.1], kneeL: 1.3, legR: [0.35, 0, 0.1], kneeR: 1.0, cape: 0.25 }),
    press: pose({ spine: [0.72, 0.25, 0], head: [0.15, -0.1, 0], armL: [-0.75, 0, -0.05], elbowL: -0.05, armR: [0.75, 0, 0.5], elbowR: -0.3, legL: [-1.5, 0, -0.15], kneeL: 1.75, legR: [0.15, 0, 0.1], kneeR: 1.65, cape: 0.5 }),
    release: pose({ spine: [-0.14, -0.2, 0], head: [-0.05, 0.15, 0], armR: [-1.75, 0, 0.6], elbowR: -0.2, wrist: 0.9, armL: [0.5, 0, -0.8], elbowL: -0.25, legL: [-0.4, 0, -0.15], kneeL: 0.25, legR: [0.4, 0, 0.2], kneeR: 0.1, cape: 1.05 }),
    tremor: 0.012, breath: 0.03, bob: 0, strike: 'flat', recoil: 0.8,
    flinch: pose({ spine: [-0.2, 0.45, 0], head: [-0.1, 0.35, 0], armL: [-0.4, 0, -0.75], elbowL: -0.7, armR: [0.6, 0, 0.4], elbowR: -0.5, legL: [-0.3, 0, -0.1], kneeL: 0.4, legR: [0.75, 0, 0.1], kneeR: 0.4, cape: 1.0 }),
    dazed: pose({ spine: [0.45, 0.2, 0], head: [0.1, -0.2, 0], armL: [-0.95, 0.2, 0], elbowL: -0.5, armR: [0.25, 0, 0.35], elbowR: -0.5, legL: [-1.15, 0, -0.12], kneeL: 1.5, legR: [0.35, 0, 0.12], kneeR: 1.25, cape: 0.35 }),
    sway: 0.045,
  },
  // Sukuna: never strains. Brings his hands together in a seal, then leans back and looks down on the hero.
  curse_king: {
    coil: pose({ spine: [0.08, 0, 0], head: [0.18, 0, 0], armL: [-0.75, 0, -0.55], armR: [-0.75, 0, 0.55], elbowL: -1.2, elbowR: -1.2, legL: [-0.2, 0, -0.18], kneeL: 0.3, legR: [0.12, 0, 0.18], kneeR: 0.2 }),
    press: pose({ spine: [0.2, 0, 0], head: [0.28, 0, 0], armL: [-1.0, 0.72, 0.28], armR: [-1.0, -0.72, -0.28], elbowL: -1.15, elbowR: -1.15, legL: [-0.4, 0, -0.26], kneeL: 0.7, legR: [0.05, 0, 0.26], kneeR: 0.55, cape: 0.3 }),
    release: pose({ spine: [-0.26, 0, 0], head: [-0.2, 0, 0.18], armL: [-1.35, 0.62, 0.22], armR: [-1.35, -0.62, -0.22], elbowL: -0.75, elbowR: -0.75, legL: [-0.35, 0, -0.42], kneeL: 0.3, legR: [0.1, 0, 0.42], kneeR: 0.12, cape: 0.95, yaw: 0.6 }),
    tremor: 0.008, breath: 0.035, bob: 0, strike: 'seal', recoil: 0.85,
    flinch: pose({ spine: [-0.28, -0.35, 0.08], head: [-0.4, -0.5, 0.2], armL: [0.3, 0, -0.5], elbowL: -0.5, armR: [0.3, 0, 0.55], elbowR: -0.6, legL: [-0.45, 0, -0.15], kneeL: 0.3, legR: [0.5, 0, 0.15], kneeR: 0.4 }),
    dazed: pose({ spine: [0.12, -0.25, 0.06], head: [0.15, 0.35, 0.22], armL: [-1.75, 0.5, 0.1], elbowL: -1.75, armR: [0.1, 0, 0.3], elbowR: -0.25, legL: [-0.3, 0, -0.15], kneeL: 0.5, legR: [0.3, 0, 0.15], kneeR: 0.35 }),
    sway: 0.06,
  },
  // Kokushibo: stillness. Settles into a low iai stance, hand on the hilt, and barely breathes.
  six_eyed_swordsman: {
    coil: pose({ spine: [0.22, -0.35, 0], head: [-0.1, 0.3, 0], armR: [-0.45, -0.4, -0.15], elbowR: -1.2, wrist: 0.6, armL: [-0.35, 0.2, 0.1], elbowL: -1.1, legL: [-0.6, 0, -0.08], kneeL: 0.9, legR: [0.45, 0, 0.08], kneeR: 0.6 }),
    press: pose({ spine: [0.5, -0.65, 0], head: [-0.3, 0.55, 0], armR: [-0.5, -0.7, -0.35], elbowR: -1.4, wrist: 0.95, armL: [-0.3, 0.3, 0.2], elbowL: -1.3, legL: [-1.15, 0, -0.1], kneeL: 1.5, legR: [0.75, 0, 0.1], kneeR: 1.0, cape: 0.25 }),
    release: pose({ spine: [0.58, -0.72, 0], head: [-0.42, 0.62, 0], armR: [-0.55, -0.75, -0.35], elbowR: -1.45, wrist: 1.0, armL: [-0.35, 0.35, 0.2], elbowL: -1.35, legL: [-1.3, 0, -0.1], kneeL: 1.7, legR: [0.85, 0, 0.1], kneeR: 1.05, cape: 0.6 }),
    tremor: 0, breath: 0.018, bob: 0, strike: 'iai', recoil: 1,
    flinch: pose({ spine: [-0.1, 0.5, 0], head: [-0.2, 0.3, 0], armR: [-0.9, 0.3, 0.6], elbowR: -0.7, wrist: -0.3, armL: [-0.2, 0, -0.6], elbowL: -0.7, legL: [-0.65, 0, -0.1], kneeL: 0.6, legR: [0.7, 0, 0.1], kneeR: 0.5 }),
    // Leaning on the sword.
    dazed: pose({ spine: [0.5, 0.15, 0], head: [0.05, -0.1, 0], armR: [-0.95, -0.15, 0.05], elbowR: -0.35, wrist: 1.25, armL: [-0.25, 0, -0.25], elbowL: -0.6, legL: [-0.85, 0, -0.1], kneeL: 1.25, legR: [0.35, 0, 0.1], kneeR: 1.0 }),
    sway: 0.04,
  },
  // Beru: an insect. Crouches almost to the floor with claws spread, then rears up and screeches.
  ant_emperor: {
    coil: pose({ spine: [0.6, 0.15, 0], head: [-0.4, 0, 0], armL: [-0.7, 0, -0.5], elbowL: -0.7, armR: [-0.7, 0, 0.5], elbowR: -0.7, legL: [-0.9, 0, -0.3], kneeL: 1.5, legR: [-0.3, 0, 0.35], kneeR: 1.3, cape: 0.2 }),
    press: pose({ spine: [1.0, 0.1, 0], head: [-0.8, 0, 0.1], armL: [-0.75, 0, -0.5], elbowL: -0.15, armR: [-0.7, 0, 0.55], elbowR: -0.2, legL: [-1.5, 0, -0.4], kneeL: 2.2, legR: [-0.85, 0, 0.45], kneeR: 2.0, cape: 0.5 }),
    release: pose({ spine: [-0.3, 0, 0], head: [0.05, 0, 0], armL: [-1.2, 0, -1.2], elbowL: -1.2, armR: [-0.7, 0, 1.25], elbowR: -0.6, wrist: 0.4, legL: [-0.75, 0, -0.5], kneeL: 1.25, legR: [-0.1, 0, 0.55], kneeR: 1.05, cape: 1.25, yaw: 0.6 }),
    tremor: 0.045, breath: 0.05, bob: 0, strike: 'flurry', recoil: 1.15,
    flinch: pose({ spine: [-0.45, 0.2, 0.15], head: [-0.35, 0.2, 0.2], armL: [-0.7, 0, -1.3], elbowL: -0.6, armR: [-0.4, 0, 1.3], elbowR: -0.7, legL: [-0.8, 0, -0.2], kneeL: 0.9, legR: [0.4, 0, 0.25], kneeR: 0.9, cape: 1.1 }),
    dazed: pose({ spine: [0.7, 0.2, 0.05], head: [-0.35, -0.2, 0.15], armL: [-0.75, 0, -0.35], elbowL: -0.25, armR: [0.15, 0, 0.7], elbowR: -0.9, legL: [-1.05, 0, -0.3], kneeL: 1.65, legR: [-0.2, 0, 0.35], kneeR: 1.35, cape: 0.4 }),
    sway: 0.07,
  },
  // Kaido: winds the whole trunk up behind him, then stands with the weapon to the sky and lets the storm come down.
  storm_dragon: {
    coil: pose({ spine: [0.12, -0.45, 0], head: [-0.05, 0.4, 0], armR: [-0.4, -0.2, 0.55], elbowR: -1.1, wrist: 0.4, armL: [-0.9, 0.3, 0], elbowL: -0.9, legL: [-0.5, 0, -0.3], kneeL: 0.8, legR: [0.15, 0, 0.35], kneeR: 0.7 }),
    press: pose({ spine: [0.3, -0.95, 0], head: [-0.15, 0.8, 0], armR: [0.55, 0, 0.6], elbowR: -0.7, wrist: 0.7, armL: [-1.0, 0.6, 0.2], elbowL: -1.0, legL: [-0.85, 0, -0.35], kneeL: 1.35, legR: [0.1, 0, 0.42], kneeR: 1.15, cape: 0.35 }),
    release: pose({ spine: [-0.18, 0.05, 0], head: [-0.22, 0, 0], armR: [-1.6, 0, 1.35], elbowR: -1.2, wrist: 0.5, armL: [-1.0, 0, -1.1], elbowL: -1.4, legL: [-0.4, 0, -0.5], kneeL: 0.7, legR: [0.1, 0, 0.6], kneeR: 0.5, cape: 0.95, yaw: 0.55 }),
    tremor: 0.024, breath: 0.05, bob: 0, strike: 'slash', recoil: 0.78,
    flinch: pose({ spine: [-0.1, 0.35, 0.1], head: [-0.15, 0.4, 0.15], armL: [-0.3, 0, -0.8], elbowL: -1.0, armR: [0.3, 0, 0.6], elbowR: -0.6, legL: [-0.4, 0, -0.3], kneeL: 0.6, legR: [0.6, 0, 0.3], kneeR: 0.5 }),
    // Reeling like a drunk, one hand to his head.
    dazed: pose({ spine: [0.1, 0.1, 0.12], head: [0.25, 0.1, 0.2], armL: [-1.9, 0.45, 0.05], elbowL: -1.7, armR: [0.05, 0, 0.4], elbowR: -0.3, wrist: 0.2, legL: [-0.45, 0, -0.25], kneeL: 0.75, legR: [0.35, 0, 0.3], kneeR: 0.6 }),
    sway: 0.1,
  },
};

/** The three ways a blow lands, before each boss's own flinch is mixed in. */
const BLOWS: readonly BossKey[] = [
  // Body shot: folds over it, hips driven back.
  pose({ spine: [0.72, 0, 0], head: [0.35, 0, 0], armL: [-1.1, 0.2, -0.15], elbowL: -0.7, armR: [-1.0, -0.2, 0.2], elbowR: -0.7, legL: [-0.75, 0, -0.1], kneeL: 0.7, legR: [0.1, 0, 0.12], kneeR: 0.8, cape: 0.9 }),
  // Hook: the head whips round and the trunk follows.
  pose({ spine: [-0.12, -0.75, 0.14], head: [-0.1, -0.7, 0.2], armL: [-0.7, 0, -0.95], elbowL: -0.4, armR: [0.6, 0, 0.75], elbowR: -0.5, legL: [-0.55, 0, -0.18], kneeL: 0.55, legR: [0.6, 0, 0.15], kneeR: 0.5, cape: 0.9 }),
  // Upper: chin up, chest open, arms left behind.
  pose({ spine: [-0.62, 0.2, 0], head: [-0.6, 0.1, 0], armL: [-0.75, 0, -0.75], elbowL: -0.35, armR: [-0.7, 0, 0.8], elbowR: -0.35, legL: [-0.6, 0, -0.1], kneeL: 0.2, legR: [0.65, 0, 0.12], kneeR: 0.75, cape: 0.15 }),
];

const FALL_TILT = -1.48;
const LYING: BossKey = {
  ...FIGHT, yaw: 1.2, tilt: FALL_TILT, spine: [0, 0, 0], head: [0.1, 0.25, 0], armL: [-0.1, 0, -1.15], elbowL: -0.35, armR: [-0.05, 0, 1.1], elbowR: -0.3, wrist: 0.5,
  legL: [-0.12, 0, -0.18], kneeL: 0.35, legR: [-0.35, 0, 0.16], kneeR: 0.85, cape: 0,
};
/** [time of the fall 0..1, body]. The times follow FALL in boss-art, which the arena's timing is built on. */
const FALL_KEYS: readonly (readonly [number, BossKey])[] = [
  [0, BLOWS[2]],
  [0.06, free({ ...BLOWS[2], tilt: -0.25, lift: 0.03, yaw: 1 })],
  // Thrown clear of the floor: hips first, limbs trailing.
  [0.14, free({ yaw: 1.15, tilt: -0.85, lift: 0.22, spine: [0.3, 0, 0], head: [0.35, 0, 0], armL: [-1.5, 0, -0.7], elbowL: -0.2, armR: [-1.4, 0, 0.75], elbowR: -0.2, legL: [-0.9, 0, -0.15], kneeL: 0.5, legR: [-0.6, 0, 0.18], kneeR: 0.8, cape: 0.2 })],
  // Lands on its back: the head and the arms slap down, the legs kick up.
  [0.215, free({ ...LYING, head: [-0.2, 0.1, 0], armL: [-0.9, 0, -1.0], armR: [-0.8, 0, 1.0], legL: [-0.95, 0, -0.18], kneeL: 0.6, legR: [-1.05, 0, 0.18], kneeR: 0.9 })],
  [0.3, free({ ...LYING, lift: 0.05, legL: [-0.4, 0, -0.18], legR: [-0.55, 0, 0.18] })],
  [0.4, LYING],
  [0.6, LYING],
  // Sits up on one arm...
  [0.72, free({ yaw: 1.1, tilt: -0.72, spine: [0.42, 0.2, 0], head: [0.35, 0, 0], armL: [0.75, 0, -0.45], elbowL: -0.1, armR: [-0.5, 0, 0.3], elbowR: -0.7, legL: [-0.75, 0, -0.2], kneeL: 1.25, legR: [-0.55, 0, 0.18], kneeR: 0.5, cape: 0 })],
  // ...gets a knee under it, a hand on the other knee...
  [0.84, pose({ yaw: 0.95, spine: [0.68, 0, 0], head: [0.15, 0, 0], armL: [-0.75, 0, -0.05], elbowL: -0.35, armR: [-0.5, 0, 0.3], elbowR: -0.3, legL: [-1.45, 0, -0.15], kneeL: 1.7, legR: [0.1, 0, 0.15], kneeR: 1.6, cape: 0.3 })],
  // ...and heaves itself upright.
  [0.94, pose({ yaw: 0.45, spine: [0.22, 0, 0], head: [0.1, 0, 0], armL: [-0.25, 0, -0.3], elbowL: -0.4, armR: [-0.2, 0, 0.3], elbowR: -0.4, legL: [-0.35, 0, -0.1], kneeL: 0.6, legR: [0.1, 0, 0.1], kneeR: 0.45, grip: 0.4 })],
  [1, BOSS_REST],
];
/** Fraction of the fall at which a boss that is out for good stays down. */
export const BOSS_DOWN_AT = 0.5;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (k: number) => k * k * (3 - 2 * k);
const easeOut = (k: number) => 1 - (1 - k) ** 3;
const easeIn = (k: number) => k * k;
const mix = (a: number, b: number, w: number) => a + (b - a) * w;

function blend(a: BossKey, b: BossKey, w: number): BossKey {
  return { ...blendKeys(a, b, w), yaw: mix(a.yaw, b.yaw, w), tilt: mix(a.tilt, b.tilt, w), lift: mix(a.lift, b.lift, w), grip: mix(a.grip, b.grip, w) };
}

/**
 * From one body to another with weight in it: hips, legs and trunk move first, the head follows, and arms and cloth
 * arrive last. `drag` is the share of the time the last part is late by.
 */
function flow(a: BossKey, b: BossKey, u: number, ease: (k: number) => number, drag = 0.3): BossKey {
  const at = (late: number) => ease(clamp((u - drag * late) / (1 - drag)));
  const body = blend(a, b, at(0));
  const head = blend(a, b, at(0.4)), arms = blend(a, b, at(0.6)), hands = blend(a, b, at(0.85)), cloth = blend(a, b, at(1));
  return { ...body, head: head.head, armL: arms.armL, armR: arms.armR, elbowL: hands.elbowL, elbowR: hands.elbowR, wrist: hands.wrist, cape: cloth.cape };
}

const shake = (k: BossKey, amp: number, n: number): BossKey => amp === 0 ? k : {
  ...k,
  spine: [k.spine[0] + amp * 0.5 * Math.sin(n * 2.1), k.spine[1], k.spine[2] + amp * Math.sin(n * 3.3)],
  head: [k.head[0], k.head[1], k.head[2] - amp * Math.sin(n * 3.3)],
  armL: [k.armL[0] + amp * 1.6 * Math.sin(n * 4.7), k.armL[1], k.armL[2]],
  armR: [k.armR[0] + amp * 1.6 * Math.cos(n * 4.1), k.armR[1], k.armR[2]],
};

function chargeKey(b: BossBody, u: number): BossKey {
  if (u < 0.3) return flow(BOSS_REST, b.coil, u / 0.3, smooth, 0.2);
  if (u < 0.7) {
    const k = (u - 0.3) / 0.4;
    // The harder it presses, the more it shakes.
    return shake(flow(b.coil, b.press, k, smooth, 0.15), b.tremor * k, u * 40);
  }
  return flow(b.press, b.release, (u - 0.7) / 0.3, easeOut, 0.3);
}

function holdKey(b: BossBody, u: number): BossKey {
  const s = Math.sin(u * Math.PI * 2);
  const late = Math.sin(u * Math.PI * 2 - 0.9);
  const k = b.release;
  const breathing: BossKey = {
    ...k,
    spine: [k.spine[0] - b.breath * s, k.spine[1], k.spine[2]],
    head: [k.head[0] + b.breath * 0.6 * late, k.head[1], k.head[2]],
    armL: [k.armL[0], k.armL[1], k.armL[2] - b.breath * late],
    armR: [k.armR[0], k.armR[1], k.armR[2] + b.breath * late],
    cape: k.cape + 0.12 * late,
    lift: k.lift + b.bob * s,
  };
  // Whole turns only, so the loop closes.
  return shake(breathing, b.tremor * 0.45, u * Math.PI * 20);
}

const strikeBody = (b: BossBody, at: 'windup' | 'contact' | 'follow') => pose({ ...strikePose(b.strike, at) });

function hitKey(b: BossBody, kind: number, u: number): BossKey {
  const blow = blend(BLOWS[((kind % BOSS_HIT_KINDS) + BOSS_HIT_KINDS) % BOSS_HIT_KINDS], b.flinch, 0.4);
  const peak = blend(b.dazed, blow, b.recoil);
  // The first frame already gives way: the blow is landing, not about to.
  if (u < 0.3) return flow(b.dazed, peak, 0.5 + (u / 0.3) * 0.5, easeOut, 0.35);
  return flow(peak, b.dazed, (u - 0.3) / 0.7, smooth, 0.25);
}

function staggerKey(b: BossBody, u: number): BossKey {
  const a = u * Math.PI * 2;
  const s = Math.sin(a), c = Math.cos(a);
  const k = b.dazed;
  return {
    ...k,
    spine: [k.spine[0] + b.sway * 0.5 * c, k.spine[1], k.spine[2] + b.sway * s],
    // The head rolls a beat behind the trunk.
    head: [k.head[0] + b.sway * Math.sin(a - 1), k.head[1], k.head[2] + b.sway * 1.4 * Math.sin(a - 0.8)],
    armR: [k.armR[0] + b.sway * Math.sin(a - 1.2), k.armR[1], k.armR[2]],
    cape: k.cape + 0.1 * Math.sin(a - 1.2),
  };
}

function fallKey(u: number): BossKey {
  let i = 1;
  while (i < FALL_KEYS.length - 1 && u > FALL_KEYS[i][0]) i++;
  const [t0, a] = FALL_KEYS[i - 1], [t1, b] = FALL_KEYS[i];
  const k = clamp((u - t0) / (t1 - t0));
  // Falls gather speed; everything after the landing is muscle.
  return blend(a, b, t1 <= 0.06 ? easeOut(k) : t1 <= 0.215 ? (t1 > 0.14 ? easeIn(k) : k) : smooth(k));
}

/** The body of a boss at `u` (0..1) of an act. `kind` picks the blow of a hit, or, in a windup, 1 = after a blow of its own. */
export function bossKey(id: Boss3DId, act: BossAct, u: number, kind = 0): BossKey {
  const b = BODIES[id];
  const t = clamp(u);
  switch (act) {
    case 'charge': return chargeKey(b, t);
    case 'hold': return holdKey(b, t);
    case 'windup': return flow(kind ? strikeBody(b, 'follow') : b.release, strikeBody(b, 'windup'), t, smooth, 0.2);
    case 'attack':
      return t < 0.5
        ? blend(strikeBody(b, 'windup'), strikeBody(b, 'contact'), easeIn(t / 0.5))
        : blend(strikeBody(b, 'contact'), strikeBody(b, 'follow'), easeOut((t - 0.5) / 0.5));
    case 'dash': {
      const [push, fly, brake] = DASH_KEYS;
      const k = t < 0.5 ? blendKeys(push, fly, t * 2) : blendKeys(fly, brake, t * 2 - 1);
      return { ...FIGHT, ...k };
    }
    case 'hit': return hitKey(b, kind, t);
    case 'stagger': return staggerKey(b, t);
    case 'recover': return flow(b.dazed, BOSS_REST, t, smooth, 0.2);
    case 'fall': return fallKey(t);
  }
}

const GATHER_MS = 1100;
const HOLD_MS = 1600;
const STAGGER_MS = 900;
export const BOSS_REEL_MS = 380;
export const BOSS_RECOVER_MS = 420;
/** Standing up straight this long after the last blow means it was not reeling any more (it fell, or fought on). */
const RECOVER_WINDOW_MS = 1200;

export interface BossClock {
  pose: 'idle' | 'dash' | 'windup' | 'attack' | 'hit' | 'stunned' | 'laugh' | 'flex' | 'fall' | 'defeated';
  /** Since the pose began, ms. */
  poseMs: number;
  /** Since the last blow landed on the boss, ms (Infinity: none this exchange), and which blow it was. */
  sinceHitMs: number;
  hitIndex: number;
  /** How long the exchange gives the boss's own moves; left out at rest. */
  spans?: BossSpans;
  /** The boss has already struck in this exchange. */
  struck?: boolean;
  fallMs: number;
}

export interface BossSpans { flex: number; dash: number; attack: number }

/** The boss's moves inside an exchange of `ms`, matching computeCombatSnapshot's phases. */
export function bossSpans(ms: number, ultimate: boolean, attacking: boolean): BossSpans {
  if (!attacking) return { flex: GATHER_MS, dash: 180, attack: 260 };
  return ultimate ? { flex: ms * 0.36, dash: 180, attack: ms * 0.07 } : { flex: ms * 0.1, dash: ms * 0.18, attack: ms * 0.09 };
}

export interface BossFrame { act: BossAct; slot: number; kind: number }

const frame = (act: BossAct, u: number, kind = 0): BossFrame => {
  const n = BOSS_ACT_FRAMES[act];
  return { act, slot: Math.min(n - 1, Math.round(clamp(u) * (n - 1))), kind };
};
/** Loops never show their last frame twice: slot n would be slot 0 again. */
const loop = (act: BossAct, ms: number, period: number): BossFrame => {
  const n = BOSS_ACT_FRAMES[act];
  return { act, slot: Math.floor(((Math.max(0, ms) % period) / period) * n) % n, kind: 0 };
};
export const bossSlotAt = (act: BossAct, slot: number): number =>
  act === 'hold' || act === 'stagger' ? slot / BOSS_ACT_FRAMES[act] : slot / (BOSS_ACT_FRAMES[act] - 1);

/** Which baked frame the boss shows now; null while it simply stands there. */
export function bossFrameAt(c: BossClock): BossFrame | null {
  const { pose: p, poseMs: t } = c;
  if (p === 'fall' || p === 'defeated') return frame('fall', p === 'defeated' ? Math.min(BOSS_DOWN_AT, t / c.fallMs) : t / c.fallMs);
  if (p === 'flex') {
    const gather = c.spans?.flex ?? GATHER_MS;
    return t < gather ? frame('charge', t / gather) : loop('hold', t - gather, HOLD_MS);
  }
  if (p === 'windup') return frame('windup', t / 110, c.struck ? 1 : 0);
  if (p === 'attack') return frame('attack', t / (c.spans?.attack ?? 90));
  if (p === 'dash') return frame('dash', t / (c.spans?.dash ?? 180));
  if (p === 'hit' || p === 'stunned') {
    return c.sinceHitMs < BOSS_REEL_MS ? frame('hit', c.sinceHitMs / BOSS_REEL_MS, c.hitIndex % BOSS_HIT_KINDS) : loop('stagger', c.sinceHitMs - BOSS_REEL_MS, STAGGER_MS);
  }
  if (p === 'idle' && t < BOSS_RECOVER_MS && c.sinceHitMs - t < RECOVER_WINDOW_MS) return frame('recover', t / BOSS_RECOVER_MS);
  return null;
}

/** Every frame of one boss, in the order a fight is likely to need them. */
export function bossWarmFrames(): BossFrame[] {
  const out: BossFrame[] = [];
  for (const act of ['hit', 'stagger', 'recover', 'charge', 'hold', 'dash', 'windup', 'attack', 'fall'] as const) {
    const kinds = act === 'hit' ? BOSS_HIT_KINDS : act === 'windup' ? 2 : 1;
    for (let kind = 0; kind < kinds; kind++) for (let slot = 0; slot < BOSS_ACT_FRAMES[act]; slot++) out.push({ act, slot, kind });
  }
  return out;
}

const FLOOR = 0.07;
/** Points of the plain body that can touch the floor: [part, corners]. */
const CONTACT: readonly (readonly ['kneeL' | 'kneeR' | 'elbowL' | 'elbowR' | 'chest' | 'head', readonly V[]])[] = [
  ['kneeL', [[-0.13, -0.34, -0.13], [0.13, -0.34, -0.13], [-0.13, -0.34, 0.19], [0.13, -0.34, 0.19], [0, 0, 0.13]]],
  ['kneeR', [[-0.13, -0.34, -0.13], [0.13, -0.34, -0.13], [-0.13, -0.34, 0.19], [0.13, -0.34, 0.19], [0, 0, 0.13]]],
  ['elbowL', [[0, -0.32, 0]]],
  ['elbowR', [[0, -0.32, 0]]],
  ['chest', [[-0.31, -0.32, -0.19], [0.31, -0.32, -0.19], [-0.31, 0.32, -0.19], [0.31, 0.32, -0.19]]],
  ['head', [[-0.4, 0.36, -0.38], [0.4, 0.36, -0.38], [0, -0.36, -0.38]]],
];

/** Sets the rig's joints, then puts the body's lowest point on the floor, so nothing hovers or sinks. */
export function applyBossKey(rig: Hero3DSkeleton, k: BossKey): void {
  rig.root.rotation.set(0, k.yaw, 0);
  rig.hips.position.set(0, 0.65, 0);
  rig.hips.rotation.set(k.tilt, 0, 0);
  rig.spine.rotation.set(...k.spine);
  rig.head.rotation.set(...k.head);
  rig.armL.rotation.set(...k.armL);
  rig.armR.rotation.set(...k.armR);
  rig.elbowL.rotation.set(k.elbowL, 0, 0);
  rig.elbowR.rotation.set(k.elbowR, 0, 0);
  rig.legL.rotation.set(...k.legL);
  rig.legR.rotation.set(...k.legR);
  rig.kneeL.rotation.set(k.kneeL, 0, 0);
  rig.kneeR.rotation.set(k.kneeR, 0, 0);
  rig.capeSocket.rotation.set(k.cape, 0, 0);
  rig.weaponSocketR.userData.wrist = k.wrist;
  rig.weaponSocketL.userData.wrist = -Math.max(0, k.spine[0] + k.armL[0] + k.elbowL + 0.8);
  rig.weaponSocketR.userData.grip = k.grip;
  rig.weaponSocketL.userData.grip = k.grip;
  rig.hips.position.y += FLOOR + k.lift - lowestPoint(rig);
}

export function lowestPoint(rig: Hero3DSkeleton): number {
  rig.root.updateMatrixWorld(true);
  let low = Infinity;
  for (const [part, points] of CONTACT) {
    const e = rig[part].matrixWorld.elements;
    for (const [x, y, z] of points) low = Math.min(low, e[1] * x + e[5] * y + e[9] * z + e[13]);
  }
  return low;
}
