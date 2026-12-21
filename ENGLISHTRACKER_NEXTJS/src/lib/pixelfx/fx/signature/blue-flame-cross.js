// Okumura Rin: Satan's Blue Flame Cross — two intersecting blue-flame blade strokes form an exorcist cross on the target.
import { WHITE, hex } from "../../core/index.js";
import { rnd, ease, fade, bladeStroke, burst } from "./_sig.js";

export const meta = {
  name: "Blue flame cross",
  desc: "Kurikara unleashes two blazing cobalt-blue flame arcs that intersect into an exorcist cross.",
  tags: ["signature", "fire", "slash", "exorcist", "one-shot"],
  size: [220, 140],
  origin: [110, 76],
  duration: 0.85,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { seed: 204 },
};

const C = [hex("#082f49"), hex("#0284c7"), hex("#38bdf8"), hex("#bae6fd"), WHITE];

export function draw(p, t, o) {
  const h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  p.glow(0, 0, 44 * ease(Math.min(1, u / 0.25)), C[2], 0.55 * fa);

  const a1 = ease(Math.min(1, u / 0.28));
  const tail1 = Math.max(0, (u - 0.52) / 0.36);
  bladeStroke(p, [-56, -42], [0, -10], [56, 34], a1, tail1, 13, C[1], C[2], WHITE, fa);

  if (u > 0.2) {
    const a2 = ease(Math.min(1, (u - 0.2) / 0.26));
    const tail2 = Math.max(0, (u - 0.58) / 0.34);
    bladeStroke(p, [54, -44], [0, -8], [-54, 36], a2, tail2, 13, C[1], C[3], WHITE, fa);
  }

  for (let i = 0; i < 16; i++) {
    const ph = (u * 2.5 + h(i)) % 1;
    p.dot((h(i + 2) - 0.5) * 66, 18 - ph * 58, i % 3 ? C[3] : C[2], (1 - ph) * fa);
  }
  if (u > 0.36) burst(p, 0, -4, ease((u - 0.36) / 0.5), C, fa * 0.85, h, 1.05);
}
