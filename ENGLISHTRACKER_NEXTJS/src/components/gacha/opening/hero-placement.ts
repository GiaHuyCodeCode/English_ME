/** Where the 3D chibi stands on the reveal stage (always centred), and how big it is. */
export interface HeroPlacement {
  /** Wide screens: the name stands left of the hero and the button right of it, so nothing shares the middle with the hero. */
  split: boolean;
  /** The line its feet stand on, percent of the screen height. */
  foot: number;
  /** Screen pixels per sprite pixel; the sprite frame is 64 x 48. */
  scale: number;
}

/** The share of the sprite frame above the hero's feet; the rest is empty space under them. */
export const FEET = 0.91;

const clamp = (min: number, max: number, v: number) => Math.max(min, Math.min(max, v));

/** Artwork faces reach about 60% of the height, so on a wide screen the hero stands on the floor below that line. */
export function heroPlacement(w: number, h: number): HeroPlacement {
  if (h > w) {
    // Tall phone screens: the hero stands between the four facts (they end at 42%) and the name block (about 258px).
    const foot = Math.min(h * 0.72, h - 258);
    return { split: false, foot: (foot / h) * 100, scale: clamp(2.5, 8, Math.min((w * 0.8) / 64, (h * 0.27) / 48, (foot - h * 0.42) / (48 * FEET))) };
  }
  return { split: true, foot: 94.5, scale: clamp(2, 14, Math.min((w * 0.28) / 64, (h * 0.36) / 48)) };
}
