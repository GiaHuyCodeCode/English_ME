// The duel that goes on while the student listens and types: guards, blade locks, blocks, slips and taunts. A hero moves by
// the weapon it holds, a boss by its own body. Pure maths on the shared body motion, no drawing.
import type { Boss3DId } from './registry';
import { strikePose, type StrikeFamily } from './combat-keys-3d';
import { BLOWS, BODY_REST, blend, clamp, easeIn, easeOut, flow, free, pose, shake, smooth, type BodyKey } from './body-motion-3d';
import { BOSS_BODIES } from './boss-poses-3d';
import { HURT_BODIES, type HurtStyle } from './hero-hurt-3d';
import { gatherKey } from './hero-gather-3d';

export type SharedAct = 'ready' | 'guard' | 'step' | 'lockIn' | 'lock' | 'swing' | 'rebound' | 'cross' | 'block' | 'ward' | 'dodge' | 'taunt' | 'rush' | 'recoil' | 'shove' | 'shoved';
export type HeroDuelAct = SharedAct | 'brace' | 'deflect' | 'slip' | 'thrust' | 'broken' | 'rise' | 'ember';
export type BossDuelAct = SharedAct | 'loom' | 'open' | 'expose' | 'fold' | 'roar';
export type DuelAct = HeroDuelAct | BossDuelAct;
export interface DuelFrame { act: DuelAct; slot: number }

/** Baked frames per act. */
export const DUEL_FRAMES: Record<DuelAct, number> = {
  ready: 3, guard: 8, step: 6, lockIn: 3, lock: 6, swing: 11, rebound: 5, cross: 11, block: 6, ward: 6, dodge: 7, taunt: 6, rush: 4, recoil: 3, shove: 4, shoved: 5,
  brace: 6, deflect: 5, slip: 6, thrust: 5, broken: 5, rise: 6, ember: 4,
  loom: 6, open: 5, expose: 4, fold: 4, roar: 8,
};
/** Acts that go round and round: their last frame leads back to the first. */
const LOOPS: ReadonlySet<DuelAct> = new Set<DuelAct>(['guard', 'step', 'expose']);

const SHARED: readonly SharedAct[] = ['guard', 'lockIn', 'lock', 'rush', 'recoil', 'shove', 'shoved', 'step', 'swing', 'rebound', 'block', 'cross', 'ward', 'ready', 'dodge', 'taunt'];
export const HERO_DUEL_ACTS: readonly HeroDuelAct[] = [...SHARED, 'brace', 'deflect', 'broken', 'slip', 'thrust', 'rise', 'ember'];
export const BOSS_DUEL_ACTS: readonly BossDuelAct[] = [...SHARED, 'loom', 'open', 'expose', 'fold', 'roar'];

export const duelFrame = (act: DuelAct, u: number): DuelFrame => {
  const n = DUEL_FRAMES[act];
  return LOOPS.has(act)
    ? { act, slot: Math.floor((((u % 1) + 1) % 1) * n) % n }
    : { act, slot: Math.round(clamp(u) * (n - 1)) };
};
export const duelSlotAt = ({ act, slot }: DuelFrame): number => slot / (LOOPS.has(act) ? DUEL_FRAMES[act] : DUEL_FRAMES[act] - 1);
export const duelWarmFrames = (acts: readonly DuelAct[]): DuelFrame[] =>
  acts.flatMap((act) => Array.from({ length: DUEL_FRAMES[act] }, (_, slot) => ({ act, slot })));

/** How a weapon style fights. The two ends of the lock are the weapon being forced back and driving forward. */
interface DuelBody {
  guard: BodyKey;
  pressed: BodyKey;
  pushing: BodyKey;
  /** The block that gives the style its own look. */
  block: BodyKey;
  dodge: BodyKey;
  strike: StrikeFamily;
  /** The second blow of a combo, from the other side. */
  cross: StrikeFamily;
  taunt: readonly [BodyKey, BodyKey];
}

const STYLES: Record<HurtStyle, DuelBody> = {
  // Sword before the chest; turns a blow aside along a slanted blade.
  blade: {
    guard: pose({ spine: [0.12, 0.2, 0], head: [-0.08, -0.05, 0], armR: [-0.95, -0.15, 0.15], elbowR: -0.75, wrist: 0.15, armL: [-0.7, 0.3, 0], elbowL: -1.2, legL: [-0.5, 0, -0.12], kneeL: 0.65, legR: [0.4, 0, 0.14], kneeR: 0.5 }),
    pressed: pose({ spine: [-0.24, 0.12, 0], head: [0.05, 0, 0], armR: [-1.1, -0.35, 0], elbowR: -1.15, wrist: 0.35, armL: [-1.05, 0.45, 0.1], elbowL: -1.35, legL: [-0.45, 0, -0.15], kneeL: 0.95, legR: [0.55, 0, 0.18], kneeR: 1.0, cape: 0.1 }),
    pushing: pose({ spine: [0.42, 0.2, 0], head: [-0.25, -0.05, 0], armR: [-1.45, -0.2, 0], elbowR: -0.45, wrist: 0.25, armL: [-1.35, 0.4, 0.1], elbowL: -0.7, legL: [-0.95, 0, -0.12], kneeL: 1.0, legR: [0.85, 0, 0.12], kneeR: 0.35, cape: 0.8 }),
    block: pose({ spine: [-0.08, -0.2, 0], head: [0, 0.15, 0], armR: [-1.75, -0.45, 0], elbowR: -0.75, wrist: 0.95, armL: [-1.5, 0.55, 0.1], elbowL: -0.9, legL: [-0.5, 0, -0.18], kneeL: 0.8, legR: [0.5, 0, 0.18], kneeR: 0.7 }),
    dodge: pose({ spine: [-0.6, 0.3, 0.12], head: [0.25, -0.1, 0], armR: [-0.3, 0, 0.7], elbowR: -0.6, armL: [-0.6, 0, -0.9], elbowL: -0.5, legL: [-0.85, 0, -0.12], kneeL: 0.6, legR: [0.35, 0, 0.16], kneeR: 1.2, cape: 0.9 }),
    strike: 'slash',
    cross: 'flat',
    taunt: [
      pose({ yaw: 0.6, spine: [-0.05, -0.15, 0], head: [-0.1, 0.1, 0.08], armR: [-1.55, 0, 0.1], elbowR: -0.05, wrist: 0, armL: [0.1, 0, -0.5], elbowL: -1.5 }),
      pose({ yaw: 0.5, spine: [-0.08, 0.1, 0], head: [-0.15, 0, -0.05], armR: [-0.35, 0, 0.9], elbowR: -1.6, wrist: -0.6, armL: [0.1, 0, -0.5], elbowL: -1.5 }),
    ],
  },
  // Fists up; crosses both forearms in front of the face.
  brawler: {
    guard: pose({ spine: [0.2, 0.25, 0], head: [-0.05, -0.1, 0], armR: [-0.95, -0.15, 0.1], elbowR: -1.75, armL: [-1.25, 0.15, -0.05], elbowL: -1.3, legL: [-0.5, 0, -0.18], kneeL: 0.75, legR: [0.4, 0, 0.2], kneeR: 0.65 }),
    pressed: pose({ spine: [-0.2, 0, 0], head: [0.12, 0, 0], armR: [-1.15, -0.45, 0], elbowR: -1.5, armL: [-1.15, 0.45, 0], elbowL: -1.5, legL: [-0.5, 0, -0.22], kneeL: 1.05, legR: [0.5, 0, 0.24], kneeR: 1.05, cape: 0.1 }),
    pushing: pose({ spine: [0.5, 0, 0], head: [-0.35, 0, 0], armR: [-1.6, -0.15, 0], elbowR: -0.35, armL: [-1.6, 0.15, 0], elbowL: -0.35, legL: [-1.0, 0, -0.16], kneeL: 1.05, legR: [0.9, 0, 0.16], kneeR: 0.3, cape: 0.85 }),
    block: pose({ spine: [0.12, 0, 0], head: [0.25, 0, 0], armR: [-1.45, -0.75, 0], elbowR: -1.35, armL: [-1.35, 0.75, 0], elbowL: -1.35, legL: [-0.55, 0, -0.28], kneeL: 0.95, legR: [0.35, 0, 0.3], kneeR: 0.9 }),
    dodge: pose({ spine: [0.45, 0.5, -0.35], head: [-0.2, -0.3, 0], armR: [-0.9, 0, 0.15], elbowR: -1.9, armL: [-1.0, 0, -0.15], elbowL: -1.8, legL: [-0.95, 0, -0.35], kneeL: 1.5, legR: [0.1, 0, 0.4], kneeR: 1.35 }),
    strike: 'punch',
    cross: 'rise',
    taunt: [
      pose({ yaw: 0.55, spine: [0.02, 0, 0], head: [-0.15, 0, 0.1], armR: [-1.5, 0, 0.1], elbowR: -0.2, armL: [0.3, 0, -0.45], elbowL: -1.5 }),
      pose({ yaw: 0.55, spine: [0.12, 0, 0], head: [-0.2, 0, -0.08], armR: [-1.3, -0.35, 0], elbowR: -1.5, armL: [-1.1, 0.5, 0.1], elbowL: -1.6 }),
    ],
  },
  // An open palm holds a shield of light between it and the blow.
  mage: {
    guard: free({ spine: [0.02, 0.15, 0], head: [-0.05, -0.05, 0], armR: [-1.05, 0, 0.3], elbowR: -0.7, wrist: 0.1, armL: [-0.55, 0, -0.5], elbowL: -1.2, legL: [-0.25, 0, -0.06], kneeL: 0.35, legR: [0.2, 0, 0.06], kneeR: 0.4, lift: 0.05, cape: 0.6 }),
    pressed: pose({ spine: [-0.28, 0.1, 0], head: [0.15, 0, 0], armR: [-1.35, -0.15, 0.05], elbowR: -0.95, wrist: 0.1, armL: [-1.35, 0.25, -0.05], elbowL: -0.95, legL: [-0.4, 0, -0.1], kneeL: 0.8, legR: [0.55, 0, 0.12], kneeR: 0.8, cape: 0.1 }),
    pushing: pose({ spine: [0.25, 0.1, 0], head: [-0.15, 0, 0], armR: [-1.6, -0.1, 0], elbowR: -0.1, wrist: 0.1, armL: [-1.6, 0.2, 0], elbowL: -0.1, legL: [-0.75, 0, -0.1], kneeL: 0.85, legR: [0.65, 0, 0.1], kneeR: 0.25, cape: 1.0 }),
    block: pose({ spine: [-0.1, 0, 0], head: [0, 0, 0], armR: [-1.45, -0.1, 0.05], elbowR: -0.55, wrist: -0.3, armL: [-1.55, 0.25, 0], elbowL: -0.25, legL: [-0.45, 0, -0.12], kneeL: 0.6, legR: [0.45, 0, 0.12], kneeR: 0.5, cape: 0.8 }),
    dodge: free({ spine: [-0.4, 0.2, 0], head: [0.15, -0.1, 0], armR: [-0.4, 0, 1.1], elbowR: -0.4, armL: [-0.4, 0, -1.1], elbowL: -0.4, legL: [-0.75, 0, -0.06], kneeL: 0.6, legR: [-0.4, 0, 0.06], kneeR: 0.9, lift: 0.22, cape: 1.2 }),
    strike: 'cast',
    cross: 'rise',
    taunt: [
      free({ yaw: 0.5, spine: [-0.1, 0, 0], head: [-0.1, 0, 0.12], armR: [-0.8, 0, 0.8], elbowR: -1.2, wrist: -0.4, armL: [-0.2, 0, -0.5], elbowL: -1.6, legL: [-0.1, 0, -0.05], kneeL: 0.3, legR: [0.15, 0, 0.05], kneeR: 0.45, lift: 0.1, cape: 0.8 }),
      free({ yaw: 0.45, spine: [-0.05, 0, 0], head: [0.05, 0, -0.1], armR: [-1.3, 0, 0.5], elbowR: -0.9, wrist: -0.6, armL: [-0.2, 0, -0.5], elbowL: -1.6, legL: [-0.1, 0, -0.05], kneeL: 0.3, legR: [0.15, 0, 0.05], kneeR: 0.45, lift: 0.14, cape: 0.9 }),
    ],
  },
  // Low and side-on; catches the blow in an X of two blades.
  agile: {
    guard: pose({ yaw: 1.0, spine: [0.38, 0.2, 0], head: [-0.3, -0.1, 0], armR: [-1.0, 0, 0.3], elbowR: -0.8, wrist: 0.1, armL: [-0.45, 0, -0.55], elbowL: -1.1, legL: [-0.75, 0, -0.22], kneeL: 1.15, legR: [0.3, 0, 0.3], kneeR: 1.0, cape: 0.7 }),
    pressed: pose({ yaw: 0.95, spine: [-0.1, 0, 0], head: [0, 0, 0], armR: [-1.3, -0.45, 0], elbowR: -0.95, wrist: 0.3, armL: [-1.3, 0.45, 0], elbowL: -0.95, legL: [-0.6, 0, -0.22], kneeL: 1.25, legR: [0.4, 0, 0.28], kneeR: 1.25, cape: 0.2 }),
    pushing: pose({ yaw: 0.95, spine: [0.55, 0, 0], head: [-0.4, 0, 0], armR: [-1.65, -0.3, 0], elbowR: -0.3, wrist: 0.2, armL: [-1.65, 0.3, 0], elbowL: -0.3, legL: [-1.05, 0, -0.2], kneeL: 1.2, legR: [0.85, 0, 0.2], kneeR: 0.4, cape: 1.0 }),
    block: pose({ yaw: 0.95, spine: [0.1, 0, 0], head: [0.05, 0, 0], armR: [-1.7, -0.65, 0], elbowR: -0.65, wrist: 0.1, armL: [-1.7, 0.65, 0], elbowL: -0.65, legL: [-0.75, 0, -0.3], kneeL: 1.25, legR: [0.25, 0, 0.32], kneeR: 1.15, cape: 0.6 }),
    dodge: free({ yaw: 1.1, spine: [-0.75, 0.2, 0.1], head: [0.3, 0, 0], armR: [-0.2, 0, 1.0], elbowR: -0.4, armL: [-0.2, 0, -1.0], elbowL: -0.4, legL: [-1.2, 0, -0.1], kneeL: 0.9, legR: [-0.3, 0, 0.12], kneeR: 1.3, lift: 0.16, cape: 1.2 }),
    strike: 'flurry',
    cross: 'flat',
    taunt: [
      pose({ yaw: 0.7, spine: [0.1, -0.1, 0], head: [-0.1, 0.1, 0.18], armR: [-0.8, 0, 0.5], elbowR: -1.7, wrist: -0.8, armL: [0.2, 0, -0.5], elbowL: -1.2 }),
      pose({ yaw: 0.7, spine: [0.2, 0.15, 0], head: [-0.2, -0.05, -0.12], armR: [-1.45, 0, 0.2], elbowR: -0.3, wrist: 0, armL: [0.2, 0, -0.5], elbowL: -1.2 }),
    ],
  },
  // The weapon is a wall: planted, with the shoulder behind it.
  heavy: {
    guard: pose({ spine: [0.18, 0.15, 0], head: [-0.1, 0, 0], armR: [-0.85, -0.2, 0.1], elbowR: -0.8, wrist: 0.25, armL: [-0.95, 0.45, 0.05], elbowL: -1.05, legL: [-0.5, 0, -0.3], kneeL: 0.75, legR: [0.35, 0, 0.35], kneeR: 0.65 }),
    pressed: pose({ spine: [-0.12, 0.05, 0], head: [0.12, 0, 0], armR: [-1.0, -0.4, 0], elbowR: -1.1, wrist: 0.45, armL: [-1.05, 0.5, 0.1], elbowL: -1.2, legL: [-0.55, 0, -0.35], kneeL: 1.15, legR: [0.45, 0, 0.4], kneeR: 1.15, cape: 0.15 }),
    pushing: pose({ spine: [0.45, 0.05, 0], head: [-0.25, 0, 0], armR: [-1.4, -0.35, 0], elbowR: -0.5, wrist: 0.4, armL: [-1.4, 0.5, 0.1], elbowL: -0.55, legL: [-0.95, 0, -0.28], kneeL: 1.1, legR: [0.8, 0, 0.3], kneeR: 0.4, cape: 0.7 }),
    block: pose({ spine: [0.25, -0.35, 0], head: [0.05, 0.25, 0], armR: [-1.15, -0.35, 0], elbowR: -0.6, wrist: 1.35, armL: [-1.25, 0.45, 0.1], elbowL: -0.75, legL: [-0.8, 0, -0.4], kneeL: 1.3, legR: [0.35, 0, 0.45], kneeR: 1.1 }),
    dodge: pose({ spine: [-0.35, -0.25, 0], head: [0.15, 0.1, 0], armR: [-0.6, 0, 0.45], elbowR: -0.7, wrist: 0.5, armL: [-0.8, 0.2, -0.3], elbowL: -0.8, legL: [-0.75, 0, -0.3], kneeL: 0.6, legR: [0.35, 0, 0.35], kneeR: 1.1, cape: 0.5 }),
    strike: 'slam',
    cross: 'rise',
    taunt: [
      pose({ yaw: 0.55, spine: [-0.1, 0, 0], head: [-0.12, 0, 0.06], armR: [-1.0, 0, 0.75], elbowR: -1.8, wrist: -0.4, armL: [0.15, 0, -0.55], elbowL: -1.4, legL: [-0.35, 0, -0.35], kneeL: 0.5, legR: [0.1, 0, 0.35], kneeR: 0.4 }),
      pose({ yaw: 0.55, spine: [-0.2, 0, 0], head: [-0.25, 0, -0.05], armR: [-1.0, 0, 0.85], elbowR: -1.8, wrist: -0.55, armL: [-0.9, 0.3, 0], elbowL: -1.4, legL: [-0.35, 0, -0.4], kneeL: 0.6, legR: [0.1, 0, 0.4], kneeR: 0.5 }),
    ],
  },
  // Long shaft: points from far off, and bars the way with it held across.
  polearm: {
    guard: pose({ yaw: 0.95, spine: [0.15, 0.3, 0], head: [-0.1, -0.2, 0], armR: [-0.7, 0, 0.25], elbowR: -0.85, wrist: 0.35, armL: [-1.1, 0.25, 0], elbowL: -0.7, legL: [-0.6, 0, -0.18], kneeL: 0.75, legR: [0.5, 0, 0.2], kneeR: 0.55, cape: 0.6 }),
    pressed: pose({ spine: [-0.22, 0, 0], head: [0.1, 0, 0], armR: [-1.15, -0.3, 0], elbowR: -1.1, wrist: 1.1, armL: [-1.1, 0.4, 0], elbowL: -1.15, legL: [-0.45, 0, -0.18], kneeL: 0.95, legR: [0.55, 0, 0.2], kneeR: 1.0, cape: 0.1 }),
    pushing: pose({ spine: [0.42, 0, 0], head: [-0.25, 0, 0], armR: [-1.5, -0.2, 0], elbowR: -0.4, wrist: 0.95, armL: [-1.45, 0.35, 0], elbowL: -0.45, legL: [-0.95, 0, -0.14], kneeL: 1.0, legR: [0.85, 0, 0.16], kneeR: 0.35, cape: 0.85 }),
    block: pose({ spine: [-0.05, 0, 0], head: [0, 0, 0], armR: [-1.75, -0.15, 0.05], elbowR: -0.4, wrist: 1.35, armL: [-1.7, 0.3, 0], elbowL: -0.45, legL: [-0.55, 0, -0.22], kneeL: 0.8, legR: [0.45, 0, 0.24], kneeR: 0.7 }),
    dodge: pose({ spine: [-0.5, 0.35, 0], head: [0.2, -0.2, 0], armR: [-0.5, 0, 0.6], elbowR: -0.7, wrist: 0.6, armL: [-0.7, 0, -0.8], elbowL: -0.5, legL: [-0.95, 0, -0.14], kneeL: 0.7, legR: [0.35, 0, 0.2], kneeR: 1.25, cape: 0.9 }),
    strike: 'thrust',
    cross: 'flat',
    taunt: [
      pose({ yaw: 0.55, spine: [-0.05, 0, 0], head: [-0.1, 0, 0.1], armR: [-0.85, 0, 0.55], elbowR: -0.9, wrist: 1.3, armL: [0.1, 0, -0.5], elbowL: -1.5 }),
      pose({ yaw: 0.6, spine: [0.02, -0.15, 0], head: [-0.15, 0.1, -0.06], armR: [-0.85, 0, 0.55], elbowR: -0.9, wrist: 1.3, armL: [-1.45, 0.1, 0], elbowL: -0.4 }),
    ],
  },
};

/** Which way the blade points: -1.57 level at the enemy, less is up, more is down. */
const aimed = (k: BodyKey, pitch: number): BodyKey => ({ ...k, wrist: pitch - k.spine[0] - k.armR[0] - k.elbowR });

/** The hero cuts up at a taller enemy, the boss bears down on it, so their weapons meet half way. */
interface Aim { guard: number; pressed: number; pushing: number; block: number; dodge: number; contact: number }
const HERO_AIM: Aim = { guard: -1.85, pressed: -2.35, pushing: -2.0, block: -2.6, dodge: -1.9, contact: -1.85 };
const BOSS_AIM: Aim = { guard: -1.75, pressed: -1.75, pushing: -1.2, block: -2.1, dodge: -1.7, contact: -1.2 };
const withAim = (b: DuelBody, a: Aim, flinch: BodyKey): AimedBody => ({
  ...b, aim: a, flinch, guard: aimed(b.guard, a.guard), pressed: aimed(b.pressed, a.pressed), pushing: aimed(b.pushing, a.pushing),
  block: aimed(b.block, a.block), dodge: aimed(b.dodge, a.dodge),
});
interface AimedBody extends DuelBody { aim: Aim; flinch: BodyKey }

const HERO_BODIES = Object.fromEntries(Object.entries(STYLES).map(([style, b]) => [style, withAim(b, HERO_AIM, HURT_BODIES[style as HurtStyle].flinch)])) as Record<HurtStyle, AimedBody>;

/** A shaft lies the other way round in the hand than a blade does: turned over, its head goes where a blade's tip would. */
const SHAFT_TURN = Math.PI + 1.45;

const lerpKeys = (keys: readonly BodyKey[], u: number, ease = smooth): BodyKey => {
  const at = clamp(u) * (keys.length - 1);
  const i = Math.min(keys.length - 2, Math.floor(at));
  return flow(keys[i], keys[i + 1], at - i, ease, 0.15);
};

/**
 * On guard and alive: the weight goes from one foot to the other with a dip of the knees at each end, the shoulders turn
 * with it, and the weapon draws a small circle looking for an opening. Starts and ends on the guard itself.
 */
const prowl = (k: BodyKey, u: number): BodyKey => {
  const a = u * Math.PI * 2, s = Math.sin(a), dip = (1 - Math.cos(a * 2)) / 2, turn = (1 - Math.cos(a)) / 2;
  const body: BodyKey = {
    ...k,
    spine: [k.spine[0] + 0.1 * dip, k.spine[1] + 0.2 * s, k.spine[2] + 0.07 * s],
    head: [k.head[0] - 0.08 * dip, k.head[1] - 0.16 * s, k.head[2] - 0.05 * s],
    armR: [k.armR[0] - 0.2 * s, k.armR[1], k.armR[2] + 0.12 * turn], elbowR: Math.min(0, k.elbowR + 0.22 * dip - 0.12 * turn),
    armL: [k.armL[0] + 0.18 * s, k.armL[1], k.armL[2]], elbowL: Math.min(0, k.elbowL - 0.18 * dip),
    wrist: k.wrist + 0.2 * Math.sin(a + 0.9) - 0.2 * Math.sin(0.9),
    legL: [k.legL[0] - 0.17 * s, k.legL[1], k.legL[2]], kneeL: k.kneeL + 0.34 * dip,
    legR: [k.legR[0] - 0.13 * s, k.legR[1], k.legR[2]], kneeR: k.kneeR + 0.34 * dip,
    cape: k.cape + 0.22 * dip,
  };
  return free({ ...body, lift: k.lift && k.lift + 0.05 * dip });
};

const breathe = (k: BodyKey, u: number, amp: number): BodyKey => {
  const s = Math.sin(u * Math.PI * 2);
  return { ...k, spine: [k.spine[0] - amp * s, k.spine[1], k.spine[2]], head: [k.head[0] + amp * 0.7 * s, k.head[1], k.head[2]], armR: [k.armR[0] - amp * s, k.armR[1], k.armR[2]], cape: k.cape + 0.14 * s, lift: k.lift && k.lift + 0.03 * s };
};

/** Shuffling the feet without crossing them, weapon still up. */
const shuffle = (k: BodyKey, u: number): BodyKey => {
  const s = Math.sin(u * Math.PI * 2), c = Math.cos(u * Math.PI * 2);
  return pose({
    ...k,
    legL: [k.legL[0] - 0.42 * s, k.legL[1], k.legL[2]], kneeL: k.kneeL + 0.55 * Math.max(0, c),
    legR: [k.legR[0] + 0.42 * s, k.legR[1], k.legR[2]], kneeR: k.kneeR + 0.55 * Math.max(0, -c),
    // The shoulders turn against the hips and the arms go with them.
    spine: [k.spine[0] + 0.1 + 0.06 * c, k.spine[1] + 0.2 * s, k.spine[2] + 0.05 * c], head: [k.head[0] - 0.08, k.head[1] - 0.14 * s, k.head[2]],
    armR: [k.armR[0] - 0.18 * s, k.armR[1], k.armR[2]], armL: [k.armL[0] + 0.22 * s, k.armL[1], k.armL[2]], cape: k.cape + 0.35,
  });
};

const strikeAt = (f: StrikeFamily, at: 'windup' | 'contact' | 'follow') => pose({ ...strikePose(f, at) });

/**
 * One whole blow, contact at 0.6: drawn right back with the hips turned away, a beat of hanging there, thrown through
 * with the trunk leading the arm, carried past the target by its own weight, and gathered in again.
 */
function blow(b: AimedBody, f: StrikeFamily, u: number): BodyKey {
  const w = strikeAt(f, 'windup');
  const back = pose({ ...w, spine: [w.spine[0] - 0.08, w.spine[1] - 0.18, w.spine[2]], head: [w.head[0], w.head[1] + 0.2, w.head[2]] });
  const hit = aimed(strikeAt(f, 'contact'), b.aim.contact);
  const g = strikeAt(f, 'follow');
  const past = pose({ ...g, spine: [g.spine[0] + 0.12, g.spine[1] + 0.32, g.spine[2]], head: [g.head[0] - 0.08, g.head[1] - 0.26, g.head[2]], armR: [g.armR[0] + 0.3, g.armR[1] - 0.25, g.armR[2]], cape: g.cape + 0.35 });
  if (u < 0.3) return flow(b.guard, back, u / 0.3, easeOut, 0.2);
  if (u < 0.4) return back;
  if (u <= 0.6) return flow(back, hit, (u - 0.4) / 0.2, easeIn, 0);
  if (u < 0.72) return flow(hit, past, (u - 0.6) / 0.12, easeOut, 0);
  return flow(past, b.guard, (u - 0.72) / 0.28, smooth, 0.25);
}

/** Stopped dead: the blow leans on the other weapon for an instant, then runs back up the arm and throws it open. */
function sprung(b: AimedBody, hit: BodyKey, u: number): BodyKey {
  const lean = pose({ ...hit, lift: 0, spine: [hit.spine[0] + 0.08, hit.spine[1] + 0.06, hit.spine[2]], cape: hit.cape + 0.2 });
  const thrown = pose({ ...b.guard, lift: 0, spine: [-0.2, b.guard.spine[1] - 0.4, 0], head: [0.12, b.guard.head[1] + 0.3, 0], armR: [b.guard.armR[0] - 0.75, b.guard.armR[1], b.guard.armR[2] + 0.35], elbowR: b.guard.elbowR - 0.25, wrist: b.guard.wrist - 0.5, kneeR: b.guard.kneeR + 0.35, cape: 0.9 });
  if (u <= 0.25) return blend(hit, lean, u / 0.25);
  return u < 0.6 ? flow(lean, thrown, (u - 0.25) / 0.35, easeOut, 0) : flow(thrown, b.guard, (u - 0.6) / 0.4, smooth, 0.15);
}

/** Against a low cut: knees deep, the hand high and the weapon hanging down in the way. */
const lowParry = (b: AimedBody): BodyKey => pose({
  ...b.block, lift: 0, spine: [0.22, b.block.spine[1] * 0.5 - 0.15, 0], head: [0.12, 0.12, 0], armR: [-1.5, -0.1, 0.25], elbowR: -0.7, wrist: b.block.wrist + 1.6,
  legL: [-0.8, 0, b.block.legL[2] - 0.06], kneeL: 1.25, legR: [0.35, 0, b.block.legR[2] + 0.06], kneeR: 1.05, cape: 0.5,
});

/** Low and drawn back over the rear leg, the weapon kept close: about to spring. */
const coiled = (b: AimedBody): BodyKey => aimed(pose({
  ...b.guard, lift: 0, spine: [b.guard.spine[0] + 0.12, b.guard.spine[1] - 0.35, 0], head: [b.guard.head[0] - 0.12, b.guard.head[1] + 0.25, 0],
  armR: [b.guard.armR[0] + 0.55, b.guard.armR[1], b.guard.armR[2] + 0.2], elbowR: b.guard.elbowR - 0.35,
  legL: [-0.95, 0, b.guard.legL[2]], kneeL: 1.3, legR: [0.15, 0, b.guard.legR[2]], kneeR: 1.35, cape: 0.1,
}), b.aim.guard);
/** One long stride with the whole body behind the weapon. */
const lunging = (b: AimedBody): BodyKey => aimed(pose({
  ...b.pushing, spine: [b.pushing.spine[0] + 0.14, b.pushing.spine[1], 0], legL: [-1.25, 0, b.pushing.legL[2]], kneeL: 0.85, legR: [1.1, 0, b.pushing.legR[2]], kneeR: 0.3, cape: 1.3,
}), b.aim.pressed);
/** Arms shot out straight, shoulder through. */
const shoving = (b: AimedBody): BodyKey => aimed(pose({
  ...b.pushing, spine: [b.pushing.spine[0] + 0.2, b.pushing.spine[1] - 0.3, 0], armR: [-1.6, b.pushing.armR[1], 0], elbowR: -0.1, armL: [-1.6, b.pushing.armL[1], b.pushing.armL[2]], elbowL: -0.1, legL: [-1.15, 0, b.pushing.legL[2]], cape: 1.1,
}), b.aim.pushing);
/** Thrown back on its heels, arms out for balance, in its own way of being hurt. */
const thrownOff = (b: AimedBody): BodyKey => ({
  ...pose({ ...blend(pose({ spine: [-0.5, 0.2, 0.05], head: [0.35, 0.1, 0], armR: [-1.35, 0, 0.75], elbowR: -0.5, armL: [-1.1, 0, -0.9], elbowL: -0.4, legL: [-0.95, 0, -0.18], kneeL: 0.35, legR: [0.2, 0, 0.2], kneeR: 1.0, cape: 1.2 }), b.flinch, 0.25), lift: 0 }), grip: 1,
});
/** Sliding to a halt, weight low and forward, eyes already up. */
const skidding = (b: AimedBody): BodyKey => aimed(pose({
  ...b.guard, lift: 0, spine: [0.5, b.guard.spine[1], 0], head: [-0.4, b.guard.head[1], 0], armL: [-0.3, 0, -0.95], elbowL: -0.35, legL: [-0.85, 0, -0.26], kneeL: 1.35, legR: [0.7, 0, 0.26], kneeR: 1.05, cape: 0.9,
}), b.aim.guard);

/** What both sides do the same way, from their own keys. */
function sharedKey(b: AimedBody, act: SharedAct, u: number): BodyKey {
  switch (act) {
    case 'ready': return flow(BODY_REST, b.guard, u, smooth, 0.2);
    case 'guard': return prowl(b.guard, u);
    case 'step': return shuffle(b.guard, u);
    case 'lockIn': return flow(b.guard, blend(b.pressed, b.pushing, 0.5), u, easeOut, 0.15);
    // Muscles against muscles: the more one-sided, the more it trembles.
    case 'lock': return shake(blend(b.pressed, b.pushing, u), 0.012 + 0.02 * Math.abs(u - 0.5), Math.round(u * 5) * 2.3);
    case 'rush': return u < 0.4 ? flow(b.guard, coiled(b), u / 0.34, easeOut, 0.1) : flow(coiled(b), lunging(b), (u - 0.34) / 0.6, easeIn, 0);
    // The blow runs back up the arms, then the weight goes in again.
    case 'recoil': {
      const mid = blend(b.pressed, b.pushing, 0.5);
      const back = pose({ ...b.pressed, spine: [b.pressed.spine[0] - 0.12, b.pressed.spine[1], 0], head: [b.pressed.head[0] + 0.15, 0, 0] });
      return u < 0.5 ? blend(blend(mid, b.pushing, 0.6), back, u / 0.5) : blend(back, mid, (u - 0.5) / 0.5);
    }
    case 'shove': {
      const load = blend(b.pressed, coiled(b), 0.45);
      return u < 0.33 ? flow(b.pushing, load, u / 0.33, smooth, 0) : u < 0.67 ? flow(load, shoving(b), (u - 0.33) / 0.33, easeOut, 0) : flow(shoving(b), b.guard, (u - 0.67) / 0.33 * 0.6, smooth, 0);
    }
    case 'shoved':
      if (u < 0.25) return flow(b.pressed, thrownOff(b), u / 0.25, easeOut, 0);
      return u < 0.6 ? flow(thrownOff(b), skidding(b), (u - 0.25) / 0.35, smooth, 0.1) : flow(skidding(b), b.guard, (u - 0.6) / 0.4, smooth, 0.1);
    case 'swing': return blow(b, b.strike, u);
    case 'rebound': return sprung(b, blow(b, b.strike, 0.6), u);
    // Always stopped by the other's weapon: it springs back instead of cutting through.
    case 'cross': return u <= 0.6 ? blow(b, b.cross, u) : sprung(b, blow(b, b.cross, 0.6), (u - 0.6) / 0.4);
    case 'ward': {
      const low = lowParry(b);
      if (u <= 0.6) return flow(b.guard, low, u / 0.5, easeOut, 0.1);
      const given = pose({ ...low, spine: [low.spine[0] - 0.12, low.spine[1] - 0.1, 0], legR: [low.legR[0] + 0.12, 0, low.legR[2]], kneeR: low.kneeR + 0.2 });
      return u <= 0.8 ? blend(low, given, (u - 0.6) / 0.2) : blend(given, b.guard, smooth((u - 0.8) / 0.2) * 0.8);
    }
    // Up in time, set at 0.6 as the blow lands, driven back into its own arms by it, then the guard again.
    case 'block':
      if (u <= 0.6) return flow(b.guard, b.block, u / 0.5, easeOut, 0.1);
      return u <= 0.8 ? blend(b.block, b.pressed, (u - 0.6) / 0.2 * 0.75) : blend(blend(b.block, b.pressed, 0.75), b.guard, smooth((u - 0.8) / 0.2) * 0.8);
    case 'dodge': return u < 0.5 ? flow(b.guard, b.dodge, u / 0.5, easeOut, 0.2) : flow(b.dodge, b.guard, (u - 0.5) / 0.5, smooth, 0.2);
    case 'taunt':
      if (u < 0.25) return flow(b.guard, b.taunt[0], u / 0.25, easeOut, 0.2);
      if (u > 0.85) return flow(b.taunt[0], b.guard, (u - 0.85) / 0.15, smooth, 0.2);
      // Twice there and back: two flicks of the hand, two shakes of the weapon.
      return blend(b.taunt[0], b.taunt[1], 0.5 - 0.5 * Math.cos(((u - 0.25) / 0.6) * Math.PI * 4));
  }
}

export function heroDuelKey(style: HurtStyle, act: HeroDuelAct, u: number): BodyKey {
  const k = heroKey(style, act, u);
  return style === 'polearm' ? { ...k, wrist: k.wrist + SHAFT_TURN * k.grip } : k;
}

function heroKey(style: HurtStyle, act: HeroDuelAct, u: number): BodyKey {
  const b = HERO_BODIES[style];
  const hurt = HURT_BODIES[style];
  const t = clamp(u);
  switch (act) {
    // Forced lower as the boss's weapon comes closer.
    case 'brace': return shake(blend(b.block, blend(b.block, b.pressed, 0.8), t), 0.02 + 0.03 * t, t * 7);
    case 'deflect':
      return t < 0.5
        ? flow(blend(b.block, b.pressed, 0.6), strikeAt('rise', 'contact'), 0.35 + t * 1.3, easeOut, 0.1)
        : flow(strikeAt('rise', 'contact'), b.guard, (t - 0.5) / 0.5, smooth, 0.2);
    // Ducks under the arm, runs past the shoulder and cuts back across.
    case 'slip': {
      const duck = pose({ yaw: 1.2, spine: [0.85, 0.35, -0.2], head: [-0.6, -0.2, 0], armR: [0.35, 0, 0.45], elbowR: -0.7, wrist: 0.3, armL: [-0.7, 0, -0.35], elbowL: -1.0, legL: [-1.25, 0, -0.18], kneeL: 1.6, legR: [0.75, 0, 0.18], kneeR: 0.8, cape: 1.2 });
      const past = pose({ yaw: 1.3, spine: [0.55, -0.5, 0], head: [-0.35, 0.4, 0], armR: [-0.5, -0.5, 0.3], elbowR: -1.5, wrist: -0.3, armL: [0.5, 0, -0.7], elbowL: -0.5, legL: [-0.9, 0, -0.12], kneeL: 1.0, legR: [0.9, 0, 0.12], kneeR: 0.4, cape: 1.3 });
      return lerpKeys([b.guard, duck, past, strikeAt('flat', 'contact'), strikeAt('flat', 'follow')], t);
    }
    case 'thrust': {
      const aim = strikeAt('thrust', 'windup');
      return t < 0.5 ? flow(b.guard, aim, t / 0.5, smooth, 0.2) : flow(aim, aimed(strikeAt('thrust', 'contact'), -1.9), (t - 0.5) / 0.5, easeIn, 0);
    }
    case 'broken': {
      // Weapon knocked aside, then stumbling back on its heels.
      const flung = pose({ spine: [-0.4, 0.45, 0.12], head: [0.15, 0.2, 0], armR: [-1.5, 0, 1.35], elbowR: -0.25, wrist: -0.4, armL: [-0.8, 0, -1.0], elbowL: -0.4, legL: [-0.7, 0, -0.16], kneeL: 0.5, legR: [0.45, 0, 0.18], kneeR: 1.0, cape: 0.2 });
      return t < 0.4 ? flow(b.pressed, flung, 0.4 + t * 1.5, easeOut, 0.1) : flow(flung, blend(hurt.flinch, b.guard, 0.35), (t - 0.4) / 0.6, smooth, 0.25);
    }
    case 'rise': {
      const spring = free({ ...strikeAt('rise', 'contact'), lift: 0.2 });
      return t < 0.35 ? flow(hurt.kneel, blend(hurt.kneel, strikeAt('rise', 'windup'), 0.7), t / 0.35, smooth, 0.1)
        : t < 0.75 ? flow(strikeAt('rise', 'windup'), spring, (t - 0.35) / 0.4, easeOut, 0.15)
          : flow(spring, b.guard, (t - 0.75) / 0.25, smooth, 0.1);
    }
    // Two answers before the ultimate: a first breath of the stance it will gather in.
    case 'ember': return blend(b.guard, gatherKey(style, 'hold', 0).body, smooth(Math.sin(t * Math.PI)));
    default: return sharedKey(b, act, t);
  }
}

/** A boss fights with its weapon's style under its own body: its charge stance, its dazed sway, its own strike. */
function bossBody(id: Boss3DId, style: HurtStyle): AimedBody {
  const s = STYLES[style], b = BOSS_BODIES[id];
  const own = { ...b.release, yaw: 0.85, lift: b.release.lift };
  return withAim({
    ...s,
    // Heavier on its feet than the hero, and never quite closed: it is not afraid.
    guard: { ...blend(s.guard, own, 0.4), grip: 1 },
    strike: b.strike,
    cross: b.strike === s.cross ? s.strike : s.cross,
    taunt: [{ ...b.release, grip: 1 }, { ...blend(b.release, b.coil, 0.55), grip: 1 }],
  }, BOSS_AIM, b.flinch);
}

export function bossDuelKey(id: Boss3DId, style: HurtStyle, act: BossDuelAct, u: number): BodyKey {
  const own = BOSS_BODIES[id];
  const b = bossBody(id, style);
  const t = clamp(u);
  // Arms flung wide and up, chest bare.
  const flung = blend(pose({ spine: [-0.55, 0.25, 0], head: [-0.3, 0.1, 0], armR: [-2.3, 0, 0.9], elbowR: -0.35, wrist: -0.6, armL: [-1.2, 0, -1.2], elbowL: -0.35, legL: [-0.65, 0, -0.2], kneeL: 0.3, legR: [0.55, 0, 0.22], kneeR: 0.95, cape: 0.1 }), own.flinch, 0.2);
  switch (act) {
    // Its weapon creeps down on the hero's face.
    case 'loom': return shake(blend(aimed(blend(b.guard, strikeAt(b.strike, 'windup'), 0.75), -2.3), b.pushing, t), own.tremor * (0.4 + t), t * 11);
    case 'open': return t < 0.4 ? flow(b.pushing, flung, 0.4 + t * 1.5, easeOut, 0.1) : flow(flung, own.dazed, (t - 0.4) / 0.6, smooth, 0.25);
    // Gathering for something big with its core uncovered.
    case 'expose': return breathe({ ...blend(own.release, flung, 0.35), yaw: 0.6 }, t, 0.05);
    case 'fold': return flow(blend(own.release, flung, 0.35), blend(BLOWS[0], own.flinch, 0.25), clamp(0.35 + t), easeOut, 0.2);
    case 'roar': {
      const down = pose({ spine: [0.95, 0, 0], head: [-0.5, 0, 0], armR: [-1.1, -0.15, 0.2], elbowR: -0.1, wrist: 0.9, armL: [-1.1, 0.15, -0.2], elbowL: -0.1, legL: [-1.1, 0, -0.45], kneeL: 1.7, legR: [-0.35, 0, 0.5], kneeR: 1.5, cape: 1.3 });
      const up = pose({ spine: [-0.45, 0, 0], head: [-0.4, 0, 0], armR: [-2.7, 0, 0.4], elbowR: -0.5, wrist: -0.4, armL: [-2.7, 0, -0.4], elbowL: -0.5, legL: [-0.4, 0, -0.4], kneeL: 0.6, legR: [0.1, 0, 0.45], kneeR: 0.6, cape: 0.4 });
      if (t < 0.35) return shake(flow(b.guard, { ...own.release, grip: 1 }, t / 0.35, easeOut, 0.2), 0.03, t * 60);
      if (t < 0.58) return flow({ ...own.release, grip: 1 }, up, (t - 0.35) / 0.23, easeOut, 0.15);
      if (t < 0.75) return flow(up, down, (t - 0.58) / 0.17, easeIn, 0);
      return flow(down, b.guard, (t - 0.75) / 0.25, smooth, 0.2);
    }
    default: return sharedKey(b, act, t);
  }
}

/** Light in the hands of those who fight without steel. */
export const duelOrbs = (style: HurtStyle, act: DuelAct): number =>
  style === 'mage' && ['lock', 'recoil', 'shove', 'block', 'brace', 'deflect', 'thrust'].includes(act) ? 0.75 : 0;

