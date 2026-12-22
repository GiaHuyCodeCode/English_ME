// Hand-drawn: white clouds gather and a fist the size of an island presses down from the sky; the floor bounces like rubber (Gear Fifth: Bajrang Gun).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Bajrang gun", desc: "Curled clouds roll in at the top, a colossal white fist drops straight onto the target, sinks in for a beat, and the ground ripples outward like a drum skin.",
  tags: ["signature", "fist", "giant", "cloud", "ultimate", "one-shot"], size: [170, 130], origin: [85, 104], duration: 1.3, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 307, height: 24 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.86, 1), H = Math.max(18, Math.min(40, o.height)), top = -H - 46;
  const fall = easeIn((u - 0.26) / 0.13), hit = u >= 0.39, squash = hit ? Math.sin(Math.min(1, (u - 0.39) / 0.12) * Math.PI) : 0, lift = ease((u - 0.72) / 0.2);
  const R = 25, y = top - R + (-H + 6 - (top - R)) * fall - 50 * lift, a = u < 0.24 ? 0 : fa * (1 - lift * 0.6);
  if (a > 0) {
    p.beam(4, y - 60, 0, y - R * 0.5, 30, C[3], a); p.beam(-4, y - 60, -7, y - R * 0.5, 9, WHITE, a); p.line(18, y - 60, 14, y - R * 0.6, C[2], a);
    p.ellipse(0, y, R * (1 + 0.22 * squash) + 2, R * (1 - 0.24 * squash) + 2, C[2], a); p.ellipse(0, y, R * (1 + 0.22 * squash), R * (1 - 0.24 * squash), C[4], a);
    const w = 1 + 0.22 * squash, d = 1 - 0.24 * squash;
    for (let i = 0; i < 4; i++) { const x = (-19 + i * 12.6) * w, ky = y + R * 0.5 * d; p.beam(x, ky - 9, x, ky + 5 * d, 13.4, C[1], a); p.beam(x, ky - 9, x, ky + 5 * d, 11, C[3], a); p.beam(x - 1, ky - 9, x - 1, ky + 3 * d, 8, WHITE, a); p.arc(x, ky + 1, 5, 1.2, 0.5, 2.6, C[2], a); }
    p.beam(-20 * w, y - 7, 6 * w, y - 2, 11, C[1], a); p.beam(-20 * w, y - 7.5, 6 * w, y - 2.5, 8.6, WHITE, a); p.line(-2 * w, y - 7, 4 * w, y - 5.6, C[2], a);
    for (let i = 0; i < 3; i++) p.arc(9 * w, y - 15, 5 + i * 4, 1.3, 3.6, 5.6, C[2], a);
    if (!hit) for (let i = 0; i < 7; i++) p.line(-24 + i * 8, y - 52 - 10 * h(i), -24 + i * 8, y - 22, C[3], 0.7);
  }
  for (let i = 0; i < 11; i++) { const side = i % 2 ? 1 : -1, k = ease(u / 0.22), x = side * (70 - (52 - i * 4) * k), yy = top + 8 + 5 * h(i), r = 7 + 5 * h(i + 4), b = k * fade(u, 0.74, 0.95); p.disc(x, yy, r, C[3], b); p.disc(x - 1, yy - 2, r - 2, WHITE, b); p.arc(x, yy, r * 0.55, 1.2, 0.5, 4.4, C[2], b); }
  if (hit) { const e = (u - 0.39) / 0.5; p.glow(0, -6, 60, WHITE, 0.9 * Math.max(0, 1 - e * 1.6)); for (let j = 0; j < 3; j++) { const q = e - j * 0.13; if (q <= 0 || q >= 1) continue; const rx = 16 + 62 * ease(q); shockRing(p, 0, 0, rx, 3 + 5 * ease(q), 2.4, j ? C[3] : WHITE, (1 - q) * fa); } for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, d = 14 + 52 * ease(e) * (0.4 + h(i)), up = 24 * Math.sin(Math.min(1, e * 1.1) * 3.14) * h(i + 6); p.disc(s * d, -2 - up, 2.6 * (1 - e) + 0.6, i % 3 ? C[4] : C[2], (1 - e) * fa); } }
}
