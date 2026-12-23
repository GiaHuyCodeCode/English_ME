// Hand-drawn: Kaguya/Madoka draws a giant glowing crescent bow and fires a piercing moonlight arrow trailing twin petal ribbons.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Moonlight arrow",
  desc: "A luminous crescent energy bow condenses and looses a thick piercing arrow of moonlight trailing ribbon streaks.",
  tags: ["signature", "bow", "arrow", "moon", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 306 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.32));
  bladeStroke(p, [-56, -54], [-86, 0], [-56, 54], k, 0, 13, C[0], C[1], C[2], fa);
  const pull = u < 0.35 ? -66 - 20 * k : -66;
  p.beam(-56, -50, pull, 0, 3, C[2], 0.85 * fa);
  p.beam(-56, 50, pull, 0, 3, C[2], 0.85 * fa);
  if (u > 0.28) {
    const e = ease((u - 0.28) / 0.72), tip = -60 + 166 * Math.min(1, e * 1.65);
    p.beam(-64, 0, tip, 0, 22 * (1 - e * 0.25), C[0], 0.85 * fa);
    p.beam(-64, 0, tip, 0, 14 * (1 - e * 0.25), C[1], fa);
    p.beam(-64, 0, tip, 0, 7 * (1 - e * 0.2), C[2], fa);
    p.beam(-64, 0, tip, 0, 3, WHITE, fa);
    p.tri(tip + 14, 0, tip - 10, -13, tip - 10, 13, C[1], fa);
    p.tri(tip + 10, 0, tip - 6, -7, tip - 6, 7, WHITE, fa);
    if (e > 0.28) burst(p, 56, 0, (e - 0.28) / 0.72, C, fa, h, 1.25);
  }
}
