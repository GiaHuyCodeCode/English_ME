// Hand-drawn: Rukia's Bankai Hakka no Togame blooms a towering pillar of absolute-zero mist and a giant 6-petal snow lotus.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Hakka togame", desc: "A serene pillar of absolute-zero frost erupts with a 6-petal snow lotus and floating ice ribbons.", tags: ["signature", "ice", "bankai", "lotus", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 403 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.35));
  p.beam(0, 56, 0, -72, 42 * k, C[0], 0.8 * fa);
  p.beam(0, 56, 0, -72, 28 * k, C[1], fa);
  p.beam(0, 56, 0, -72, 14 * k, C[2], fa);
  p.beam(0, 56, 0, -72, 5 * k, WHITE, fa);
  rays(p, 0, 4, 6, 10, 56 * k, 0.24, u * 0.9, C[1], fa);
  rays(p, 0, 4, 6, 5, 42 * k, 0.14, u * 0.9 + 0.52, C[2], fa);
  p.ring(0, 4, 34 * k, 5, C[1], fa);
  if (u > 0.32) {
    const e = ease((u - 0.32) / 0.68);
    shockRing(p, 0, 26, 20 + 72 * e, 10 + 28 * e, 5.5, C[1], fa);
    burst(p, 0, 4, e, C, fa, h, 1.25);
  }
}
