// Hand-drawn: Kanao Tsuyuri's Flower Breathing weaves triple crimson-pink peony sword ribbons into a Vermilion Eye flash.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Peony slash", desc: "Three graceful crimson-pink flower breathing sword arcs weave together in a blinding Vermilion Eye flash.", tags: ["signature", "katana", "petal", "breathing", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 420 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  bladeStroke(p, [-90, 42], [-18, -56], [88, 22], ease(u * 1.4), Math.max(0, u - 0.4), 18, C[0], C[1], C[2], fa);
  bladeStroke(p, [90, 36], [12, -52], [-88, -18], ease(Math.max(0, (u - 0.1) * 1.4)), Math.max(0, u - 0.44), 16, C[1], C[2], WHITE, fa);
  bladeStroke(p, [-82, -32], [6, 54], [86, -28], ease(Math.max(0, (u - 0.2) * 1.4)), Math.max(0, u - 0.48), 14, C[0], C[1], WHITE, fa);
  if (u > 0.34) {
    const e = ease((u - 0.34) / 0.66);
    shockRing(p, 0, 0, 14 + 54 * e, 14 + 54 * e, 5, C[1], fa);
    burst(p, 0, 0, e, C, fa, h, 1.25);
  }
}
