// Procedural: Shinsu Thorn Beam — concentric rotating Shinsu rings + crimson thorn spikes firing a water-laser beam.
import { WHITE } from "../../core/index.js";
import { ramp, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Shinsu thorn beam",
  desc: "Concentric Shinsu rings spin behind the hero while crimson thorn spikes fire a piercing beam.",
  tags: ["signature", "beam", "shinsu", "tower", "one-shot"],
  size: [260, 140],
  origin: [60, 72],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 733 },
};

export function draw(p, t, o) {
  const C = ramp(o);
  const u = t / meta.duration;
  const fa = fade(u, 0.82, 1);
  const charge = ease(Math.min(1, u / 0.32));

  // Concentric Shinsu baangs
  shockRing(p, 0, 0, 18 * charge, 18 * charge, 1.8, C[3], 0.9 * fa);
  shockRing(p, 0, 0, 28 * charge, 28 * charge, 1.2, C[4], 0.7 * fa);

  // Crimson thorn shards flanking the rings
  for (const sy of [-16, 16]) {
    p.tri(-12, sy, 6, sy - 4, 2, sy + 4, '#ef4444', 0.9 * fa);
  }

  // Piercing Shinsu beam
  if (u > 0.25) {
    const b = ease(Math.min(1, (u - 0.25) / 0.22));
    const len = 175 * b;
    const w = 6 + 6 * Math.sin(u * 20);
    p.beam(8, 0, 8 + len, 0, w, C[2], 0.85 * fa);
    p.beam(8, 0, 8 + len, 0, Math.max(2, w * 0.45), WHITE, fa);
    p.glow(8 + len, 0, 24, C[3], 0.7 * fa);
  }
}
