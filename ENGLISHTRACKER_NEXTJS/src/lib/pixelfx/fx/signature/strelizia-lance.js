// Hand-drawn: Zero Two/2B/Sinon mech lance pierces through a hexagonal target reticle leaving twin plasma rings and a blazing thrust cone.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Strelizia lance",
  desc: "A sci-fi hexagonal lock-on reticle snaps over the target as a gigantic glowing mech lance punches straight through it.",
  tags: ["signature", "tech", "lance", "scifi", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 0.9,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 315 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  const k = ease(Math.min(1, u / 0.28));
  const r = 30 + 16 * (1 - k);
  p.ring(22, -2, r, 6, C[0], 0.85 * fa);
  p.ring(22, -2, r, 3.5, C[1], fa);
  p.beam(22 - r - 12, -2, 22 + r + 12, -2, 2.5, C[2], 0.75 * fa);
  p.beam(22, -2 - r - 12, 22, -2 + r + 12, 2.5, C[2], 0.75 * fa);
  if (u > 0.22) {
    const e = ease((u - 0.22) / 0.78), tip = -74 + 182 * Math.min(1, e * 1.55);
    p.tri(-88, -28, -88, 24, tip + 4, -2, C[0], 0.85 * fa);
    p.tri(-84, -21, -84, 17, tip, -2, C[1], fa);
    p.tri(-80, -12, -80, 8, tip - 5, -2, C[2], fa);
    p.beam(-80, -2, tip - 10, -2, 4.5, WHITE, fa);
    shockRing(p, 22, -2, 14 + 34 * e, 24 + 40 * e, 6, C[1], fa);
    shockRing(p, -18, -2, 10 + 16 * e, 22 + 28 * e, 4, C[2], fa);
    if (e > 0.25) burst(p, 48, -2, (e - 0.25) / 0.75, C, fa, h, 1.25);
  }
}
