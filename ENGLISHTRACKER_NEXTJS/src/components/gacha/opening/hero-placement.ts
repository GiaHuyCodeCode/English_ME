/** Where the 3D chibi stands on the reveal stage, and how big it is. */
export interface HeroPlacement {
  /** Standing beside the artwork instead of in the middle. */
  side: boolean;
  /** Centre of the hero, percent of the screen width. */
  x: number;
  /** The line its feet stand on, percent of the screen height. */
  foot: number;
  /** Screen pixels per sprite pixel; the sprite frame is 64 x 48. */
  scale: number;
}

const clamp = (min: number, max: number, v: number) => Math.max(min, Math.min(max, v));

/**
 * On a wide screen the artwork's face is always near the middle, but anywhere from the top down to about 60% of the height,
 * so no large chibi fits in the middle. With artwork it stands on the floor to the left, under the facts board and clear of the name.
 */
export function heroPlacement(w: number, h: number, hasArt: boolean): HeroPlacement {
  if (h > w) {
    // Tall phone screens: the four facts sit above the hero, so it is a little smaller.
    return { side: false, x: 50, foot: 66, scale: clamp(3, 8, Math.floor(Math.min((w * 0.8) / 64, (h * 0.25) / 48))) };
  }
  if (hasArt) return { side: true, x: 17, foot: 92, scale: clamp(2, 14, Math.min((w * 0.28) / 64, (h * 0.37) / 48)) };
  return { side: false, x: 50, foot: 55, scale: clamp(4, 14, Math.floor(Math.min((w * 0.5) / 64, (h * 0.34) / 48))) };
}
