// Hand-drawn: Raiden Shogun's Eye of Stormy Judgment opens above, then cleaves reality in two with a thick jagged violet-white lightning slash.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Musou slash",
  desc: "A glowing violet electro chakra ring opens and unleashes a reality-splitting diagonal lightning slash.",
  tags: ["signature", "lightning", "slash", "katana", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 308 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.3));
  p.glow(0, -4, 44 * k, C[0], 0.8 * fa);
  p.ring(0, -4, 38 * k, 6, C[0], 0.9 * fa);
  p.ring(0, -4, 38 * k, 3.5, C[1], fa);
  p.ring(0, -4, 24 * k, 2.5, C[2], 0.9 * fa);
  if (u > 0.22) {
    const e = ease((u - 0.22) / 0.78);
    bladeStroke(p, [-98, -48], [0, 0], [98, 48], Math.min(1, e * 1.55), Math.max(0, e - 0.45), 26, C[0], C[1], C[2], fa);
    p.beam(-96, -46, 96, 46, 6 * (1 - e * 0.3), WHITE, fa);
    shockRing(p, 0, 0, 18 + 56 * e, 12 + 36 * e, 5.5, C[1], fa);
    burst(p, 0, 0, e, C, fa, h, 1.3);
  }
}
