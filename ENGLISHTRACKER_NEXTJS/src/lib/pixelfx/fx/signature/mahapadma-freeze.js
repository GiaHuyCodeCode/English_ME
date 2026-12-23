// Hand-drawn: Esdeath's Mahapadma slashes an imperial diamond ice-cage that freezes time and shatters space.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Mahapadma freeze", desc: "Twin imperial ice-rapier slashes lock the target in a shattering crystalline time-freeze prism.", tags: ["signature", "ice", "time", "slash", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 402 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.32)), r = 46 * k;
  const pts = [[0, -r], [r * 0.85, 0], [0, r], [-r * 0.85, 0]];
  for (let i = 0; i < 4; i++) {
    const a = pts[i], b = pts[(i + 1) % 4];
    p.beam(a[0], a[1], b[0], b[1], 10, C[0], 0.88 * fa);
    p.beam(a[0], a[1], b[0], b[1], 6, C[1], fa);
    p.beam(a[0], a[1], b[0], b[1], 2.5, C[2], fa);
  }
  bladeStroke(p, [-88, -46], [0, 0], [88, 46], ease(u * 1.4), Math.max(0, u - 0.4), 18, C[0], C[1], WHITE, fa);
  bladeStroke(p, [88, -46], [0, 0], [-88, 46], ease(Math.max(0, (u - 0.1) * 1.4)), Math.max(0, u - 0.45), 16, C[1], C[2], WHITE, fa);
  if (u > 0.38) {
    const e = ease((u - 0.38) / 0.62);
    shockRing(p, 0, 0, 16 + 64 * e, 16 + 64 * e, 5.5, C[1], fa);
    burst(p, 0, 0, e, C, fa, h, 1.3);
  }
}
