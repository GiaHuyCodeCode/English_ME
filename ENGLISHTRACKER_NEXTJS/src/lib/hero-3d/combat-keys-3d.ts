import type { HeroMove } from '@/components/exercises/vocabulary-blocks/combat-engine';

type V = [number, number, number];

/** One body position. Arms and legs hang down -y: negative x swings forward, elbows fold with -x, knees with +x. */
export interface CombatKey {
  /** Hips height above the combat stance. */
  y: number;
  spine: V;
  head: V;
  armL: V;
  armR: V;
  elbowL: number;
  elbowR: number;
  legL: V;
  legR: V;
  kneeL: number;
  kneeR: number;
  /** Extra pitch of the right-hand weapon: the blade lags in the windup and whips through on contact. */
  wrist: number;
  cape: number;
}

export const GUARD: CombatKey = {
  y: 0, spine: [0.14, 0.1, 0], head: [-0.1, 0.06, 0],
  armL: [-0.55, 0, -0.3], armR: [-0.45, 0.1, 0.25], elbowL: -1.1, elbowR: -0.85,
  legL: [-0.4, 0, -0.06], legR: [0.3, 0, 0.06], kneeL: 0.5, kneeR: 0.35, wrist: 0, cape: 0.4,
};

const key = (over: Partial<CombatKey>, from: CombatKey = GUARD): CombatKey => ({ ...from, ...over });

/** Windup, contact and follow-through of one swing; it starts from and returns to GUARD. */
export interface Strike { windup: CombatKey; contact: CombatKey; follow: CombatKey }

const strike = (windup: Partial<CombatKey>, contact: Partial<CombatKey>, follow: Partial<CombatKey> = {}): Strike => {
  const c = key(contact);
  return { windup: key(windup), contact: c, follow: key(follow, c) };
};

const STRIKES = {
  // Overhead cut: the elbow cocks behind the head, then shoulder, elbow and blade unroll in turn.
  slash: strike(
    { y: 0.03, spine: [-0.22, -0.4, 0], armR: [-2.7, 0, 0.35], elbowR: -1.7, wrist: -0.9, armL: [-1.2, 0, -0.35], kneeL: 0.25, cape: 0.2 },
    { y: -0.07, spine: [0.34, 0.35, 0], armR: [-1.35, 0.1, 0.1], elbowR: -0.1, wrist: 0.1, armL: [0.35, 0, -0.45], legL: [-0.7, 0, -0.06], kneeL: 0.85, legR: [0.6, 0, 0.06], cape: 0.8 },
    { y: -0.1, spine: [0.45, 0.55, 0], armR: [-0.35, 0.2, -0.15], elbowR: -0.35, wrist: -0.45 },
  ),
  // Rising cut: crouch with the blade low behind, then drive up off the legs.
  rise: strike(
    { y: -0.14, spine: [0.42, -0.35, 0], armR: [0.6, 0, 0.3], elbowR: -0.5, wrist: 0.8, legL: [-0.8, 0, -0.06], kneeL: 1.3, legR: [0.2, 0, 0.06], kneeR: 1.1 },
    { y: 0.3, spine: [-0.15, 0.3, 0], armR: [-2.4, 0.1, 0.22], elbowR: -0.15, wrist: -0.4, legL: [-0.7, 0, -0.06], kneeL: 1.2, legR: [0.25, 0, 0.06], kneeR: 0.2, cape: 0.9 },
    { y: 0.36, spine: [-0.28, 0.45, 0], armR: [-2.95, 0.1, 0.1], wrist: -0.8 },
  ),
  // Wide horizontal cleave, led by the hips.
  flat: strike(
    { spine: [0.1, -0.7, 0], head: [-0.1, 0.45, 0], armR: [-1.4, -0.9, 0.7], elbowR: -1.3, wrist: -0.5, armL: [-1.1, 0.4, -0.3] },
    { y: -0.06, spine: [0.2, 0.45, 0], armR: [-1.5, 0.45, 0.3], elbowR: -0.05, wrist: 0.35, armL: [0.2, 0, -0.6], legL: [-0.65, 0, -0.12], kneeL: 0.8 },
    { spine: [0.2, 0.75, 0], armR: [-1.3, 1.0, 0.1], elbowR: -0.5, wrist: 0.8 },
  ),
  thrust: strike(
    { y: -0.04, spine: [-0.08, -0.45, 0], armR: [0.15, 0, 0.25], elbowR: -1.9, wrist: 0.5, armL: [-1.4, 0.2, -0.2], elbowL: -0.3, kneeR: 0.8 },
    { y: -0.14, spine: [0.38, 0.3, 0], armR: [-1.6, 0.05, 0.05], elbowR: 0, wrist: 0, armL: [0.7, 0, -0.35], legL: [-1.05, 0, -0.06], kneeL: 1.1, legR: [0.9, 0, 0.06], kneeR: 0.15, cape: 0.9 },
  ),
  punch: strike(
    { y: -0.04, spine: [-0.05, -0.55, 0], armR: [0.35, 0, 0.3], elbowR: -2.1, armL: [-1.45, 0.2, -0.15], elbowL: -0.4, kneeL: 0.6, kneeR: 0.7 },
    { y: -0.08, spine: [0.3, 0.5, 0], armR: [-1.65, 0, 0], elbowR: 0, armL: [-0.1, 0, -0.4], elbowL: -1.9, legL: [-0.8, 0, -0.06], kneeL: 0.9, legR: [0.7, 0, 0.06], kneeR: 0.15, cape: 0.85 },
    { spine: [0.36, 0.65, 0] },
  ),
  // Knee comes up first, then the shin snaps out. The near (left) leg kicks, or the body hides it.
  kick: strike(
    { y: 0.04, spine: [0.1, -0.3, -0.05], legL: [-1.0, -0.1, -0.1], kneeL: 2.0, legR: [0.05, 0, 0.06], kneeR: 0.25, armR: [-0.9, 0, 0.4], armL: [-0.3, 0, -0.6] },
    { y: 0.1, spine: [-0.42, 0.25, 0.15], legL: [-2.0, -0.2, -0.35], kneeL: 0.05, legR: [0.15, 0, 0.1], kneeR: 0.15, armR: [-0.8, 0, 0.6], armL: [0.6, 0, -0.8], elbowL: -0.3, cape: 0.8 },
    { spine: [-0.34, 0.45, 0.12], legL: [-1.45, -0.6, -0.45], kneeL: 0.5 },
  ),
  // Leap with knees tucked, then land heavy.
  slam: strike(
    { y: 0.32, spine: [-0.3, 0, 0], armR: [-2.9, 0, 0.3], elbowR: -0.9, armL: [-2.5, 0, -0.3], wrist: -0.7, legL: [-1.0, 0, -0.1], kneeL: 1.8, legR: [-0.3, 0, 0.1], kneeR: 1.7, cape: 1.1 },
    { y: -0.17, spine: [0.55, 0.12, 0], armR: [-0.9, 0, 0.2], elbowR: -0.15, armL: [-0.8, 0, -0.25], elbowL: -0.4, wrist: 0.9, legL: [-1.15, 0, -0.18], kneeL: 1.65, legR: [0.35, 0, 0.18], kneeR: 1.4, cape: 1.2 },
    { y: -0.19, spine: [0.62, 0.12, 0] },
  ),
  flurry: strike(
    { spine: [0.12, -0.3, 0], armR: [0.1, 0, 0.25], elbowR: -2.0, armL: [-1.1, 0, -0.2], elbowL: -1.5 },
    { y: -0.05, spine: [0.28, 0.35, 0], armR: [-1.6, 0.1, 0.05], elbowR: -0.05, armL: [-0.2, 0, -0.3], elbowL: -2.0, legL: [-0.65, 0, -0.06], kneeL: 0.75 },
  ),
  // Both palms draw back to the hip, then push out together.
  cast: strike(
    { y: -0.08, spine: [0.05, -0.55, 0], armR: [0.1, -0.3, 0.1], elbowR: -1.6, armL: [-0.6, 0.6, 0.3], elbowL: -1.6, kneeL: 0.8, kneeR: 0.8 },
    { y: -0.1, spine: [0.2, 0.15, 0], armR: [-1.55, -0.22, -0.15], elbowR: -0.05, armL: [-1.55, 0.22, 0.15], elbowL: -0.05, legL: [-0.75, 0, -0.1], kneeL: 0.9, legR: [0.6, 0, 0.1], cape: 0.9 },
    // Braced against its own beam: the body rocks back over the rear leg, the palms stay out.
    { y: -0.15, spine: [0.02, 0.15, 0], head: [0.04, 0.06, 0], armR: [-1.42, -0.22, -0.15], elbowR: -0.25, armL: [-1.42, 0.22, 0.15], elbowL: -0.25, legR: [0.75, 0, 0.1], cape: 1.15 },
  ),
  seal: strike(
    { y: -0.08, armR: [-0.6, -0.3, -0.1], armL: [-0.6, 0.3, 0.1], elbowR: -1.8, elbowL: -1.8, kneeL: 0.8, kneeR: 0.8 },
    { y: -0.12, spine: [0.26, 0, 0], armR: [-1.0, -0.55, -0.2], armL: [-1.0, 0.55, 0.2], elbowR: -1.35, elbowL: -1.35, legL: [-0.55, 0, -0.25], legR: [0.1, 0, 0.25], kneeL: 1.1, kneeR: 1.0, cape: 0.8 },
  ),
  chain: strike(
    { spine: [0.2, 0.45, 0], armR: [-1.7, 0.4, 0.4], elbowR: -0.2, wrist: 0.6 },
    { y: -0.06, spine: [-0.3, -0.4, 0], armR: [0.55, 0.35, 0.5], elbowR: -1.5, wrist: -0.6, armL: [-1.3, 0, -0.3], legR: [0.55, 0, 0.1], kneeR: 0.8 },
  ),
  // Low iaido: coiled with the blade sheathed, then cut through in one line.
  iai: strike(
    { y: -0.18, spine: [0.45, -0.6, 0], head: [-0.3, 0.5, 0], armR: [-0.5, -0.7, -0.35], elbowR: -1.4, wrist: 0.9, armL: [-0.3, 0, 0.2], legL: [-1.0, 0, -0.08], kneeL: 1.3, legR: [0.7, 0, 0.08], kneeR: 0.9 },
    { y: -0.15, spine: [0.4, 0.45, 0], armR: [-1.6, 0.6, 0.45], elbowR: 0, wrist: 0.1, armL: [0.8, 0, -0.35], elbowL: -0.3, legL: [-1.1, 0, -0.06], kneeL: 1.1, legR: [1.0, 0, 0.06], kneeR: 0.2, cape: 1.2 },
    { spine: [0.3, 0.7, 0], armR: [-1.7, 1.2, 0.6] },
  ),
  spin: strike(
    { y: -0.1, spine: [0.3, -0.5, 0], armR: [-1.2, -0.4, 0.9], elbowR: -1.2, armL: [-1.2, 0.4, -0.9], kneeL: 1.0, kneeR: 0.9 },
    { y: 0.16, spine: [0.12, 0.2, 0], armR: [-1.45, 0, 1.1], elbowR: -0.05, armL: [-1.1, 0, -1.0], elbowL: -0.6, wrist: 0.3, legL: [-0.6, 0, -0.1], kneeL: 1.1, legR: [0.3, 0, 0.1], cape: 1.2 },
  ),
} satisfies Record<string, Strike>;

export type StrikeFamily = keyof typeof STRIKES;

const FAMILY: Record<HeroMove, StrikeFamily> = {
  slashDown: 'slash', finisher: 'slash',
  slashUp: 'rise', launcher: 'rise', uppercut: 'rise', flameTiger: 'rise', dragonCoil: 'rise',
  slashFlat: 'flat',
  thrust: 'thrust', chidoriLance: 'thrust',
  rocketPunch: 'punch', seriousPunch: 'punch', giantPalm: 'punch',
  roundKick: 'kick',
  diveSlam: 'slam', quakeStomp: 'slam', heelDrop: 'slam', earthSpikes: 'slam', glacierWall: 'slam',
  rushJab: 'flurry', meteorFist: 'flurry', aerialRave: 'flurry', plumBlossom: 'flurry', cardStorm: 'flurry',
  kiBeam: 'cast', spiralOrb: 'cast', hollowOrb: 'cast', tiaraDisc: 'cast',
  cloneRush: 'seal', shadowRise: 'seal',
  chainLash: 'chain',
  phantomDash: 'iai', godspeedBlink: 'iai', chronoSlash: 'iai', flowingDance: 'iai',
  spinSlash: 'spin', drillSpin: 'spin', tripleTornado: 'spin', grappleSpin: 'spin',
};

export const familyOf = (move: HeroMove): StrikeFamily => FAMILY[move] ?? 'slash';

/** The rush in: push off, stretched flight, brake. */
export const DASH_KEYS: readonly [CombatKey, CombatKey, CombatKey] = [
  key({ y: -0.14, spine: [0.45, 0, 0], armL: [-0.9, 0, -0.25], armR: [0.5, 0, 0.3], legL: [-0.95, 0, -0.06], kneeL: 1.4, legR: [0.8, 0, 0.06], kneeR: 0.3, cape: 0.6 }),
  key({ y: 0.08, spine: [0.62, 0, 0], head: [-0.45, 0, 0], armL: [0.9, 0, -0.35], elbowL: -0.3, armR: [1.05, 0, 0.35], elbowR: -0.35, legL: [-0.55, 0, -0.06], kneeL: 1.5, legR: [0.95, 0, 0.06], kneeR: 0.5, cape: 1.25 }),
  key({ y: -0.1, spine: [-0.12, -0.2, 0], armL: [-1.3, 0, -0.4], armR: [-0.2, 0, 0.5], legL: [-0.85, 0, -0.06], kneeL: 0.35, legR: [0.25, 0, 0.06], kneeR: 1.3, cape: 0.9 }),
];

/** The leap back from the boss: kick off the front foot, fly with the chest open and the feet leading, sink into the landing. */
export const BACKDASH_KEYS: readonly [CombatKey, CombatKey, CombatKey] = [
  key({ y: -0.13, spine: [0.3, 0.1, 0], armL: [-1.3, 0, -0.3], armR: [-1.1, 0, 0.3], legL: [-1.0, 0, -0.06], kneeL: 1.3, legR: [0.1, 0, 0.06], kneeR: 1.0, cape: 0.2 }),
  key({ y: 0.06, spine: [-0.34, 0.1, 0], head: [0.2, 0, 0], armL: [-1.5, 0, -0.45], elbowL: -0.35, armR: [-1.25, 0, 0.5], elbowR: -0.4, legL: [-1.15, 0, -0.08], kneeL: 0.5, legR: [-0.15, 0, 0.08], kneeR: 1.1, cape: -0.15 }),
  key({ y: -0.2, spine: [0.32, 0.1, 0], armL: [-0.8, 0, -0.5], armR: [-0.35, 0, 0.45], legL: [-0.95, 0, -0.1], kneeL: 1.25, legR: [0.35, 0, 0.1], kneeR: 1.25, cape: 0.7 }),
];

/** Feet down after the flip: knees and trunk take the weight. */
export const LANDING: CombatKey = key({
  y: -0.24, spine: [0.45, 0, 0], head: [-0.25, 0, 0], armL: [-0.5, 0, -0.65], armR: [-0.3, 0, 0.6], elbowL: -0.5, elbowR: -0.5,
  legL: [-1.05, 0, -0.14], kneeL: 1.6, legR: [-0.1, 0, 0.14], kneeR: 1.35, cape: 1.0,
});

/** Off the floor nothing carries the legs: one knee drawn up, the other shin trailing. */
const AIR_LEGS = { legL: [-0.95, 0, -0.1] as V, kneeL: 1.45, legR: [0.2, 0, 0.1] as V, kneeR: 1.05 };

/** The same body in the air. `w` is how far it has left the floor. */
export function airborne(k: CombatKey, w = 1): CombatKey {
  const m = 0.85 * w;
  return { ...k, legL: mixV(k.legL, AIR_LEGS.legL, m), legR: mixV(k.legR, AIR_LEGS.legR, m), kneeL: mix(k.kneeL, AIR_LEGS.kneeL, m), kneeR: mix(k.kneeR, AIR_LEGS.kneeR, m), cape: mix(k.cape, 1.1, 0.4 * w) };
}

/** The back flip home: tight tuck at the top of the turn. */
export const TUCK: CombatKey = key({
  spine: [0.45, 0, 0], head: [0.2, 0, 0], armL: [-1.2, 0, -0.25], armR: [-1.2, 0, 0.25], elbowL: -1.5, elbowR: -1.5,
  legL: [-1.6, 0, -0.08], legR: [-1.45, 0, 0.08], kneeL: 2.1, kneeR: 2.0, cape: 1.1,
});

const mix = (a: number, b: number, w: number) => a + (b - a) * w;
const mixV = (a: V, b: V, w: number): V => [mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w)];

export function blendKeys(a: CombatKey, b: CombatKey, w: number): CombatKey {
  return {
    y: mix(a.y, b.y, w), spine: mixV(a.spine, b.spine, w), head: mixV(a.head, b.head, w),
    armL: mixV(a.armL, b.armL, w), armR: mixV(a.armR, b.armR, w), elbowL: mix(a.elbowL, b.elbowL, w), elbowR: mix(a.elbowR, b.elbowR, w),
    legL: mixV(a.legL, b.legL, w), legR: mixV(a.legR, b.legR, w), kneeL: mix(a.kneeL, b.kneeL, w), kneeR: mix(a.kneeR, b.kneeR, w),
    wrist: mix(a.wrist, b.wrist, w), cape: mix(a.cape, b.cape, w),
  };
}

const smooth = (k: number) => k * k * (3 - 2 * k);

/** 0 guard → 0.28 windup → 0.5 contact (accelerating into it) → 0.66 follow-through → 1 guard. */
export function strikeKey(family: StrikeFamily, t: number): CombatKey {
  const s = STRIKES[family];
  const u = Math.max(0, Math.min(1, t));
  if (u < 0.28) return blendKeys(GUARD, s.windup, Math.sin((u / 0.28) * Math.PI * 0.5));
  if (u < 0.5) return blendKeys(s.windup, s.contact, ((u - 0.28) / 0.22) ** 2);
  if (u < 0.66) return blendKeys(s.contact, s.follow, Math.sin(((u - 0.5) / 0.16) * Math.PI * 0.5));
  return blendKeys(s.follow, GUARD, smooth((u - 0.66) / 0.34));
}

/** One key of a family's swing, for bodies that time the swing themselves (the bosses). */
export const strikePose = (family: StrikeFamily, at: keyof Strike): CombatKey => STRIKES[family][at];

/** The same swing with the other hand. */
export function mirrorKey(k: CombatKey): CombatKey {
  const flip = (v: V): V => [v[0], -v[1], -v[2]];
  return { ...k, spine: flip(k.spine), head: flip(k.head), armL: flip(k.armR), armR: flip(k.armL), elbowL: k.elbowR, elbowR: k.elbowL };
}
