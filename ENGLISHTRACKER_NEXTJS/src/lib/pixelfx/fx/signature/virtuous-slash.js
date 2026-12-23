// Hand-drawn: 2B's Virtuous Contract & Treaty carve a razor-sharp monochromatic X-slash backed by Pod 042 laser & Black Box ring.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Virtuous slash", desc: "Twin YoRHa katanas carve a blazing X-slash framed by a Pod 042 laser beam and Black Box shock ring.", tags: ["signature", "katana", "scifi", "slash", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 415 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  const e = ease(Math.min(1, u * 1.45));
  bladeStroke(p, [-94, -52], [0, 0], [94, 52], e, Math.max(0, u - 0.38), 24, C[0], C[1], WHITE, fa);
  bladeStroke(p, [94, -52], [0, 0], [-94, 52], ease(Math.max(0, (u - 0.12) * 1.45)), Math.max(0, u - 0.44), 22, C[0], C[2], WHITE, fa);
  if (u > 0.25) {
    const b = ease((u - 0.25) / 0.75);
    p.beam(-92, 0, -92 + 184 * b, 0, 12, C[1], 0.9 * fa);
    p.beam(-92, 0, -92 + 184 * b, 0, 4, WHITE, fa);
    shockRing(p, 0, 0, 18 + 56 * b, 18 + 56 * b, 5.5, C[1], fa);
    burst(p, 0, 0, b, C, fa, h, 1.3);
  }
}
