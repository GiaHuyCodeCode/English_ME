// Hand-drawn: a fan of wooden arms opens in the sky and a rain of carved fists hammers the target into the ground (Sage Art: True Several Thousand Hands).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Thousand hands", desc: "Rings of wooden arms fan out overhead, then a dozen square fists fall one after another on the target and splinters fly.",
  tags: ["signature", "nature", "wood", "fist", "barrage", "ultimate", "one-shot"], size: [150, 100], origin: [75, 50], duration: 1.3, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 303 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.86, 1), open = ease(u / 0.26);
  const fist = (x, y, s, a) => { p.beam(x, y - s * 2.6, x, y - s * 0.6, s * 1.1, C[1], a); p.line(x - s * 0.3, y - s * 2.5, x - s * 0.3, y - s, C[2], a); p.rect(x - s, y - s, s * 2, s * 2, C[2], a); p.rect(x - s, y - s, s * 2, s * 0.5, C[3], a); for (let i = 0; i < 4; i++) p.rect(x - s + i * s * 0.5, y + s * 0.45, Math.max(1, s * 0.38), s * 0.55, i % 2 ? C[3] : C[1], a); };
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 13; i++) {
    const an = -Math.PI + (i / 12) * Math.PI, r = (24 + ring * 11) * open, x = Math.cos(an) * r * 1.45, y = -8 + Math.sin(an) * r * 0.92, a = open * fade(u, 0.7, 0.92) * (ring ? 0.7 : 1);
    p.line(Math.cos(an) * 12, -8 + Math.sin(an) * 7, x, y, C[1], a); p.disc(x, y, 2.6, ring ? C[1] : C[2], a); p.dot(x, y - 1, C[3], a);
  }
  p.glow(0, -8, 34 * open, C[3], 0.22 * fa);
  for (let i = 0; i < 11; i++) {
    const s = u - 0.24 - i * 0.045, last = i === 10, x = last ? 0 : (h(i) - 0.5) * 34, y1 = last ? 2 : -10 + h(i + 20) * 24;
    if (s < 0) continue;
    const k = Math.min(1, s / 0.09), a = fade(s, 0.12, 0.24) * fa;
    if (a > 0.02) fist(x, -62 + (y1 + 62) * easeIn(k), last ? 12 : 5.5, a);
    if (k >= 1) { const e = ease((s - 0.09) / 0.25), b = 1 - e, z = last ? 2.2 : 1; p.glow(x, y1 + 6, 16 * z, C[3], 0.6 * b); p.ring(x, y1 + 6, (4 + 14 * e) * z, 2, last ? WHITE : C[3], b); for (let j = 0; j < 5; j++) { const an = -h(i * 9 + j) * 3.14, d = (5 + 18 * e) * z; p.rect(x + Math.cos(an) * d, y1 + 6 + Math.sin(an) * d + 10 * e * e, 2, 1, j % 2 ? C[4] : C[2], b); } }
  }
}
