// Hand-drawn: the moonless sky: darkness swallows everything but the target's red edge, one cut, and the dark breaks like glass (Final Getsuga Tensho: Mugetsu).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Mugetsu", desc: "A black wave closes over the target leaving only a burning outline, a vertical cut opens in the dark, and the darkness cracks and falls away as ash.",
  tags: ["signature", "shadow", "slash", "ultimate", "one-shot"], size: [160, 100], origin: [80, 50], duration: 1.25, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 306 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.86, 1), grow = ease(u / 0.24), gone = ease((u - 0.56) / 0.2);
  if (gone < 1) {
    const rx = 46 * grow, ry = 42 * grow, a = 1 - gone;
    p.ellipse(0, -6, rx + 3, ry + 3, C[2], 0.9 * a); p.ellipse(0, -6, rx, ry, C[0], a);
    for (let i = 0; i < 18; i++) { const an = (i / 18) * 6.28 + t * 2, L = 5 + 9 * h(i + Math.floor(t * 12)); p.tri(Math.cos(an - 0.13) * rx, -6 + Math.sin(an - 0.13) * ry, Math.cos(an + 0.13) * rx, -6 + Math.sin(an + 0.13) * ry, Math.cos(an + 0.1) * (rx + L), -6 + Math.sin(an + 0.1) * (ry + L), i % 2 ? C[0] : C[1], a); }
    if (u > 0.16) { const b = ease((u - 0.16) / 0.1) * a; p.ring(0, -13, 12, 1.4, C[2], b); p.poly([[-17, 22], [-19, 0], [-9, -5], [9, -5], [19, 0], [17, 22], [16, 22], [17.6, 1], [8, -3.6], [-8, -3.6], [-17.6, 1], [-16, 22]], C[2], b); p.rect(-6, -15, 3, 1.4, WHITE, b); p.rect(3, -15, 3, 1.4, WHITE, b); }
  }
  const cut = easeIn((u - 0.42) / 0.07);
  if (cut > 0) { const k = fade(u, 0.54, 0.84), y0 = -46, y1 = -46 + 72 * cut; p.beam(3, y0, -3, y1, 13 * k + 1, C[2], k); p.beam(3, y0, -3, y1, 8 * k + 1, C[0], k); p.line(3, y0, -3, y1, WHITE, k); p.glowLine(3, y0, -3, y1, 22, C[3], 0.8 * k); }
  if (gone > 0) for (let i = 0; i < 26; i++) { const an = h(i) * 6.28, d = (14 + 30 * h(i + 9)) * (0.8 + 0.5 * gone), x = Math.cos(an) * d, y = -6 + Math.sin(an) * d * 0.85 + 16 * easeIn((u - 0.56) / 0.44), s = 2 + 4 * h(i + 3), r = an + t * 3, a = fa * fade(u, 0.66 + 0.2 * h(i + 7), 0.98); p.tri(x + Math.cos(r) * s, y + Math.sin(r) * s, x + Math.cos(r + 2.1) * s, y + Math.sin(r + 2.1) * s, x + Math.cos(r + 4.2) * s, y + Math.sin(r + 4.2) * s, C[i % 3 ? 0 : 1], a); p.dot(x + Math.cos(r) * s, y + Math.sin(r) * s, i % 2 ? C[3] : C[4], a); }
}
