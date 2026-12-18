// Hand-drawn: a dragon of lightning pours out of storm clouds and bites down on the target (Kirin).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bolt, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Kirin", desc: "A cloud bank gathers overhead, one huge forked bolt shaped like a dragon with a horned head drops on the target.", tags: ["signature", "lightning", "dragon", "strike", "one-shot"], size: [200, 160], origin: [100, 106], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 125 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), cl = ease(Math.min(1, u / 0.25));
  for (let i = 0; i < 7; i++) p.disc(-36 + i * 12, -78 + Math.sin(i * 2) * 4, (11 + 4 * h(i)) * cl, i % 2 ? C[0] : C[1], 0.9 * fa);
  if (u > 0.2) { const k = ease(Math.min(1, (u - 0.2) / 0.22)), fl = u < 0.7 ? 1 : fa; bolt(p, 0, -74, 0, -6, k, 26, h, 5, C[3], WHITE, fl); bolt(p, 2, -74, 2, -6, k, 18, h, 15, C[2], C[4], 0.8 * fl); bolt(p, -8, -70, -22, -30, k, 10, h, 25, C[2], C[4], 0.7 * fl); bolt(p, 8, -70, 24, -34, k, 10, h, 35, C[2], C[4], 0.7 * fl);
    const hy = -74 + 68 * k; p.tri(-9, hy - 4, 0, hy + 12, 9, hy - 4, C[3], fl); p.tri(-8, hy - 4, -14, hy - 16, -3, hy - 6, C[4], fl); p.tri(8, hy - 4, 14, hy - 16, 3, hy - 6, C[4], fl); p.disc(-3, hy, 1.6, WHITE, fl); p.disc(3, hy, 1.6, WHITE, fl); }
  if (u > 0.4) burst(p, 0, -4, ease((u - 0.4) / 0.6), C, fa, h, 1.3);
}
