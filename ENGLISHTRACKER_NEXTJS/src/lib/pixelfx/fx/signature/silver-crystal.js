// Hand-drawn: the Silver Crystal opens petal by petal and its light washes the target clean (Moon Healing Escalation).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Silver crystal", desc: "A cut gem glides onto the target, eight glass petals unfold around it, and a white star of light spreads until only sparkles are left.",
  tags: ["signature", "holy", "crystal", "flower", "ultimate", "one-shot"], size: [150, 100], origin: [75, 50], duration: 1.25, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 305 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), come = ease(u / 0.2), y = -30 * (1 - come);
  p.glow(0, y, 26 + 26 * ease((u - 0.45) / 0.2), C[3], 0.5 * fa);
  for (let ring = 1; ring >= 0; ring--) for (let i = 0; i < 8; i++) {
    const k = ease((u - 0.18 - i * 0.022 - ring * 0.08) / 0.2); if (k <= 0) continue;
    const an = (i / 8) * 6.2832 + ring * 0.3927 - 1.5708, L = (ring ? 34 : 23) * k, w = 0.24, m = L * 0.55, a = fa * (ring ? 0.75 : 1);
    const T = [Math.cos(an) * L, y + Math.sin(an) * L * 0.9], A = [Math.cos(an - w) * m, y + Math.sin(an - w) * m * 0.9], B = [Math.cos(an + w) * m, y + Math.sin(an + w) * m * 0.9];
    p.poly([[0, y], A, T], C[ring ? 1 : 2], a); p.poly([[0, y], B, T], C[ring ? 2 : 3], a); p.line(0, y, T[0], T[1], WHITE, a);
  }
  const s = 1 + 0.12 * Math.sin(t * 22);
  p.poly([[0, y - 11 * s], [8 * s, y - 3], [0, y + 11 * s], [-8 * s, y - 3]], C[3], come * fa); p.poly([[0, y - 11 * s], [8 * s, y - 3], [0, y]], WHITE, come * fa); p.line(-8 * s, y - 3, 8 * s, y - 3, C[2], come * fa);
  const e = (u - 0.52) / 0.4;
  if (e > 0) { const q = ease(e), b = 1 - q; p.disc(0, 0, 8 + 20 * q, WHITE, 0.9 * b); p.glow(0, 0, 60, WHITE, 0.9 * b); for (let i = 0; i < 4; i++) { const an = (i * Math.PI) / 2, L = 14 + 40 * q; p.tri(Math.cos(an + 1.57) * 4 * b, Math.sin(an + 1.57) * 4 * b, Math.cos(an - 1.57) * 4 * b, Math.sin(an - 1.57) * 4 * b, Math.cos(an) * L, Math.sin(an) * L * 0.8, WHITE, b); } p.ring(0, 0, 10 + 34 * q, 2, C[3], b); }
  for (let i = 0; i < 16; i++) { const k = (u * 1.6 + h(i)) % 1, an = h(i + 20) * 6.28, d = 12 + 34 * k, x = Math.cos(an) * d, yy = Math.sin(an) * d * 0.8, a = Math.sin(k * 3.14) * fa * come; p.dot(x, yy, WHITE, a); if (i % 3 === 0) { p.dot(x - 1, yy, C[3], a); p.dot(x + 1, yy, C[3], a); p.dot(x, yy - 1, C[3], a); p.dot(x, yy + 1, C[3], a); } }
}
