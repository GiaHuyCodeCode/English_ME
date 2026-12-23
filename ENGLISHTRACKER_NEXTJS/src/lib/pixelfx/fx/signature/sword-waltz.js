// Hand-drawn: Cha Hae-In's Sword of Light weaves golden-white figure-eight waltz slashes leaving radiant afterimages.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Sword waltz", desc: "Fluid golden figure-eight sword dance ribbons sweep through the target in a radiant S-Rank finale.", tags: ["signature", "sword", "light", "dance", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.92, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 426 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  bladeStroke(p, [-94, 34], [-24, -56], [42, 42], ease(u * 1.4), Math.max(0, u - 0.38), 22, C[0], C[1], C[2], fa);
  bladeStroke(p, [-42, -42], [28, 56], [94, -34], ease(Math.max(0, (u - 0.12) * 1.4)), Math.max(0, u - 0.44), 20, C[1], C[2], WHITE, fa);
  if (u > 0.34) {
    const e = ease((u - 0.34) / 0.66);
    shockRing(p, 0, 0, 16 + 62 * e, 12 + 40 * e, 5.5, C[1], fa);
    burst(p, 0, 0, e, C, fa, h, 1.25);
  }
}
