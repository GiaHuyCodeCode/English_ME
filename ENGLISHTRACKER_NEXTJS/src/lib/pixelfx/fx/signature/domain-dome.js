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
  // (fade is applied through each dot's alpha below)
  // Dark veil on a checkerboard, one scanline at a time (a half-width per row, no per-pixel distance test).
  for (let y = -Math.floor(R); y <= 0; y++) {
    const w = Math.floor(Math.sqrt(R * R - y * y)) - 3, x0 = -w + ((w + y) & 1);
    for (let x = x0; x <= w; x += 2) p.dot(x, y, C[0], 0.62 * fa);
  }
  // Rim: the outer three pixels of the arc.
  for (let a = Math.PI; a <= Math.PI * 2; a += 1 / R) { const cx = Math.cos(a), cy = Math.sin(a); p.dot(cx * R, cy * R, WHITE, fa); p.dot(cx * (R - 1.5), cy * (R - 1.5), C[3], fa); p.dot(cx * (R - 2.6), cy * (R - 2.6), C[3], fa); }
  // Stars: fixed spots in polar coordinates inside the dome.
  for (let i = 0; i < 44; i++) {
    const d = (0.12 + 0.8 * h(i)) * R, a = Math.PI + h(i + 50) * Math.PI;
    p.dot(Math.cos(a) * d, Math.sin(a) * d, C[4], 0.5 + 0.5 * Math.sin(t * 8 + i));
  }
  for (let k = 0; k < 4; k++) {
    const rr = ((t * 50 + k * R * 0.25) % R);
    p.arc(0, 0, rr, 1.2, Math.PI, Math.PI * 2, C[2], 0.5 * fa);
  }
  for (let s = 0; s < 9; s++) {
    const a = Math.PI + (s + 0.5) * (Math.PI / 9) + Math.sin(t * 1.5) * 0.05;
    p.line(Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a) * (R - 3), Math.sin(a) * (R - 3), C[2], 0.4 * fa);
  }
  p.glow(0, -R * 0.2, R * 1.1, C[2], 0.25 * fa);
}
