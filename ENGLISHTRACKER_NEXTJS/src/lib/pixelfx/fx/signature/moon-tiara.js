// Hand-drawn: a crescent-crowned tiara disc thrown like a boomerang, trailing sparkles, then a moon-lit burst of petals and stars (Moon Tiara Action, Moon Healing Escalation).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, PAL5 } from "./_sig.js";

export const meta = {
  name: "Moon tiara", desc: "A spinning gold tiara disc with a red gem and a crescent flies forward in a gentle arc leaving star trails, strikes the target and blooms into a crescent of light.",
  tags: ["signature", "disc", "moon", "projectile", "directional", "one-shot"], size: [260, 110], origin: [14, 55], duration: 0.85, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 71, reach: 150 },
};

function star(p, x, y, r, c, a) { p.tri(x - r * 0.3, y, x + r * 0.3, y, x, y - r, c, a); p.tri(x - r * 0.3, y, x + r * 0.3, y, x, y + r, c, a); p.tri(x, y - r * 0.3, x, y + r * 0.3, x - r, y, c, a); p.tri(x, y - r * 0.3, x, y + r * 0.3, x + r, y, c, a); }

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), X = o.reach - 8;
  const f = Math.min(1, u / 0.55), x = 6 + ease(f) * (X - 6), y = -16 * Math.sin(f * 3.14), spin = Math.cos(t * 26);
  if (u < 0.6) {
    for (let i = 1; i < 9; i++) { const ff = Math.max(0, f - i * 0.04), tx = 6 + ease(ff) * (X - 6), ty = -16 * Math.sin(ff * 3.14) + Math.sin(i * 1.7 + t * 20) * 4; star(p, tx, ty, 3.4 - i * 0.28, i % 2 ? C[3] : C[4], 1 - i / 10); }
    p.glow(x, y, 20, C[3], 0.5);
    p.ellipse(x, y, 16, 16 * Math.max(0.25, Math.abs(spin)), C[1], 1); p.ellipse(x, y, 13.6, 13.6 * Math.max(0.25, Math.abs(spin)), C[3], 1);
    p.arc(x, y - 6 * Math.abs(spin) * 0, 8, 3, -3.14, 0, C[4], 0.95); p.disc(x, y - 1, 2.6, C[1], 1); p.disc(x, y - 1, 1.6, C[2], 1);
  } else {
    const s = ease((u - 0.58) / 0.42), cx = X;
    p.glow(cx, 0, 20 + 30 * s, C[3], 0.7 * (1 - s));
    p.arc(cx, 0, 10 + 34 * s, 10 * (1 - s) + 2, -2.2, 2.2, (uu, v) => (v > 0.7 ? WHITE : C[3]), (1 - s) * fa); p.arc(cx - 3, 0, 8 + 30 * s, 9 * (1 - s) + 2, -2.2, 2.2, C[0], (1 - s) * 0.7 * fa);
    rays(p, cx, 0, 8, 6, 12 + 30 * s, 0.13, 0.4, C[3], (1 - s) * fa);
    for (let i = 0; i < 10; i++) { const an = h(i) * 6.28, d = 8 + 40 * s * (0.4 + h(i + 2)); star(p, cx + Math.cos(an) * d, Math.sin(an) * d * 0.8 - 8 * s, 2.6 + h(i + 5) * 2, i % 2 ? C[4] : C[3], (1 - s) * fa); }
  }
}
