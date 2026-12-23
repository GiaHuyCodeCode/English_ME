// Hand-drawn: Nami's Clima-Tact summons thundercloud Zeus overhead to unleash a triple golden-cyan lightning cyclone.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Zeus tempest", desc: "A charged storm cloud swells overhead and discharges triple thick golden-cyan lightning bolts.", tags: ["signature", "storm", "lightning", "weather", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 412 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.3));
  for (const [cx, cy, cr] of [[-36, -46, 22], [0, -52, 28], [36, -46, 22]]) {
    p.disc(cx, cy, cr * k, C[0], 0.95 * fa);
    p.disc(cx, cy - 3, cr * 0.76 * k, C[1], fa);
  }
  if (u > 0.24) {
    const e = ease((u - 0.24) / 0.76);
    for (const bx of [-36, 0, 36]) {
      const zig = bx + (h(bx + 7) - 0.5) * 26;
      p.beam(bx, -38, zig, 4, 16, C[0], 0.88 * fa);
      p.beam(zig, 4, bx, 48, 16, C[0], 0.88 * fa);
      p.beam(bx, -38, zig, 4, 10, C[1], fa);
      p.beam(zig, 4, bx, 48, 10, C[1], fa);
      p.beam(bx, -38, zig, 4, 4, C[2], fa);
      p.beam(zig, 4, bx, 48, 4, WHITE, fa);
    }
    shockRing(p, 0, 42, 20 + 72 * e, 8 + 24 * e, 6, C[1], fa);
    burst(p, 0, 34, e, C, fa, h, 1.3);
  }
}
