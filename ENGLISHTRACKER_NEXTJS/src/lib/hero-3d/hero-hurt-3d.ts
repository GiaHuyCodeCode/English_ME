// How a hero takes a blow, is thrown, lands and gets back up. What it holds decides how: a swordsman catches himself on
// the blade, a mage crumples, a shinobi lands on three points. Pure maths on the shared body motion, no drawing.
import type { WeaponKind } from '../warrior-weapons';
import { BLOWS, BODY_REST, FIGHT, blend, clamp, easeOut, fallKey, flow, free, pose, smooth, type BodyKey } from './body-motion-3d';

export type HurtStyle = 'blade' | 'brawler' | 'mage' | 'agile' | 'heavy' | 'polearm';
export type HurtAct = 'reel' | 'air' | 'land' | 'down' | 'kneel';
export interface HurtFrame { act: HurtAct; slot: number; kind: number }

export const HURT_ACT_FRAMES: Record<HurtAct, number> = { reel: 5, air: 3, land: 7, down: 12, kneel: 6 };
export const HURT_KINDS = 3;

const STYLE_OF: Record<WeaponKind, HurtStyle> = {
  sword: 'blade', katana: 'blade', nichirin: 'blade', nodachi: 'blade', zsaber: 'blade', triple: 'blade', flamekatana: 'blade',
  chokuto: 'blade', jian: 'blade', rapier: 'blade', demonblade: 'blade', dragonblade: 'blade', nanoblade: 'blade', dreamblade: 'blade',
  fist: 'brawler', glove: 'brawler', starfist: 'brawler', gauntlet: 'brawler', wraps: 'brawler', automail: 'brawler', ki: 'brawler', frostfire: 'brawler',
  wand: 'mage', seal: 'mage', book: 'mage', cards: 'mage', mic: 'mage', brush: 'mage', talisman: 'mage', fan: 'mage', vine: 'mage', blueprint: 'mage', ladle: 'mage',
  twin: 'agile', kunai: 'agile', dagger: 'agile', odm: 'agile', claw: 'agile', beastclaw: 'agile', paw: 'agile', pincer: 'agile', throwingstar: 'agile', chainblade: 'agile',
  greatsword: 'heavy', cleaver: 'heavy', buster: 'heavy', battleaxe: 'heavy', chainsaw: 'heavy',
  scythe: 'polearm', lance: 'polearm', spear: 'polearm', staff: 'polearm', hoe: 'polearm',
};
export const hurtStyleOf = (weapon: string | undefined): HurtStyle => STYLE_OF[weapon as WeaponKind] ?? 'brawler';

interface HurtBody {
  /** Mixed into every blow. */
  flinch: BodyKey;
  /** How much of the blow the body gives way to. */
  give: number;
  /** Where the landing skids to a stop, and the knee it stays on when it has nothing left. */
  skid: BodyKey;
  kneel: BodyKey;
}

export const HURT_BODIES: Record<HurtStyle, HurtBody> = {
  // Catches itself on the sword.
  blade: {
    give: 1,
    flinch: pose({ spine: [-0.15, 0.4, 0], head: [-0.15, 0.3, 0.1], armR: [-0.8, 0.2, 0.7], elbowR: -0.8, wrist: -0.3, armL: [-0.3, 0, -0.8], elbowL: -0.7 }),
    skid: pose({ spine: [0.5, 0.15, 0], head: [-0.25, -0.1, 0], armR: [-0.95, -0.15, 0.15], elbowR: -0.3, wrist: 1.3, armL: [0.45, 0, -0.75], elbowL: -0.4, legL: [-1.2, 0, -0.2], kneeL: 1.35, legR: [0.6, 0, 0.2], kneeR: 1.0, cape: 0.9 }),
    kneel: pose({ spine: [0.5, 0.05, 0], head: [0.25, 0, 0.08], armR: [-1.0, -0.2, 0.1], elbowR: -0.35, wrist: 1.35, armL: [-0.55, 0, -0.1], elbowL: -0.3, legL: [-1.45, 0, -0.18], kneeL: 1.7, legR: [0.1, 0, 0.18], kneeR: 1.65, cape: 0.2, yaw: 0.6 }),
  },
  // Rolls with the punch and digs a fist into the floor.
  brawler: {
    give: 0.9,
    flinch: pose({ spine: [0.15, -0.4, 0], head: [0.1, -0.4, 0.1], armL: [-1.4, 0.3, 0], elbowL: -1.8, armR: [-0.9, 0, 0.6], elbowR: -1.4 }),
    skid: pose({ spine: [0.75, 0.2, 0], head: [-0.5, -0.1, 0], armR: [-0.85, 0, 0.3], elbowR: -0.05, armL: [0.55, 0, -0.75], elbowL: -1.2, legL: [-1.15, 0, -0.4], kneeL: 1.6, legR: [0.3, 0, 0.5], kneeR: 1.4, cape: 0.9 }),
    kneel: pose({ spine: [0.6, 0, 0], head: [0.2, 0, 0], armL: [-0.85, 0, 0], elbowL: -0.35, armR: [-0.7, 0, 0.35], elbowR: -0.05, legL: [-1.45, 0, -0.25], kneeL: 1.7, legR: [0.1, 0, 0.25], kneeR: 1.65, cape: 0.2, yaw: 0.6 }),
  },
  // Thrown about like cloth; one arm across the ribs.
  mage: {
    give: 1.15,
    flinch: pose({ spine: [0.3, 0.3, 0.15], head: [0.25, 0.2, 0.2], armL: [-1.0, 0.7, 0.25], elbowL: -1.6, armR: [-0.3, 0, 1.2], elbowR: -0.5 }),
    skid: pose({ spine: [0.42, -0.15, 0.1], head: [0.1, 0.1, 0.1], armL: [-0.95, 0.65, 0.25], elbowL: -1.6, armR: [-0.4, 0, 1.15], elbowR: -0.35, legL: [-0.8, 0, -0.12], kneeL: 1.15, legR: [0.45, 0, 0.12], kneeR: 0.85, cape: 1.0 }),
    kneel: pose({ spine: [0.42, 0, 0.06], head: [0.4, 0, 0.12], armL: [-0.95, 0.65, 0.25], elbowL: -1.6, armR: [-0.55, 0, 0.35], elbowR: -0.2, legL: [-0.15, 0, -0.12], kneeL: 1.65, legR: [-0.05, 0, 0.12], kneeR: 1.65, cape: 0.2, yaw: 0.5 }),
  },
  // Turns the fall into a three-point landing.
  agile: {
    give: 1.1,
    flinch: pose({ spine: [-0.25, 0.5, 0.2], head: [-0.1, 0.4, 0.15], armL: [-0.7, 0, -1.2], elbowL: -0.5, armR: [0.4, 0, 0.9], elbowR: -0.9 }),
    skid: pose({ spine: [0.95, -0.25, 0], head: [-0.75, 0.2, 0], armL: [-0.8, 0, -0.35], elbowL: -0.05, armR: [0.8, 0, 1.0], elbowR: -0.5, legL: [-1.55, 0, -0.35], kneeL: 2.1, legR: [0.0, 0, 0.75], kneeR: 1.2, cape: 1.1 }),
    kneel: pose({ spine: [0.7, -0.1, 0], head: [0.0, 0.1, 0.1], armL: [-0.8, 0, -0.2], elbowL: -0.05, armR: [-0.35, 0.0, 0.3], elbowR: -0.9, legL: [-1.5, 0, -0.25], kneeL: 1.9, legR: [-0.1, 0, 0.3], kneeR: 1.85, cape: 0.2, yaw: 0.6 }),
  },
  // Gives ground slowly, heels dug in, then hangs on the weapon.
  heavy: {
    give: 0.7,
    flinch: pose({ spine: [0.25, 0.25, 0], head: [0.15, 0.2, 0], armL: [-1.3, 0.3, 0], elbowL: -1.4, armR: [-0.6, 0, 0.5], elbowR: -0.9, wrist: 0.4, legL: [-0.6, 0, -0.3], kneeL: 0.8, legR: [0.4, 0, 0.35], kneeR: 0.6 }),
    skid: pose({ spine: [0.45, 0, 0], head: [-0.2, 0, 0], armR: [-1.0, -0.3, 0], elbowR: -0.4, wrist: 1.35, armL: [-1.05, 0.45, 0.1], elbowL: -0.5, legL: [-0.95, 0, -0.45], kneeL: 1.2, legR: [0.4, 0, 0.5], kneeR: 0.85, cape: 0.7 }),
    kneel: pose({ spine: [0.55, 0, 0], head: [0.3, 0, 0], armR: [-1.1, -0.4, 0], elbowR: -0.4, wrist: 1.4, armL: [-1.1, 0.5, 0.1], elbowL: -0.5, legL: [-1.4, 0, -0.3], kneeL: 1.6, legR: [0.15, 0, 0.3], kneeR: 1.6, cape: 0.15, yaw: 0.6 }),
  },
  // Props itself up on the shaft.
  polearm: {
    give: 1,
    flinch: pose({ spine: [-0.1, -0.4, 0.1], head: [-0.1, -0.35, 0.15], armR: [-0.7, 0, 0.9], elbowR: -0.6, armL: [-0.5, 0, -0.8], elbowL: -0.8 }),
    skid: pose({ spine: [0.35, 0.1, 0], head: [-0.15, 0, 0], armR: [-1.35, 0, 0.35], elbowR: -0.35, wrist: 0.35, armL: [0.3, 0, -0.7], elbowL: -0.5, legL: [-1.0, 0, -0.2], kneeL: 1.2, legR: [0.55, 0, 0.2], kneeR: 0.9, cape: 0.8 }),
    kneel: pose({ spine: [0.42, 0, 0], head: [0.25, 0, 0.1], armR: [-1.45, 0, 0.3], elbowR: -0.4, wrist: 0.4, armL: [-0.6, 0, -0.1], elbowL: -0.3, legL: [-1.45, 0, -0.18], kneeL: 1.7, legR: [0.1, 0, 0.18], kneeR: 1.65, cape: 0.15, yaw: 0.6 }),
  },
};

/** Thrown: back first and limbs trailing, then either the feet come under it or the shoulders keep going down. */
const THROWN = free({ tilt: -0.95, yaw: 1.05, spine: [0.3, 0.1, 0], head: [0.25, 0, 0], armL: [-1.7, 0, -0.7], elbowL: -0.25, armR: [-1.5, 0, 0.7], elbowR: -0.25, legL: [-1.0, 0, -0.18], kneeL: 0.35, legR: [-0.5, 0, 0.2], kneeR: 0.8, cape: 0.3 });
const FEET_DOWN = free({ tilt: 0.1, spine: [0.3, 0, 0], head: [0, 0, 0], armL: [-0.4, 0, -1.1], elbowL: -0.4, armR: [-0.4, 0, 1.1], elbowR: -0.4, legL: [-0.85, 0, -0.2], kneeL: 1.0, legR: [0.1, 0, 0.2], kneeR: 0.9, cape: 1.1 });

/** Where in the shared fall the back meets the floor. */
const FLOORED_AT = 0.215;

/** The body of a hero at `u` (0..1) of an act. `kind`: which blow of a reel; in the air, 1 falls on its back. */
export function hurtKey(style: HurtStyle, act: HurtAct, u: number, kind = 0): BodyKey {
  const b = HURT_BODIES[style];
  const t = clamp(u);
  switch (act) {
    case 'reel': {
      const blow = blend(BLOWS[((kind % HURT_KINDS) + HURT_KINDS) % HURT_KINDS], b.flinch, 0.35);
      const peak = blend(FIGHT, blow, b.give);
      return t < 0.4 ? flow(FIGHT, peak, 0.55 + (t / 0.4) * 0.45, easeOut, 0.35) : blend(peak, THROWN, smooth((t - 0.4) / 0.6));
    }
    case 'air': return blend(THROWN, kind ? fallKey(FLOORED_AT) : FEET_DOWN, smooth(t));
    case 'land':
      return t < 0.4 ? flow(FEET_DOWN, b.skid, 0.4 + (t / 0.4) * 0.6, easeOut, 0.3) : flow(b.skid, BODY_REST, (t - 0.4) / 0.6, smooth, 0.2);
    case 'down': return fallKey(FLOORED_AT + (1 - FLOORED_AT) * t);
    case 'kneel': {
      // Heavy breathing: the back heaves and the head follows late.
      const a = t * Math.PI * 2;
      const k = b.kneel;
      return { ...k, spine: [k.spine[0] + 0.07 * Math.sin(a), k.spine[1], k.spine[2]], head: [k.head[0] + 0.08 * Math.sin(a - 0.9), k.head[1], k.head[2]], armL: [k.armL[0] - 0.05 * Math.sin(a), k.armL[1], k.armL[2]] };
    }
  }
}

/** The engine's throw (`knockback`) touches the floor at this share of the time after the first blow. */
const TOUCHDOWN_AT = 0.6;
export const REEL_MS = 200;
/** From thrown to flat on its back. */
export const TOPPLE_MS = 120;
export const LAND_MS = 620;
export const DOWN_MS = 1350;
const KNEEL_MS = 1700;
/** Out of hearts it never finishes getting up: it stops on the way, on one knee. */
const LAND_STOPS = 0.4;
const DOWN_STOPS = 0.8;

const frame = (act: HurtAct, u: number, kind = 0): HurtFrame => ({ act, slot: Math.round(clamp(u) * (HURT_ACT_FRAMES[act] - 1)), kind });
export const hurtSlotAt = ({ act, slot }: HurtFrame): number => act === 'kneel' ? slot / HURT_ACT_FRAMES.kneel : slot / (HURT_ACT_FRAMES[act] - 1);

export const kneelFrame = (ms: number): HurtFrame => {
  const n = HURT_ACT_FRAMES.kneel;
  return { act: 'kneel', slot: Math.floor(((Math.max(0, ms) % KNEEL_MS) / KNEEL_MS) * n) % n, kind: 0 };
};

/** `flight` runs 0..1 from the first blow to the end of the exchange; `blowsLeft` are still to land. */
export interface HurtFlight { sinceHitMs: number; hitIndex: number; blowsLeft: number; flight: number; floored: boolean }

/** Thrown between blows; only after the last one does the body come down, on its feet or its back. */
export function hurtFrameInAir(c: HurtFlight): HurtFrame {
  if (c.sinceHitMs < REEL_MS) return frame('reel', c.sinceHitMs / REEL_MS, c.hitIndex % HURT_KINDS);
  if (c.blowsLeft > 0) return frame('air', 0, c.floored ? 1 : 0);
  return c.floored ? frame('air', (c.sinceHitMs - REEL_MS) / TOPPLE_MS, 1) : frame('air', c.flight / TOUCHDOWN_AT);
}
export const hurtTouchesDown = (c: HurtFlight): boolean =>
  c.blowsLeft <= 0 && c.flight >= TOUCHDOWN_AT && c.sinceHitMs >= REEL_MS + (c.floored ? TOPPLE_MS : 0);

/** From touchdown on, until it stands again (null) or stays on one knee. */
export function hurtFrameOnFloor(c: { ms: number; floored: boolean; beaten: boolean; still?: boolean }): HurtFrame | null {
  const total = c.floored ? DOWN_MS : LAND_MS;
  const u = c.ms / total;
  const stops = c.floored ? DOWN_STOPS : LAND_STOPS;
  if (c.beaten && u >= stops) return kneelFrame(c.still ? 0 : c.ms - total * stops);
  return u >= 1 ? null : frame(c.floored ? 'down' : 'land', u);
}

/** What the scene remembers of a hurt hero. `exchange` and `index` name the last blow; `downAt` is when it came down. */
export interface HeroHurt { exchange: string; at: number; index: number; downAt: number | null; floored: boolean; dx: number }
export const HERO_STANDING: HeroHurt = { exchange: '', at: -Infinity, index: 0, downAt: null, floored: false, dx: 0 };
/** Leaning into the boss's roar before an ultimate's first blow. */
export const HERO_BRACED: HurtFrame = { act: 'land', slot: 3, kind: 0 };

/** How far from its spot the hero is, in px: it skids on a little, then covers the ground as it gets up. */
export function hurtHomeward(h: HeroHurt, now: number, beaten: boolean): number {
  if (h.downAt === null) return h.dx;
  const u = clamp((now - h.downAt) / (h.floored ? DOWN_MS : LAND_MS));
  const skid = h.dx * (1 + 0.15 * easeOut(clamp(u / 0.3)));
  return beaten ? skid : skid * (1 - smooth(clamp((u - 0.45) / 0.55)));
}

/** A still for an actor that is only given a pose name (the ghost opponent). */
export const hurtStill = (p: string): HurtFrame | null =>
  p === 'hit' ? { act: 'reel', slot: 2, kind: 2 } : p === 'stunned' ? { act: 'land', slot: 2, kind: 0 } : p === 'defeated' ? { act: 'down', slot: 4, kind: 0 } : null;

export function hurtWarmFrames(): HurtFrame[] {
  const out: HurtFrame[] = [];
  for (const act of ['reel', 'air', 'land', 'down', 'kneel'] as const) {
    const kinds = act === 'reel' ? HURT_KINDS : act === 'air' ? 2 : 1;
    for (let kind = 0; kind < kinds; kind++) for (let slot = 0; slot < HURT_ACT_FRAMES[act]; slot++) out.push({ act, slot, kind });
  }
  return out;
}
