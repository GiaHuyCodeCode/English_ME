// Hand-drawn: energy gathers into a huge sphere overhead, then drops on the target (Spirit Bomb, Tailed Beast Bomb, Genkidama).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Ki sphere", desc: "Streaks of light converge on a swelling, swirling sphere above the target, which falls and bursts in a ring.",
  tags: ["signature", "sphere", "ki", "sky", "one-shot"], size: [210, 200], origin: [105, 175], duration: 1.3, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 7 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), fa = fade(t, 1.05, 1.3);
  const grow = ease(t / 0.7), drop = easeIn((t - 0.7) / 0.28);
  const R = 4 + 24 * grow, cy = -125 + drop * 108;
  if (t < 1.0) {
    for (let i = 0; i < 16; i++) {
      const a = h(i) * 6.28, ph = (t * 1.6 + h(i + 4)) % 1, d = 90 * (1 - ph) + R;
      p.line(Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, Math.cos(a) * (d - 8), cy + Math.sin(a) * (d - 8) * 0.8, i % 2 ? C[4] : C[3], ph * 0.9);
    }
    p.glow(0, cy, R * 2.2, C[3], 0.4);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const d = Math.hypot(x, y) / R;
      if (d > 1) continue;
      const a = Math.atan2(y, x) + d * 4 - t * 9, band = Math.sin(a * 3) > 0.2;
      p.px(x, cy + y, d > 0.9 ? C[4] : d < 0.35 ? WHITE : band ? C[3] : C[2]);
    }
  }
  if (t > 0.98) {
    const s = ease((t - 0.98) / 0.3);
    p.ring(0, -10, 6 + 70 * s, 4, C[3], (1 - s) * fa);
    p.ring(0, -10, 3 + 40 * s, 3, WHITE, (1 - s) * fa);
    p.glow(0, -14, 40 + 40 * s, C[3], 0.6 * (1 - s) * fa);
  }
}
