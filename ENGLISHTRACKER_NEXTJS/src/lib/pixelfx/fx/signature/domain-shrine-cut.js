// Procedural dual-layer Domain (Domain Shrine Cut):
// drawBack: dark domain glow & expanding ring behind the fighters.
// draw: 9 multi-angle razor slashes carving crisply across the target in front.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Domain shrine cut",
  desc: "A dark domain ring opens behind the fighters while relentless multi-angle razor slashes carve across the target.",
  tags: ["signature", "domain", "slash", "jujutsu", "one-shot"],
  size: [260, 160],
  origin: [130, 84],
  duration: 1.05,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 311 },
};

export function drawBack(p, t, o) {
  const C = ramp(o), u = t / meta.duration, fa = fade(u, 0.82, 1);
  const R = 14 + 92 * ease(Math.min(1, u / 0.25));
  p.glow(0, 0, R * 0.9, C[1], 0.35 * fa);
  shockRing(p, 0, 0, R, R * 0.72, 1.8, C[3], 0.75 * fa);
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  for (let i = 0; i < 9; i++) {
    const start = 0.08 + i * 0.075;
    const local = Math.max(0, Math.min(1, (u - start) / 0.26));
    if (local <= 0) continue;
    const ang = (h(i * 3) - 0.5) * 2.6;
    const len = 54 + h(i * 3 + 1) * 44;
    const ox = (h(i * 3 + 2) - 0.5) * 76;
    const oy = (h(i * 5 + 1) - 0.5) * 48;
    const dx = Math.cos(ang) * len;
    const dy = Math.sin(ang) * len;
    const head = ease(Math.min(1, local * 1.8));
    const tail = Math.max(0, (local - 0.35) * 1.5);
    bladeStroke(p, [ox - dx, oy - dy], [ox + (h(i) - 0.5) * 14, oy + (h(i + 7) - 0.5) * 14], [ox + dx, oy + dy], head, tail, 3.2, C[2], C[3], WHITE, fa);
  }
}
