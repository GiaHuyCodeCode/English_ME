// Hand-drawn: a dome of another world swallowing the arena: rim, spokes, rings and stars (Unlimited Void, Malevolent Shrine, Banshee).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Domain dome", desc: "A hemisphere opens over the target: a bright rim, slow spokes, rings travelling outwards and stars inside, then it shatters away.",
  tags: ["signature", "domain", "dome", "ground", "one-shot"], size: [290, 170], origin: [145, 140], duration: 1.6, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 8 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1), R = 8 + 118 * ease(u / 0.35);
  for (let y = -R; y <= 0; y++) for (let x = -R; x <= R; x++) {
    const d = Math.hypot(x, y);
    if (d > R) continue;
    const star = h(x * 7 + y * 13) > 0.985;
    if (d > R - 3) p.dot(x, y, d > R - 1.2 ? WHITE : C[3], fa);
    else if (star) p.dot(x, y, C[4], (0.5 + 0.5 * Math.sin(t * 8 + x)) * fa);
    else if ((x + y) % 2 === 0) p.dot(x, y, C[0], 0.62 * fa);
  }
  for (let k = 0; k < 4; k++) {
    const rr = ((t * 50 + k * R * 0.25) % R);
    p.arc(0, 0, rr, 1.2, Math.PI, Math.PI * 2, C[2], 0.5 * fa);
  }
  for (let s = 0; s < 9; s++) {
    const a = Math.PI + (s + 0.5) * (Math.PI / 9) + Math.sin(t * 1.5) * 0.05;
    p.line(Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a) * (R - 3), Math.sin(a) * (R - 3), C[2], 0.4 * fa);
  }
  p.arc(0, 0, R, 3, Math.PI, Math.PI * 2, C[3], 0.8 * fa);
  p.glow(0, -R * 0.2, R * 1.1, C[2], 0.25 * fa);
}
