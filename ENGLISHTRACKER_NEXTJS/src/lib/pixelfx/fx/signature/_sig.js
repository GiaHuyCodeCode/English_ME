// Shared bits of the hand-drawn signature moves: the form's colour ramp, a seeded hash and easing.
import { fit, clamp } from "../../core/index.js";

/** Five-step ramp: dark, shadow, main, glow, white (the form's own colours come through the palette option). */
export const ramp = (o) => fit(o.palette, 5);
export const rnd = (seed) => (n) => {
  const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const ease = (u) => 1 - (1 - clamp(u)) * (1 - clamp(u));
export const easeIn = (u) => clamp(u) * clamp(u);
export const fade = (t, from, to) => 1 - clamp((t - from) / (to - from));
export const PAL5 = ["#1a1033", "#5b21b6", "#a855f7", "#e9d5ff", "#ffffff"];
