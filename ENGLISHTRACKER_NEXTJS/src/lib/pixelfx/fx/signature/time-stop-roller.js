// Procedural: Time Stop Roller — expanding time-stop inversion ring, frozen gold motes, then a heavy sky drop shockwave.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Time stop roller",
  desc: "A golden time-stop wave freezes the air before a colossal mass crashes down from the sky.",
  tags: ["signature", "time", "drop", "jojo", "one-shot"],
  size: [240, 160],
  origin: [120, 118],
  duration: 1.1,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 809 },
};

export function draw(p, t, o) {
  const C = ramp(o);
  const h = rnd(o.seed);
  const u = t / meta.duration;
  const fa = fade(u, 0.84, 1);

  if (u < 0.45) {
    const k = ease(u / 0.45);
    shockRing(p, 0, -24, 10 + 96 * k, 10 + 64 * k, 2.4, C[3], (1 - k * 0.3) * fa);
    for (let i = 0; i < 12; i++) {
      p.dot((h(i) - 0.5) * 120, -24 + (h(i + 8) - 0.5) * 70, WHITE, 0.85 * fa);
    }
  } else {
    const drop = ease(Math.min(1, (u - 0.45) / 0.25));
    const y = -82 + 82 * drop;
    p.rect(-24, y - 22, 48, 22, C[1], fa);
    p.rect(-22, y - 20, 44, 18, C[3], fa);
    p.rect(-18, y - 16, 36, 4, WHITE, 0.65 * fa);
    if (drop > 0.92) {
      const imp = (u - 0.68) / 0.32;
      shockRing(p, 0, 2, 18 + 72 * imp, 5 + 14 * imp, 2.2, C[3], (1 - imp) * fa);
      p.glow(0, 0, 32, C[2], 0.5 * (1 - imp) * fa);
    }
  }
}
