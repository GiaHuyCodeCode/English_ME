// One right answer away from the ultimate (streak 4, 9, 14...): the hero spins its weapon and settles into a gathering
// stance, each weapon style its own way, and holds it until the next word. Pure maths on the shared body motion.
import { BODY_REST, blend, clamp, easeOut, flow, pose, shake, smooth, type BodyKey } from './body-motion-3d';
import type { HurtStyle } from './hero-hurt-3d';

export type FightStyle = HurtStyle;
export type GatherAct = 'spin' | 'hold';
export interface GatherFrame { act: GatherAct; slot: number }
/** Turn of a held weapon about the hand: `x` wheels it beside the arm, `y` turns it round the forearm like a propeller. */
export interface Twirl { x: number; y: number; /** Drawn length while it turns: a long blade would leave the sprite's frame. */ reach: number; /** Out of the hand: how far from it, in the world. */ fly?: readonly [number, number, number] }
export interface GatherKey { body: BodyKey; right: Twirl; left: Twirl; /** Size of the energy in the hands, 0 for none. */ orbs: number }

export const GATHER_FRAMES: Record<GatherAct, number> = { spin: 33, hold: 6 };
export const isGatherStreak = (streak: number): boolean => streak > 0 && streak % 5 === 4;

const TAU = Math.PI * 2;
/** The weapon is turning between these shares of the spin; before and after, only the body moves. */
const OPEN = 0.16;
const CLOSE = 0.76;

interface GatherBody {
  /** Where the weapon spins, from the first turn to the last. */
  from: BodyKey;
  to: BodyKey;
  hold: BodyKey;
  /** Whole turns, so the weapon is back in the grip when the spin ends. */
  right?: Partial<Twirl>;
  left?: Partial<Twirl>;
  reach: number;
  orbs: number;
  tremor: number;
}

const BODIES: Record<FightStyle, GatherBody> = {
  // The sword whirls before the chest, then is levelled at the boss with two fingers along the blade.
  blade: {
    right: { y: 3 }, reach: 0.72, orbs: 0, tremor: 0.01,
    from: pose({ yaw: 0.5, spine: [0, 0.35, 0], head: [0, -0.25, 0], armR: [-1.25, -0.2, 0.1], elbowR: -0.3, wrist: -1.45, armL: [0.35, 0, -0.6], elbowL: -0.8, cape: 0.5 }),
    to: pose({ yaw: 0.6, spine: [0.1, -0.25, 0], head: [0, 0.15, 0], armR: [-1.45, -0.3, 0.1], elbowR: -0.2, wrist: -1.45, armL: [0.5, 0, -0.8], elbowL: -0.5, legL: [-0.6, 0, -0.12], kneeL: 0.7, cape: 0.8 }),
    hold: pose({ yaw: 0.75, spine: [0.12, 0.3, 0], head: [0.02, -0.25, 0], armR: [-0.75, -0.1, 0.35], elbowR: -0.95, wrist: -0.65, armL: [-1.35, 0.35, 0], elbowL: -0.6, legL: [-0.85, 0, -0.25], kneeL: 1.05, legR: [0.5, 0, 0.3], kneeR: 0.85, cape: 0.9 }),
  },
  // Both arms wind round, then fists to the hips in a horse stance, shaking with it.
  brawler: {
    reach: 1, orbs: 1, tremor: 0.035,
    from: pose({ yaw: 0.4, spine: [-0.2, 0, 0], head: [-0.2, 0, 0], armR: [-2.7, 0, 0.35], elbowR: -0.3, armL: [-2.7, 0, -0.35], elbowL: -0.3, legL: [-0.2, 0, -0.3], kneeL: 0.3, legR: [0, 0, 0.3], kneeR: 0.2, cape: 0.3 }),
    to: pose({ yaw: 0.45, spine: [0.15, 0, 0], head: [0, 0, 0], armR: [-0.3, 0, 1.5], elbowR: -0.5, armL: [-0.3, 0, -1.5], elbowL: -0.5, legL: [-0.6, 0, -0.5], kneeL: 0.95, legR: [-0.5, 0, 0.5], kneeR: 0.95, cape: 0.7 }),
    hold: pose({ yaw: 0.45, spine: [0.2, 0, 0], head: [-0.25, 0, 0], armL: [0.55, 0, -0.5], elbowL: -1.75, armR: [0.55, 0, 0.5], elbowR: -1.75, legL: [-0.85, 0, -0.6], kneeL: 1.35, legR: [-0.85, 0, 0.6], kneeR: 1.35, cape: 1.1 }),
  },
  // The focus turns above an open palm while the body leaves the floor.
  mage: {
    right: { y: 3 }, left: { y: -3 }, reach: 1, orbs: 0.9, tremor: 0,
    from: pose({ yaw: 0.5, spine: [0.1, 0.25, 0], head: [0.15, 0.1, 0], armR: [-1.3, 0, 0.35], elbowR: -0.7, wrist: -1.2, armL: [-0.5, 0, -0.9], elbowL: -0.9, legL: [-0.15, 0, -0.08], kneeL: 0.2, legR: [0.1, 0, 0.08], kneeR: 0.3, cape: 0.5 }),
    to: pose({ yaw: 0.45, lift: 0.08, spine: [-0.05, -0.2, 0], head: [-0.05, 0.1, 0], armR: [-1.5, 0, 0.6], elbowR: -0.5, wrist: -1.2, armL: [-1.4, 0, -0.7], elbowL: -0.6, legL: [-0.1, 0, -0.06], kneeL: 0.35, legR: [0.15, 0, 0.06], kneeR: 0.5, cape: 0.8 }),
    hold: { ...pose({ yaw: 0.4, spine: [-0.15, 0, 0], head: [-0.05, 0, 0], armR: [-0.95, 0, 0.95], elbowR: -0.9, wrist: -0.9, armL: [-0.95, 0, -0.95], elbowL: -0.9, legL: [-0.25, 0, -0.05], kneeL: 0.6, cape: 1.0 }), legR: [0.2, 0, 0.05], kneeR: 0.55, lift: 0.16 },
  },
  // Both blades reversed and turned round the fingers, then flat to the floor, ready to spring.
  agile: {
    right: { x: 4 }, left: { x: 4 }, reach: 0.8, orbs: 0, tremor: 0.012,
    from: pose({ yaw: 0.9, spine: [0.2, 0.35, 0], head: [-0.1, -0.2, 0], armR: [-1.0, 0, 0.75], elbowR: -0.6, armL: [-0.9, 0, -0.75], elbowL: -0.6, legL: [-0.6, 0, -0.2], kneeL: 0.8, cape: 0.7 }),
    to: pose({ yaw: 0.9, spine: [0.4, -0.3, 0], head: [-0.3, 0.2, 0], armR: [-0.7, 0, 1.0], elbowR: -0.5, armL: [-0.6, 0, -1.0], elbowL: -0.5, legL: [-0.9, 0, -0.25], kneeL: 1.2, legR: [0.4, 0, 0.35], kneeR: 0.9, cape: 0.9 }),
    hold: pose({ yaw: 0.8, spine: [0.75, 0.15, 0], head: [-0.65, -0.1, 0], armR: [-1.15, -0.2, 0.15], elbowR: -0.9, armL: [0.85, 0, -0.85], elbowL: -0.3, legL: [-1.35, 0, -0.3], kneeL: 1.75, legR: [0.35, 0, 0.55], kneeR: 1.25, cape: 1.3 }),
  },
  // Two slow, heavy turns at the end of both arms, the whole body leaning against them, then driven into the floor.
  heavy: {
    right: { y: 2 }, reach: 0.68, orbs: 0, tremor: 0.02,
    from: pose({ yaw: 0.45, spine: [-0.2, 0.3, -0.12], head: [0, -0.2, 0], armR: [-1.2, -0.45, 0], elbowR: -0.25, wrist: -1.45, armL: [-1.2, 0.5, 0], elbowL: -0.4, legL: [-0.4, 0, -0.4], kneeL: 0.5, legR: [0.2, 0, 0.45], kneeR: 0.5, cape: 0.5 }),
    to: pose({ yaw: 0.55, spine: [-0.1, -0.35, 0.14], head: [0, 0.25, 0], armR: [-1.6, -0.45, 0], elbowR: -0.15, wrist: -1.45, armL: [-1.5, 0.5, 0], elbowL: -0.3, legL: [-0.7, 0, -0.45], kneeL: 0.9, legR: [0.2, 0, 0.5], kneeR: 0.8, cape: 0.9 }),
    hold: pose({ yaw: 0.6, spine: [0.3, 0, 0], head: [-0.2, 0, 0], armR: [-1.05, -0.35, 0], elbowR: -0.4, wrist: 1.35, armL: [-1.05, 0.5, 0.1], elbowL: -0.5, legL: [-0.75, 0, -0.5], kneeL: 1.0, legR: [-0.1, 0, 0.5], kneeR: 0.7, cape: 1.0 }),
  },
  // The shaft whirls like a propeller in front, then is tucked back along the arm with the free palm out.
  polearm: {
    right: { y: 4 }, reach: 0.95, orbs: 0, tremor: 0.01,
    from: pose({ yaw: 0.45, spine: [0, 0.2, 0], head: [0, -0.1, 0], armR: [-1.4, -0.25, 0], elbowR: -0.15, armL: [0.3, 0, -0.7], elbowL: -0.7, cape: 0.5 }),
    to: pose({ yaw: 0.5, spine: [0.1, -0.2, 0], head: [0, 0.1, 0], armR: [-1.55, -0.3, 0], elbowR: -0.1, armL: [0.45, 0, -0.8], elbowL: -0.5, legL: [-0.6, 0, -0.2], kneeL: 0.7, cape: 0.8 }),
    hold: pose({ yaw: 0.9, spine: [0.2, 0.2, 0], head: [-0.1, -0.15, 0], armR: [-0.6, 0, 0.45], elbowR: -0.95, wrist: -2.4, armL: [-1.4, 0.1, 0], elbowL: -0.15, legL: [-1.0, 0, -0.25], kneeL: 1.15, legR: [0.55, 0, 0.35], kneeR: 0.95, cape: 1.0 }),
  },
};

const still: Twirl = { x: 0, y: 0, reach: 1 };
const turned = (t: Partial<Twirl> | undefined, k: number, reach: number): Twirl => t ? { x: (t.x ?? 0) * TAU * k, y: (t.y ?? 0) * TAU * k, reach } : still;

/** The hero at `u` (0..1) of an act. */
export function gatherKey(style: FightStyle, act: GatherAct, u: number): GatherKey {
  const b = BODIES[style];
  const t = clamp(u);
  if (act === 'hold') {
    const a = t * TAU;
    const k = shake(b.hold, b.tremor * (0.7 + 0.3 * Math.sin(a)), Math.round(t * GATHER_FRAMES.hold) % GATHER_FRAMES.hold);
    return {
      body: { ...k, spine: [k.spine[0] - 0.03 * Math.sin(a), k.spine[1], k.spine[2]], cape: k.cape + 0.12 * Math.sin(a), lift: k.lift && k.lift + 0.03 * Math.sin(a) },
      right: still, left: still, orbs: b.orbs * (0.9 + 0.15 * Math.sin(a)),
    };
  }
  if (t < OPEN) {
    const reach = 1 + (b.reach - 1) * (t / OPEN);
    return { body: flow(BODY_REST, b.from, t / OPEN, smooth, 0.2), right: { ...still, reach }, left: { ...still, reach }, orbs: 0 };
  }
  if (t < CLOSE) {
    const k = (t - OPEN) / (CLOSE - OPEN);
    // Gathers speed, whirls, and is caught.
    const turn = k + 0.09 * Math.sin(TAU * k - Math.PI);
    return { body: blend(b.from, b.to, smooth(k)), right: turned(b.right, turn, b.reach), left: turned(b.left, turn, b.reach), orbs: b.orbs * 0.5 * k };
  }
  const k = (t - CLOSE) / (1 - CLOSE);
  // The hold's own first frame, so the breathing takes over without a jump.
  return { body: flow(b.to, gatherKey(style, 'hold', 0).body, k, easeOut, 0.25), right: { ...still, reach: b.reach + (1 - b.reach) * k }, left: { ...still, reach: b.reach + (1 - b.reach) * k }, orbs: b.orbs * (0.5 + 0.4 * k) };
}

export const SPIN_MS = 1500;
const HOLD_MS = 1500;
/** It spins again this long after settling, for as long as the next word takes. */
export const REST_MS = 4500;

export const gatherSlotAt = ({ act, slot }: GatherFrame): number => act === 'hold' ? slot / GATHER_FRAMES.hold : slot / (GATHER_FRAMES.spin - 1);
const spinFrame = (u: number): GatherFrame => ({ act: 'spin', slot: Math.round(clamp(u) * (GATHER_FRAMES.spin - 1)) });

/** What to show `ms` after the hero starts gathering. */
export function gatherFrameAt(ms: number, stillOnly = false): GatherFrame {
  const holdFrame = (at: number): GatherFrame => ({ act: 'hold', slot: Math.floor(((at % HOLD_MS) / HOLD_MS) * GATHER_FRAMES.hold) });
  if (stillOnly) return { act: 'hold', slot: 0 };
  if (ms < SPIN_MS) return spinFrame(ms / SPIN_MS);
  // Out of the hold it whirls the other way, then back round into the stance: the same frames, there and back.
  const way = SPIN_MS * (1 - OPEN);
  const at = (ms - SPIN_MS) % (REST_MS + 2 * way);
  if (at < REST_MS) return holdFrame(at);
  const since = at - REST_MS;
  return spinFrame(since < way ? 1 - since / SPIN_MS : OPEN + (since - way) / SPIN_MS);
}

export function gatherWarmFrames(): GatherFrame[] {
  return (['spin', 'hold'] as const).flatMap((act) => Array.from({ length: GATHER_FRAMES[act] }, (_, slot) => ({ act, slot })));
}

interface ActFrame { act: string; slot: number; kind?: number }
/**
 * Cache key of one acting frame. A boss's own act wins over the gathering one; gathering frames are marked, since
 * a boss also has a "hold" act and would otherwise share its pictures.
 */
export function bodyFrameKey(who: string, glow: boolean, { bossFrame, hurtFrame, gatherFrame, duelFrame, cheerFrame, idle = 0 }: {
  bossFrame?: ActFrame | null; hurtFrame?: ActFrame | null; gatherFrame?: ActFrame | null; duelFrame?: ActFrame | null; cheerFrame?: ActFrame | null; idle?: number;
}): string {
  const own = bossFrame ?? hurtFrame;
  const act = own ? `${own.act}:${own.kind}:${own.slot}` : gatherFrame ? `gather:${gatherFrame.act}:${gatherFrame.slot}`
    : cheerFrame ? `cheer:${cheerFrame.act}:${cheerFrame.slot}`
    : duelFrame ? `duel:${duelFrame.act}:${duelFrame.slot}` : `idle:${idle % 2}`;
  return `${who}:${glow ? 1 : 0}:${act}`;
}
