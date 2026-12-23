// Where two weapons cross. Each painted fighter remembers its weapon as a line across its sprite; from the two lines comes
// the distance the fighters must stand at for the blades to touch, whichever hero meets whichever boss.

/** A weapon across a sprite, from the hand to the tip, as shares of the sprite's width and height. */
export interface WeaponLine { hand: readonly [number, number]; tip: readonly [number, number] }
/** Cuts off what sticks out of the picture: a long blade leaves it, and nobody can see two blades meet out there. */
export function clipLine({ hand, tip }: WeaponLine): WeaponLine {
  let k = 1;
  for (const i of [0, 1] as const) {
    const d = tip[i] - hand[i];
    if (tip[i] > 1) k = Math.min(k, (1 - hand[i]) / d);
    if (tip[i] < 0) k = Math.min(k, -hand[i] / d);
  }
  k = Math.max(0, k);
  return { hand, tip: [hand[0] + (tip[0] - hand[0]) * k, hand[1] + (tip[1] - hand[1]) * k] };
}

/** A fighter's sprite on the arena: size, and how far its top edge is from the arena's, px. */
export interface SpriteBox { w: number; h: number; top: number }

export interface Contact {
  /** Distance between the two sprites' middles, px. */
  sep: number;
  /** The crossing point: from the hero's middle, and down from the arena's top edge, px. */
  x: number;
  y: number;
}

const STEPS = 10;
/** Weapons cross best a little past their middle. */
const SWEET = 0.62;

/** `minSep` keeps the bodies from standing inside each other when both weapons are short. */
export function contactOf(hero: WeaponLine, boss: WeaponLine, heroBox: SpriteBox, bossBox: SpriteBox, minSep: number): Contact {
  const at = (l: WeaponLine, box: SpriteBox, k: number) => ({
    x: (l.hand[0] + (l.tip[0] - l.hand[0]) * k - 0.5) * box.w,
    y: box.top + (l.hand[1] + (l.tip[1] - l.hand[1]) * k) * box.h,
  });
  let best = { cost: Infinity, sep: 0, x: 0, y: 0 };
  for (let i = 0; i <= STEPS; i++) {
    const h = at(hero, heroBox, i / STEPS);
    for (let j = 0; j <= STEPS; j++) {
      const b = at(boss, bossBox, j / STEPS);
      // Meeting at the same height matters most; then meeting on the blade and not on the fingers.
      const cost = Math.abs(h.y - b.y) / heroBox.h * 6 + Math.abs(i / STEPS - SWEET) + Math.abs(j / STEPS - SWEET);
      if (cost < best.cost) best = { cost, sep: h.x - b.x, x: h.x, y: (h.y + b.y) / 2 };
    }
  }
  const sep = Math.max(minSep, best.sep);
  // Held apart by their bodies, the sparks fly half way between the two weapons.
  return { sep, x: best.x + (sep - best.sep) / 2, y: best.y };
}
