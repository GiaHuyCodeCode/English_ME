// Procedural: Fourth Wall Shatter — glowing manuscript/constellation shards & glass fracture lines.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Fourth wall shatter",
  desc: "Reality cracks like a glass wall while glowing story pages and starlight burst outward.",
  tags: ["signature", "constellation", "manhwa", "shatter", "one-shot"],
  size: [240, 150],
  origin: [120, 75],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 617 },
};

export function draw(p, t, o) {
  const C = ramp(o);
  const h = rnd(o.seed);
  const u = t / meta.duration;
  const fa = fade(u, 0.82, 1);
  const crack = ease(Math.min(1, u / 0.28));

  shockRing(p, 0, 0, 16 + 76 * crack, 12 + 56 * crack, 1.5, C[3], 0.8 * fa);
  for (let s = 0; s < 10; s++) {
    const ang = (s / 10) * Math.PI * 2 + (h(s) - 0.5) * 0.25;
    const len = (28 + h(s + 10) * 58) * crack;
    p.line(0, 0, Math.cos(ang) * len, Math.sin(ang) * len, s % 2 ? WHITE : C[3], 0.9 * fa);
  }

  for (let i = 0; i < 14; i++) {
    const ph = Math.max(0, (u - 0.18) / 0.82);
    if (ph <= 0) continue;
    const ang = h(i * 4) * Math.PI * 2;
    const dist = (10 + h(i * 4 + 1) * 75) * ease(ph);
    const x = Math.cos(ang) * dist;
    const y = Math.sin(ang) * dist * 0.72 - ph * 10;
    const w = 3 + (i % 3);
    p.rect(x, y, w, w + 1, i % 3 === 0 ? WHITE : C[3], (1 - ph * 0.6) * fa);
    p.glow(x + 1, y + 1, 6, C[2], 0.35 * (1 - ph) * fa);
  }
}
