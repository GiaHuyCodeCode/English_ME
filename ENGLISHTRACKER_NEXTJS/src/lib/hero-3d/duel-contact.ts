// Where two weapons meet. A blow and the parry that stops it are painted apart, by fighters who do not know each other, so
// both are given the same mark: how high above the floor the weapons touch and at what angle each comes in. The arm is
// solved for it (weapon-ik), every painted fighter remembers where on its picture its weapon is, and the loop stands the two
// so that the marks fall on one point.
import type { DuelAct } from './duel-3d';
import type { WeaponGoal } from './weapon-ik';

/** A weapon on a fighter's picture, as shares of its width and height: the hand, the far end, and the spot that takes the blow. */
export interface WeaponLine { hand: readonly [number, number]; tip: readonly [number, number]; spot: readonly [number, number] }

/** A fighter's sprite on the arena: size, and how far its top edge is from the arena's, px. */
export interface SpriteBox { w: number; h: number; top: number }

/** How a body is tipped and squashed over its feet: degrees, and the two scales. */
export interface Lean { deg: number; sx: number; sy: number }
export const UPRIGHT: Lean = { deg: 0, sx: 1, sy: 1 };

export interface Contact {
  /** Distance between the two sprites' middles, px. */
  sep: number;
  /** How far the boss's spot is below the hero's, px: next to nothing for poses made to meet. */
  drop: number;
  /** The point where they touch: from the hero's middle, and down from the arena's top edge, px. */
  x: number;
  y: number;
}

const placed = ([x, y]: readonly [number, number], box: SpriteBox, lean: Lean) => {
  const a = (lean.deg * Math.PI) / 180;
  const right = (x - 0.5) * box.w * lean.sx, up = (1 - y) * box.h * lean.sy;
  return { x: right * Math.cos(a) + up * Math.sin(a), y: box.top + box.h - (up * Math.cos(a) - right * Math.sin(a)) };
};

/** Where the fighters must stand for the two spots to be one, whichever way their bodies lean just now. */
export function contactOf(hero: WeaponLine, boss: WeaponLine, heroBox: SpriteBox, bossBox: SpriteBox, heroLean: Lean = UPRIGHT, bossLean: Lean = UPRIGHT): Contact {
  const h = placed(hero.spot, heroBox, heroLean), b = placed(boss.spot, bossBox, bossLean);
  return { sep: h.x - b.x, drop: b.y - h.y, x: h.x, y: (h.y + b.y) / 2 };
}

/** How far apart two fighters on guard stand so that their points only just do not reach each other, px. */
export function clearOf(hero: WeaponLine, boss: WeaponLine, heroBox: SpriteBox, bossBox: SpriteBox): number {
  // Nothing is seen of a weapon past the edge of its picture.
  const ahead = (n: number) => Math.max(0.12, Math.min(0.5, n));
  return ahead(hero.tip[0] - 0.5) * heroBox.w + ahead(0.5 - boss.tip[0]) * bossBox.w;
}

// ---------------------------------------------------------------------------------------------------------------
// The marks
// ---------------------------------------------------------------------------------------------------------------

/** The boss's picture is one and a half times the hero's and hangs this much lower, in heights of the hero's. */
export const BOSS_SCALE = 1.5;
export const BOSS_SINK = 0.054;
/** The height of a mark on the boss's own picture. */
export const onBoss = (y: number): number => (y - (1 + BOSS_SINK - BOSS_SCALE)) / BOSS_SCALE;

/** One end of a contact. `high` is its height on the hero's picture; `out` how far in front of its body it is held. */
interface Mark { high: number; angle: number; out: number }
/** The mark, the moment of the act whose body is solved for it, and how much of that correction this moment gets. */
export interface Reach { at: number; share: number; mark: Mark }

const HIGH = 0.31;
const LOW = 0.47;
const ATTACK_HIGH: Mark = { high: HIGH, angle: 32, out: 0.32 };
const PARRY_HIGH: Mark = { high: HIGH, angle: 74, out: 0.215 };
const ATTACK_LOW: Mark = { high: LOW, angle: 4, out: 0.32 };
const PARRY_LOW: Mark = { high: LOW, angle: -56, out: 0.235 };
/** Crossed blades: whoever pushes leans the weapon over the other one, which is bent back over its owner. */
const bind = (lean: number): Mark => ({ high: HIGH, angle: 78 - 36 * lean, out: 0.215 + 0.06 * lean });
/** After the blow the two weapons grind on each other for a moment. */
const pressed = (m: Mark, by: number): Mark => ({ ...m, angle: m.angle + 9 * by });

const hold = (at: number, mark: Mark): Reach => ({ at, share: 1, mark });
const near = (at: number, mark: Mark, share: number): Reach | null => (share <= 0 ? null : { at, share: Math.min(1, share), mark });

/** What the weapon has to touch at this moment of an act; null while it is free. */
export function reachOf(act: DuelAct, u: number): Reach | null {
  switch (act) {
    case 'swing': return Math.abs(u - 0.6) < 0.01 ? hold(0.6, ATTACK_HIGH) : u < 0.6 ? near(0.6, ATTACK_HIGH, (u - 0.4) / 0.2) : near(0.6, ATTACK_HIGH, 1 - (u - 0.6) / 0.2);
    case 'rebound': return u < 0.3 ? hold(u, pressed(ATTACK_HIGH, u / 0.25)) : near(0.25, pressed(ATTACK_HIGH, 1), 1 - (u - 0.25) / 0.5);
    case 'cross': return Math.abs(u - 0.6) < 0.01 ? hold(0.6, ATTACK_LOW) : Math.abs(u - 0.7) < 0.01 ? hold(0.7, pressed(ATTACK_LOW, -1)) : u < 0.6 ? near(0.6, ATTACK_LOW, (u - 0.4) / 0.2) : near(0.7, ATTACK_LOW, 1 - (u - 0.7) / 0.25);
    case 'block': case 'ward': {
      const mark = act === 'block' ? PARRY_HIGH : PARRY_LOW;
      if (u < 0.55) return near(0.6, mark, u / 0.4);
      return u < 0.85 ? hold(u, pressed(mark, act === 'block' ? (u - 0.6) / 0.2 : 0)) : near(0.8, mark, 0.35);
    }
    case 'lockIn': return u > 0.95 ? hold(1, bind(0.5)) : near(1, bind(0.5), u);
    case 'rush': return u > 0.95 ? hold(1, bind(0.5)) : near(1, bind(0.5), (u - 0.45) / 0.5);
    case 'recoil': return hold(u, bind(0.5 - 0.12 * Math.sin(u * Math.PI)));
    case 'lock': return hold(u, bind(u));
    case 'shove': return u < 0.4 ? hold(u, bind(1 - 0.6 * u)) : near(1 / 3, bind(0.8), 1 - (u - 0.34) / 0.6);
    case 'shoved': return u < 0.1 ? hold(0, bind(0)) : near(0, bind(0), 1 - u / 0.5);
    case 'brace': return hold(u, { ...PARRY_HIGH, angle: 78 + 8 * u });
    case 'loom': return u > 0.95 ? hold(1, ATTACK_HIGH) : near(1, ATTACK_HIGH, (u - 0.2) / 0.75);
    case 'deflect': return u < 0.1 ? hold(0, { ...PARRY_HIGH, angle: 86 }) : near(0, PARRY_HIGH, 1 - u / 0.4);
    case 'open': return u < 0.1 ? hold(0, ATTACK_HIGH) : near(0, ATTACK_HIGH, 1 - u / 0.3);
    default: return null;
  }
}

/** Hands alone reach no further than this. */
const ARM = 0.185;

/** The mark on a fighter's own picture, which faces right. */
export const goalOf = ({ high, angle, out }: Mark, boss: boolean, bare = false): WeaponGoal =>
  ({ x: 0.5 + (bare ? ARM : out * (boss ? 0.95 : 1)), y: boss ? onBoss(high) : high, angle });
