// Hand-drawn: a slab of iron far too big for a sword comes down in one overhead arc and the ground answers (Dragonslayer, Berserker Armor).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Dragon slayer", desc: "A huge slab blade lifts, then chops down in a heavy arc with a smeared edge; the floor splits, rubble leaps and an aura of rage pulses.",
  tags: ["signature", "slash", "heavy", "impact", "one-shot"], size: [210, 140], origin: [105, 78], duration: 0.9, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 19 },
};

function slab(p, px, py, ang, L, W, C, a) {
  const ca = Math.cos(ang), sa = Math.sin(ang), nx = -sa, ny = ca, pt = (d, w) => [px + ca * d + nx * w, py + sa * d + ny * w];
  p.poly([pt(0, -W * 0.5), pt(L, -W * 0.5), pt(L + W * 0.5, 0), pt(L, W * 0.5), pt(0, W * 0.5)], C[1], a);
  p.poly([pt(0, -W * 0.5), pt(L, -W * 0.5), pt(L + W * 0.5, 0), pt(0, 0)], C[2], a);
  p.poly([pt(6, -W * 0.28), pt(L - 6, -W * 0.28), pt(L - 6, W * 0.1), pt(6, W * 0.1)], C[3], a * 0.45);
  p.line(...pt(4, -W * 0.5), ...pt(L + W * 0.5, 0), WHITE, a);
  p.line(...pt(0, W * 0.5), ...pt(L, W * 0.5), C[0], a);
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  const px = -14, py = -34, up = -2.15, down = 0.95;
  const swing = u < 0.18 ? up + (u / 0.18) * 0.22 : up + 0.22 + (down - up - 0.22) * ease(Math.min(1, (u - 0.18) / 0.2));
  const L = 80, W = 28;
  if (u > 0.18 && u < 0.5) for (let i = 4; i >= 1; i--) slab(p, px, py, swing - i * 0.12, L, W * 0.7, [C[0], C[1], C[1], C[1]], 0.18 * (5 - i) * fa);
  if (u < 0.62) slab(p, px, py, swing, L, W, C, 1);
  const hit = (u - 0.38) / 0.62;
  if (hit > 0) {
    const s = ease(hit), X = 44, Y = 26;
    p.glow(X, Y, 30 + 30 * (1 - hit), C[3], 0.8 * (1 - hit));
    shockRing(p, X, Y + 10, 8 + 70 * s, 3 + 8 * s, 2, C[3], (1 - hit) * fa);
    for (let i = 0; i < 7; i++) { const x = X - 30 + i * 10, k = Math.min(1, s * 2); p.line(x, Y + 12, x + (h(i) - 0.5) * 14, Y + 12 + 18 * k * h(i + 3), C[0], fa); p.line(x + 1, Y + 12, x + 1 + (h(i) - 0.5) * 14, Y + 12 + 18 * k * h(i + 3), C[2], fa * 0.8); }
    for (let i = 0; i < 18; i++) { const a = -0.2 - h(i + 20) * 2.7, d = 8 + 62 * s * (0.35 + h(i + 30)), y = Y + Math.sin(a) * d + 30 * s * s * h(i); p.rect(X + Math.cos(a) * d, y, 3, 3, i % 3 ? C[2] : C[1], (1 - hit) * fa); }
    p.ring(X, Y - 10, 14 + 22 * s, 3, C[2], (1 - hit) * 0.7 * fa);
  }
}
