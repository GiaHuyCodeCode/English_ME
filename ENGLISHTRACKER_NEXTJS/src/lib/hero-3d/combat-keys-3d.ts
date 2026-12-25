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
  /** Turn of the hips with the legs under them; the trunk's own twist comes on top. Negative opens the body to the viewer. */
  twist: number;
}

// The weapon arm is the far one. Its shoulder goes back with a positive twist and drives forward with a negative one, which
// also opens the chest and the face to the viewer: coil away, strike open.

export const GUARD: CombatKey = {
  y: 0, spine: [0.16, 0.02, 0], head: [-0.1, 0.04, 0],
  armL: [-0.7, 0, -0.3], armR: [-0.5, 0.1, 0.3], elbowL: -1.15, elbowR: -0.85,
  legL: [-0.62, 0, -0.14], legR: [0.5, 0, 0.16], kneeL: 0.8, kneeR: 0.5, wrist: 0, cape: 0.4, twist: 0,
};

const key = (over: Partial<CombatKey>, from: CombatKey = GUARD): CombatKey => ({ ...from, ...over });

/** Windup, contact and follow-through of one swing; it starts from and returns to GUARD. */
export interface Strike { windup: CombatKey; contact: CombatKey; follow: CombatKey }

const strike = (windup: Partial<CombatKey>, contact: Partial<CombatKey>, follow: Partial<CombatKey> = {}): Strike => {
  const c = key(contact);
  return { windup: key(windup), contact: c, follow: key(follow, c) };
};

const STRIKES = {
  // Overhead cut: up on the toes with the blade behind the head, then a long step down and across the body.
  slash: strike(
    { y: 0.05, twist: 0.25, spine: [-0.3, 0.35, 0.1], armR: [-2.75, 0, 0.3], elbowR: -1.5, wrist: -0.7, armL: [-1.45, 0, 0.1], elbowL: -0.35, legL: [-1.05, 0, -0.1], kneeL: 1.35, legR: [0.35, 0, 0.12], kneeR: 0.35, cape: 0.15 },
    { twist: 0.25, spine: [0.34, -0.9, 0], armR: [-1.55, 0, 0.75], elbowR: -0.08, wrist: 0.1, armL: [0.75, 0, -0.75], elbowL: -0.6, legL: [-1.3, 0, -0.16], kneeL: 1.1, legR: [1.05, 0, 0.16], kneeR: 0.1, cape: 0.85 },
    { twist: 0.2, spine: [0.5, -1.2, -0.08], armR: [-0.75, 0, -0.45], elbowR: -0.3, wrist: -0.1, armL: [0.9, 0, -0.95], elbowL: -0.45, legL: [-1.4, 0, -0.16], kneeL: 1.45, cape: 1.1 },
  ),
  // Rising cut: sunk over the back leg with the blade trailing on the floor, then the whole body unrolls upwards.
  rise: strike(
    { twist: 0.35, spine: [0.55, 0.4, 0.12], armR: [0.5, 0, 0.45], elbowR: -0.35, wrist: 0.5, armL: [-1.1, 0, -0.1], elbowL: -0.9, legL: [-1.15, 0, -0.24], kneeL: 1.75, legR: [-0.1, 0, 0.3], kneeR: 1.6, cape: 0.2 },
    { y: 0.18, twist: -0.3, spine: [-0.2, -0.4, -0.08], armR: [-2.15, 0, 0.45], elbowR: -0.08, wrist: -0.25, armL: [0.7, 0, -0.7], elbowL: -0.8, legL: [-1.25, 0, -0.12], kneeL: 1.7, legR: [0.35, 0, 0.1], kneeR: 0.1, cape: 0.9 },
    { y: 0.3, twist: -0.4, spine: [-0.34, -0.55, -0.12], armR: [-2.8, 0, 0.35], wrist: -0.5, armL: [0.8, 0, -1.0], legL: [-0.95, 0, -0.12], kneeL: 1.6, legR: [0.45, 0, 0.12], kneeR: 0.5, cape: 1.2 },
  ),
  // Wide horizontal cleave, led by the hips: wound up over the far shoulder, swept right through to the near side.
  flat: strike(
    { twist: 0.45, spine: [0.12, 0.55, 0.12], armR: [-1.45, 0, 1.25], elbowR: -0.75, wrist: -0.35, armL: [-1.35, 0, 0.55], elbowL: -0.7, legL: [-0.7, 0, -0.24], kneeL: 0.9, legR: [0.35, 0, 0.35], kneeR: 1.1, cape: 0.2 },
    { twist: 0.15, spine: [0.22, -0.85, -0.06], armR: [-1.75, 0, 0.95], elbowR: -0.03, wrist: 0.15, armL: [-0.2, 0, -1.25], elbowL: -0.5, legL: [-1.15, 0, -0.34], kneeL: 1.2, legR: [0.95, 0, 0.3], kneeR: 0.15, cape: 1.0 },
    { twist: 0, spine: [0.28, -1.35, -0.14], armR: [-1.4, 0, -0.55], elbowR: -0.2, wrist: 0.2, armL: [0.1, 0, -1.4], elbowL: -0.3, legL: [-1.2, 0, -0.34], kneeL: 1.45, cape: 1.25 },
  ),
  // Fencer's lunge: drawn back over a bent rear leg, then one straight line from the back heel to the point.
  thrust: strike(
    { twist: 0.4, spine: [-0.12, 0.3, 0], armR: [0.35, 0, 0.3], elbowR: -1.85, wrist: 0.1, armL: [-1.5, 0, 0.15], elbowL: -0.1, legL: [-0.55, 0, -0.1], kneeL: 0.35, legR: [0.05, 0, 0.16], kneeR: 1.35, cape: 0.15 },
    { twist: 0.25, spine: [0.42, -0.85, 0], armR: [-2.25, 0, 0.95], elbowR: 0, wrist: 0, armL: [0.95, 0, -0.7], elbowL: -0.1, legL: [-1.35, 0, -0.1], kneeL: 1.2, legR: [1.15, 0, 0.1], kneeR: 0.05, cape: 1.1 },
    { spine: [0.5, -0.95, 0], armR: [-2.3, 0, 1.0], legL: [-1.4, 0, -0.1], kneeL: 1.4, cape: 1.3 },
  ),
  // The whole back behind one fist, the other hand ripped to the hip.
  punch: strike(
    { twist: 0.45, spine: [0.02, 0.5, 0.08], armR: [0.65, 0, 0.4], elbowR: -2.0, armL: [-1.5, 0, 0.1], elbowL: -0.15, legL: [-0.8, 0, -0.2], kneeL: 0.95, legR: [0.05, 0, 0.26], kneeR: 1.3, cape: 0.15 },
    { twist: 0.25, spine: [0.36, -0.95, -0.04], armR: [-2.35, 0, 1.0], elbowR: 0, armL: [0.55, 0, -0.45], elbowL: -1.95, legL: [-1.3, 0, -0.2], kneeL: 1.15, legR: [1.1, 0, 0.2], kneeR: 0.05, cape: 1.0 },
    { twist: 0.2, spine: [0.44, -1.1, -0.08], armR: [-2.45, 0, 1.1], legL: [-1.4, 0, -0.2], kneeL: 1.4, cape: 1.2 },
  ),
  // Side kick, seen from the front: knee drawn up across the body, then the far leg shot out sideways at the enemy with the
  // trunk laid back the other way for balance.
  kick: strike(
    { twist: -0.25, spine: [0.3, -0.1, -0.1], legR: [-1.55, 0, 0.1], kneeR: 2.1, legL: [-0.1, 0, -0.1], kneeL: 0.55, armR: [-1.0, 0, 0.2], elbowR: -1.6, armL: [-0.9, 0, -0.4], elbowL: -1.5, cape: 0.3 },
    { y: 0.03, twist: -0.75, spine: [-0.05, 0.05, 0.6], legR: [-0.2, 0, 2.0], kneeR: 0, legL: [0, 0, 0.12], kneeL: 0.1, armR: [-0.5, 0, 0.95], elbowR: -1.1, armL: [-0.3, 0, -1.3], elbowL: -0.35, cape: 0.8 },
    { twist: -0.85, spine: [0.02, -0.05, 0.68], legR: [-0.3, 0, 1.8], kneeR: 0.35, armL: [-0.2, 0, -1.5], kneeL: 0.4, cape: 1.0 },
  ),
  // Leap with both arms overhead and the heels tucked, then everything comes down at once.
  slam: strike(
    { y: 0.3, twist: -0.1, spine: [-0.42, 0.05, 0], armR: [-2.95, 0, 0.2], elbowR: -0.7, armL: [-2.85, 0, -0.2], elbowL: -0.7, wrist: -0.6, legL: [-0.75, 0, -0.2], kneeL: 1.9, legR: [0.1, 0, 0.2], kneeR: 1.95, cape: 1.2 },
    { twist: -0.25, spine: [0.62, -0.15, 0], armR: [-1.15, 0, 0.35], elbowR: -0.05, armL: [-1.1, 0, 0.1], elbowL: -0.1, wrist: 0.5, legL: [-1.4, 0, -0.42], kneeL: 1.9, legR: [0.15, 0, 0.5], kneeR: 1.6, cape: 1.35 },
    { spine: [0.72, -0.2, 0], armR: [-0.95, 0, 0.4], legL: [-1.45, 0, -0.42], kneeL: 2.05, cape: 0.9 },
  ),
  // One foot high, then driven into the ground: arms thrown up and out against it.
  stomp: strike(
    { y: 0.12, twist: -0.3, spine: [-0.3, 0, 0.14], legR: [-1.75, 0, 0.25], kneeR: 1.75, legL: [0.05, 0, -0.12], kneeL: 0.2, armR: [-1.9, 0, 0.9], elbowR: -0.9, armL: [-1.8, 0, -0.9], elbowL: -0.9, wrist: -0.4, cape: 0.2 },
    { twist: -0.5, spine: [0.5, 0, -0.08], legR: [-1.05, 0, 0.5], kneeR: 1.05, legL: [-0.1, 0, -0.55], kneeL: 1.15, armR: [-0.35, 0, 0.95], elbowR: -0.15, armL: [-0.35, 0, -0.95], elbowL: -0.15, wrist: 0.2, cape: 1.3 },
    { spine: [0.62, 0, -0.1], legR: [-1.2, 0, 0.55], kneeR: 1.45, armR: [-0.6, 0, 1.15], armL: [-0.6, 0, -1.15], cape: 0.8 },
  ),
  // Axe kick: the heel goes up past the shoulder and falls.
  axe: strike(
    { y: 0.3, twist: -0.65, spine: [-0.05, 0, 0.5], legR: [-0.25, 0, 2.6], kneeR: 0.1, legL: [0, 0, 0.05], kneeL: 1.3, armR: [-0.6, 0, 1.0], elbowR: -1.0, armL: [-0.3, 0, -1.5], elbowL: -0.3, cape: 1.2 },
    { twist: -0.55, spine: [0.22, 0, 0.12], legR: [-0.4, 0, 1.15], kneeR: 0.05, legL: [-0.1, 0, -0.35], kneeL: 1.6, armR: [-0.1, 0, 1.5], elbowR: -0.5, armL: [-0.3, 0, -1.25], elbowL: -0.4, cape: 1.2 },
    { twist: -0.45, spine: [0.48, 0, 0], legR: [-0.8, 0, 0.75], kneeR: 0.7, legL: [-0.3, 0, -0.5], kneeL: 1.6, cape: 0.8 },
  ),
  flurry: strike(
    { twist: 0.25, spine: [0.16, 0.35, 0.05], armR: [0.35, 0, 0.3], elbowR: -2.0, armL: [-1.45, 0, 0.1], elbowL: -0.5, legL: [-0.75, 0, -0.18], kneeL: 1.0, legR: [0.35, 0, 0.2], kneeR: 0.9, cape: 0.4 },
    { twist: 0.15, spine: [0.3, -0.75, -0.05], armR: [-2.2, 0, 0.95], elbowR: -0.03, armL: [0.1, 0, -0.35], elbowL: -2.0, legL: [-1.05, 0, -0.18], kneeL: 1.05, legR: [0.85, 0, 0.18], kneeR: 0.2, cape: 0.8 },
  ),
  // The same with the near hand: the other shoulder comes through, so the trunk turns the other way.
  flurryLeft: strike(
    { twist: 0, spine: [0.16, -0.45, 0], armL: [0.45, 0, -0.35], elbowL: -2.0, armR: [-1.9, 0, 0.7], elbowR: -0.5, legL: [-0.7, 0, -0.18], kneeL: 1.0, legR: [0.4, 0, 0.2], kneeR: 0.9, cape: 0.4 },
    { twist: 0.1, spine: [0.3, 0.5, 0], armL: [-1.75, 0, 0.1], elbowL: -0.03, armR: [0.1, 0, 0.35], elbowR: -2.0, legL: [-1.15, 0, -0.18], kneeL: 1.1, legR: [0.9, 0, 0.18], kneeR: 0.2, cape: 0.8 },
  ),
  // Both palms draw back to the hip, then push out together.
  cast: strike(
    { twist: 0.4, spine: [0.12, 0.45, 0.06], armR: [0.35, 0, 0.1], elbowR: -1.45, armL: [-0.55, 0, 0.75], elbowL: -1.35, legL: [-0.75, 0, -0.28], kneeL: 1.15, legR: [0.1, 0, 0.32], kneeR: 1.4, cape: 0.2 },
    { twist: 0.2, spine: [0.28, -0.55, 0], armR: [-1.75, 0, 0.45], elbowR: -0.03, armL: [-1.75, 0, 0.55], elbowL: -0.03, legL: [-1.25, 0, -0.3], kneeL: 1.15, legR: [0.9, 0, 0.3], kneeR: 0.15, cape: 1.0 },
    // Braced against its own beam: the body rocks back over the rear leg, the palms stay out.
    { spine: [0.02, -0.55, 0], head: [0.04, 0.04, 0], armR: [-1.55, 0, 0.45], elbowR: -0.22, armL: [-1.55, 0, 0.55], elbowL: -0.22, legL: [-0.95, 0, -0.32], kneeL: 0.75, legR: [0.55, 0, 0.34], kneeR: 1.0, cape: 1.25 },
  ),
  // Hands locked in a sign at the chest, then the stance drops wide and the power goes out through the arms.
  seal: strike(
    { y: 0.03, twist: -0.4, spine: [-0.12, 0, 0], armR: [-1.0, 0, -0.55], elbowR: -1.75, armL: [-1.0, 0, 0.55], elbowL: -1.75, legL: [-0.2, 0, -0.05], kneeL: 0.3, legR: [0.05, 0, 0.05], kneeR: 0.2, cape: 0.2 },
    { twist: -0.5, spine: [0.34, 0, 0], armR: [-1.15, 0, -0.5], elbowR: -1.25, armL: [-1.15, 0, 0.5], elbowL: -1.25, legL: [-0.85, 0, -0.6], kneeL: 1.45, legR: [-0.55, 0, 0.6], kneeR: 1.35, cape: 1.1 },
    { spine: [0.2, 0, 0], armR: [-1.0, 0, 0.75], elbowR: -0.5, armL: [-1.0, 0, -0.75], elbowL: -0.5, cape: 1.3 },
  ),
  // Lash cast out, then hauled in with the whole back.
  chain: strike(
    { twist: 0.2, spine: [0.35, -0.8, 0], armR: [-1.9, 0, 0.9], elbowR: -0.1, wrist: 0.3, armL: [0.5, 0, -0.6], legL: [-1.1, 0, -0.16], kneeL: 1.05, legR: [0.8, 0, 0.16], kneeR: 0.2, cape: 0.9 },
    { twist: 0.2, spine: [-0.42, 0.3, 0.1], armR: [-0.35, 0, 0.75], elbowR: -1.75, wrist: -0.4, armL: [-1.45, 0, 0.25], elbowL: -0.5, legL: [-1.05, 0, -0.2], kneeL: 0.35, legR: [0.15, 0, 0.3], kneeR: 1.6, cape: 0.1 },
    { spine: [-0.5, 0.42, 0.14], armR: [0.1, 0, 0.8], kneeR: 1.75 },
  ),
  // Low iaido: coiled round the sheathed blade, then gone through in one line, the cut trailing wide behind.
  iai: strike(
    { twist: -0.35, spine: [0.62, -0.5, 0], armR: [-0.7, 0, -0.75], elbowR: -0.85, wrist: 0.35, armL: [-0.35, 0, 0.2], elbowL: -1.2, legL: [-1.3, 0, -0.2], kneeL: 1.75, legR: [0.55, 0, 0.25], kneeR: 1.35, cape: 0.3 },
    { twist: 0.05, spine: [0.5, -0.1, 0], armR: [-1.5, 0, 0.9], elbowR: 0, wrist: 0.05, armL: [0.85, 0, -0.6], elbowL: -0.25, legL: [-1.45, 0, -0.14], kneeL: 1.35, legR: [1.25, 0, 0.14], kneeR: 0.1, cape: 1.35 },
    { twist: 0.25, spine: [0.42, 0.2, 0], armR: [-1.3, 0, 1.45], armL: [0.5, 0, -0.95], cape: 1.15 },
  ),
  // Arms and blade flung out by the turn itself, up on one leg.
  spin: strike(
    { twist: 0.2, spine: [0.32, 0.4, 0], armR: [-1.3, 0, 0.9], elbowR: -1.0, armL: [-1.3, 0, 0.4], elbowL: -1.2, legL: [-0.95, 0, -0.22], kneeL: 1.5, legR: [0.2, 0, 0.25], kneeR: 1.35, cape: 0.3 },
    { y: 0.12, spine: [0.1, -0.15, -0.14], armR: [-1.45, 0, 1.2], elbowR: -0.03, armL: [-1.2, 0, -1.2], elbowL: -0.2, wrist: 0.1, legL: [-1.15, 0, -0.2], kneeL: 1.75, legR: [0.1, 0, 0.12], kneeR: 0.1, cape: 1.3 },
    { y: 0.05, spine: [0.22, -0.4, -0.1], armR: [-1.4, 0, 0.9], armL: [-0.9, 0, -1.35], legL: [-0.9, 0, -0.3], kneeL: 1.2, legR: [0.55, 0, 0.3], kneeR: 0.6, cape: 1.35 },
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
  diveSlam: 'slam', glacierWall: 'slam',
  quakeStomp: 'stomp', earthSpikes: 'stomp',
  heelDrop: 'axe',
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
  key({ twist: 0.15, spine: [0.5, 0.1, 0], head: [-0.2, 0, 0], armL: [-1.25, 0, -0.2], elbowL: -1.3, armR: [0.8, 0, 0.35], elbowR: -0.7, legL: [-1.3, 0, -0.1], kneeL: 1.6, legR: [0.95, 0, 0.1], kneeR: 0.15, cape: 0.6 }),
  key({ y: 0.08, twist: -0.1, spine: [0.62, -0.1, 0], head: [-0.45, 0, 0], armL: [0.95, 0, -0.5], elbowL: -0.25, armR: [1.05, 0, 0.55], elbowR: -0.2, legL: [-1.25, 0, -0.1], kneeL: 1.75, legR: [1.2, 0, 0.1], kneeR: 0.45, cape: 1.35 }),
  key({ twist: -0.25, spine: [-0.18, 0.1, 0.06], armL: [-1.4, 0, -0.75], elbowL: -0.5, armR: [-0.3, 0, 0.8], elbowR: -0.7, legL: [-1.2, 0, -0.16], kneeL: 0.45, legR: [0.1, 0, 0.2], kneeR: 1.65, cape: 0.95 }),
];

/** The leap back from the boss: kick off the front foot, fly with the chest open and the feet leading, sink into the landing. */
export const BACKDASH_KEYS: readonly [CombatKey, CombatKey, CombatKey] = [
  key({ spine: [0.34, 0.1, 0], armL: [-1.4, 0, -0.3], armR: [-1.2, 0, 0.35], legL: [-1.25, 0, -0.12], kneeL: 1.65, legR: [0, 0, 0.16], kneeR: 1.35, cape: 0.2 }),
  key({ y: 0.08, twist: -0.25, spine: [-0.36, -0.1, 0], head: [0.2, 0, 0], armL: [-1.6, 0, -0.65], elbowL: -0.25, armR: [-1.35, 0, 0.75], elbowR: -0.25, legL: [-1.45, 0, -0.12], kneeL: 0.35, legR: [-0.45, 0, 0.14], kneeR: 1.35, cape: -0.15 }),
  key({ twist: -0.1, spine: [0.42, 0, 0], armL: [-0.8, 0, -0.75], elbowL: -0.5, armR: [-0.35, 0, 0.65], elbowR: -0.6, legL: [-1.2, 0, -0.24], kneeL: 1.65, legR: [0.25, 0, 0.3], kneeR: 1.65, cape: 0.8 }),
];

/** Feet down after the flip: knees and trunk take the weight, the arms go out for balance. */
export const LANDING: CombatKey = key({
  twist: -0.25, spine: [0.5, -0.1, 0], head: [-0.25, 0, 0], armL: [-0.75, 0, -0.95], armR: [0.35, 0, 0.95], elbowL: -0.3, elbowR: -0.3,
  legL: [-1.35, 0, -0.32], kneeL: 1.95, legR: [-0.15, 0, 0.4], kneeR: 1.85, cape: 1.1,
});

/** Off the floor nothing carries the legs: one knee drawn up, the other shin trailing. */
const AIR_LEGS = { legL: [-1.25, 0, -0.14] as V, kneeL: 1.75, legR: [0.4, 0, 0.14] as V, kneeR: 1.25 };

/** The same body in the air. `w` is how far it has left the floor. */
export function airborne(k: CombatKey, w = 1): CombatKey {
  const m = 0.85 * w;
  return { ...k, legL: mixV(k.legL, AIR_LEGS.legL, m), legR: mixV(k.legR, AIR_LEGS.legR, m), kneeL: mix(k.kneeL, AIR_LEGS.kneeL, m), kneeR: mix(k.kneeR, AIR_LEGS.kneeR, m), cape: mix(k.cape, 1.1, 0.4 * w) };
}

/**
 * The leap home: a side somersault seen from the front, so the face is on the picture all the way round. Thrown up with the
 * arms, tucked at the top, opened for the floor.
 */
export const SOMERSAULT_KEYS: readonly [CombatKey, CombatKey, CombatKey] = [
  key({ spine: [-0.18, 0, 0.3], head: [0.08, 0, 0], armL: [-0.5, 0, -2.1], elbowL: -0.25, armR: [-0.4, 0, 2.3], elbowR: -0.3, legL: [-0.2, 0, -0.35], kneeL: 0.5, legR: [-0.9, 0, 0.5], kneeR: 1.5, cape: 0.6 }),
  key({ spine: [0.28, 0, 0.1], head: [-0.2, 0, 0], armL: [-1.25, 0, 0.25], elbowL: -1.0, armR: [-0.1, 0, 0.8], elbowR: -0.35, legL: [-1.75, 0, -0.3], kneeL: 2.15, legR: [-1.6, 0, 0.3], kneeR: 2.05, cape: 1.1 }),
  key({ spine: [-0.08, 0, -0.18], head: [0.05, 0, 0], armL: [-0.4, 0, -1.55], elbowL: -0.2, armR: [-0.3, 0, 1.35], elbowR: -0.3, legL: [-0.45, 0, -0.6], kneeL: 0.45, legR: [-0.3, 0, 0.55], kneeR: 0.7, cape: 1.2 }),
];

const mix = (a: number, b: number, w: number) => a + (b - a) * w;
const mixV = (a: V, b: V, w: number): V => [mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w)];

export function blendKeys(a: CombatKey, b: CombatKey, w: number): CombatKey {
  return {
    y: mix(a.y, b.y, w), spine: mixV(a.spine, b.spine, w), head: mixV(a.head, b.head, w),
    armL: mixV(a.armL, b.armL, w), armR: mixV(a.armR, b.armR, w), elbowL: mix(a.elbowL, b.elbowL, w), elbowR: mix(a.elbowR, b.elbowR, w),
    legL: mixV(a.legL, b.legL, w), legR: mixV(a.legR, b.legR, w), kneeL: mix(a.kneeL, b.kneeL, w), kneeR: mix(a.kneeR, b.kneeR, w),
    wrist: mix(a.wrist, b.wrist, w), cape: mix(a.cape, b.cape, w), twist: mix(a.twist, b.twist, w),
  };
}

const smooth = (k: number) => k * k * (3 - 2 * k);
const clamp = (k: number) => Math.max(0, Math.min(1, k));

/**
 * From one key to the next as a body does it, from the ground up: hips and legs first, then the trunk, the arms, the hands,
 * the weapon and last the cloth. Everything arrives at u = 1. `drag` is how late the last part sets off.
 */
function unroll(a: CombatKey, b: CombatKey, u: number, ease: (k: number) => number, drag: number): CombatKey {
  const at = (late: number) => blendKeys(a, b, ease(clamp((u - drag * late) / (1 - drag * late))));
  const legs = at(0), trunk = at(0.3), arms = at(0.6), hands = at(0.8), end = at(1);
  return {
    ...legs, spine: trunk.spine, head: trunk.head, armL: arms.armL, armR: arms.armR,
    elbowL: hands.elbowL, elbowR: hands.elbowR, wrist: end.wrist, cape: end.cape,
  };
}

/**
 * 0 guard, 0.28 windup, 0.5 contact (accelerating into it), 0.66 follow-through, 1 guard. The weight sinks into the knees
 * on the way back and comes up again.
 */
export function strikeKey(family: StrikeFamily, t: number): CombatKey {
  const s = STRIKES[family];
  const u = clamp(t);
  if (u < 0.28) return unroll(GUARD, s.windup, u / 0.28, (k) => Math.sin(k * Math.PI * 0.5), 0.35);
  if (u < 0.5) return unroll(s.windup, s.contact, (u - 0.28) / 0.22, (k) => k ** 1.6, 0.4);
  if (u < 0.66) return unroll(s.contact, s.follow, (u - 0.5) / 0.16, (k) => Math.sin(k * Math.PI * 0.5), 0.15);
  const k = (u - 0.66) / 0.34;
  const home = unroll(s.follow, GUARD, k, smooth, 0.3);
  const sink = 0.3 * Math.sin(k * Math.PI);
  return { ...home, spine: [home.spine[0] + 0.3 * sink, home.spine[1], home.spine[2]], kneeL: home.kneeL + sink, kneeR: home.kneeR + sink };
}

/** One key of a family's swing, for bodies that time the swing themselves (the bosses). */
export const strikePose = (family: StrikeFamily, at: keyof Strike): CombatKey => STRIKES[family][at];
