// Hand-drawn: a three-pronged kunai flies ahead, plants, and the hero is there in a yellow flash before it has landed (Flying Thunder God, Flying Raijin Slash).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, PAL5 } from "./_sig.js";

export const meta = {
  name: "Flying raijin", desc: "A tri-bladed kunai with a paper seal arcs to the target and sticks, seal-script rings spin round it, and a yellow streak lands a cut where it stands.",
  tags: ["signature", "kunai", "teleport", "directional", "one-shot"], size: [260, 100], origin: [14, 50], duration: 0.85, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 53, reach: 150 },
};

function kunai(p, x, y, rot, s, C, a) {
  const ca = Math.cos(rot), sa = Math.sin(rot), pt = (d, w) => [x + ca * d - sa * w, y + sa * d + ca * w];
  p.poly([pt(-9 * s, -3 * s), pt(0, 0), pt(-9 * s, 3 * s), pt(-14 * s, 0)], C[3], a); p.poly([pt(2 * s, 0), pt(-4 * s, -5 * s), pt(-4 * s, 5 * s)], C[4], a);
  p.line(...pt(-10 * s, 0), ...pt(-19 * s, 0), C[1], a); p.ring(...pt(-20 * s, 0), 3 * s, 1, C[3], a);
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), X = o.reach - 8;
  const fly = ease(Math.min(1, u / 0.3)), kx = 8 + fly * (X - 8), ky = -22 * Math.sin(fly * 3.14);
  if (u < 0.34) { for (let i = 1; i < 6; i++) p.dot(kx - i * 7, -22 * Math.sin(Math.max(0, fly - i * 0.05) * 3.14), C[3], 1 - i / 6); kunai(p, kx, ky, 0.3 * (1 - fly) - 0.2 * Math.cos(fly * 3.14), 1.7, C, 1); }
  else { kunai(p, X, 0, -1.57, 1.8, C, fa); }
  const s = (u - 0.3) / 0.7;
  if (s > 0) {
    p.ring(X, 4, 16 * ease(Math.min(1, s * 3)), 1.5, C[3], 0.8 * fa); p.ring(X, 4, 24 * ease(Math.min(1, s * 3)), 1, C[2], 0.6 * fa);
    for (let i = 0; i < 10; i++) { const an = i * 0.628 + s * 6; p.dot(X + Math.cos(an) * 20, 4 + Math.sin(an) * 20, C[4], 0.9 * fa); }
  }
  if (u > 0.4 && u < 0.8) {
    const k = (u - 0.4) / 0.4, hx = 10 + (X - 18) * ease(Math.min(1, k * 2.5));
    p.beam(8, 0, hx, 0, 7 * (1 - k) + 1, C[3], (1 - k) * fa); p.line(8, 0, hx, 0, WHITE, 1 - k);
    if (k > 0.35) { const e = (k - 0.35) / 0.65; p.beam(X - 20 * e, 16 * e, X + 20 * e, -16 * e, 4 * (1 - e) + 1, WHITE, 1 - e); p.glow(X, 0, 18 + 22 * e, C[3], 0.7 * (1 - e)); rays(p, X, 0, 6, 4, 14 + 26 * e, 0.2, 0.5, C[3], (1 - e) * fa); }
  }
}
