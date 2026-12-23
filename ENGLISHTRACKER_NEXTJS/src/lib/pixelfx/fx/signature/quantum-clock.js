// Hand-drawn: Kurumi/Homura/Mai's giant Roman-numeral clock dial opens, hands spin backward, and a golden-crimson time wave freezes space.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Quantum clock",
  desc: "A giant ornate clock face materializes with spinning golden hands and concentric time-freeze shockwaves.",
  tags: ["signature", "time", "clock", "magic", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 305 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.34));
  const R = 48 * k;
  p.glow(0, -4, R * 0.9, C[0], 0.75 * fa);
  p.ring(0, -4, R, 8, C[0], 0.9 * fa);
  p.ring(0, -4, R, 5, C[1], fa);
  p.ring(0, -4, R * 0.74, 3.5, C[2], 0.95 * fa);
  for (let i = 0; i < 12; i++) {
    const an = (i / 12) * 6.2832;
    p.beam(Math.cos(an) * R * 0.74, -4 + Math.sin(an) * R * 0.74, Math.cos(an) * R * 0.96, -4 + Math.sin(an) * R * 0.96, 3.5, C[2], fa);
  }
  const a1 = -1.57 - u * 9.5, a2 = -1.57 + u * 3.2;
  p.beam(0, -4, Math.cos(a1) * R * 0.68, -4 + Math.sin(a1) * R * 0.68, 5, C[1], fa);
  p.beam(0, -4, Math.cos(a1) * R * 0.68, -4 + Math.sin(a1) * R * 0.68, 2.5, WHITE, fa);
  p.beam(0, -4, Math.cos(a2) * R * 0.45, -4 + Math.sin(a2) * R * 0.45, 4, C[2], fa);
  if (u > 0.36) {
    const e = ease((u - 0.36) / 0.64);
    shockRing(p, 0, -4, R * 0.8 + 46 * e, R * 0.8 + 46 * e, 5.5, C[1], fa);
    burst(p, 0, -4, e, C, fa, h, 1.2);
  }
}
