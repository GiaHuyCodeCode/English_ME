// Hand-drawn: a swarm of thin cuts flashing across the target from every angle, ending in a big X (Starburst Stream, Oni Giri, Asura).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Slash barrage", desc: "Nine razor lines cross the target one after another, each leaving a white core in a coloured glow, then a final X cuts through.",
  tags: ["signature", "slash", "barrage", "impact", "one-shot"], size: [160, 120], origin: [80, 70], duration: 0.85, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 14 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), fa = fade(t, 0.7, 0.85);
  for (let i = 0; i < 9; i++) {
    const age = t - i * 0.06;
    if (age < 0 || age > 0.16) continue;
    const a = h(i) * 3.14, L = 34 + h(i + 5) * 26, k = (1 - age / 0.16) * fa, grow = Math.min(1, age / 0.04);
    const x0 = -Math.cos(a) * L * grow, y0 = -6 - Math.sin(a) * L * grow * 0.8, x1 = Math.cos(a) * L * grow, y1 = -6 + Math.sin(a) * L * grow * 0.8;
    p.glowLine(x0, y0, x1, y1, 7, C[3], 0.5 * k);
    p.beam(x0, y0, x1, y1, 3, C[2], k); p.line(x0, y0, x1, y1, WHITE, k);
  }
  if (t > 0.58) {
    const age = t - 0.58, k = (1 - age / 0.27) * fa, g = Math.min(1, age / 0.05);
    for (const s of [-1, 1]) { const y = s * 36 * g; p.glowLine(-40 * g, -6 - y, 40 * g, -6 + y, 9, C[3], 0.6 * k); p.beam(-40 * g, -6 - y, 40 * g, -6 + y, 4, C[3], k); p.line(-40 * g, -6 - y, 40 * g, -6 + y, WHITE, k); }
    p.glow(0, -6, 34, C[3], 0.5 * k);
  }
}
