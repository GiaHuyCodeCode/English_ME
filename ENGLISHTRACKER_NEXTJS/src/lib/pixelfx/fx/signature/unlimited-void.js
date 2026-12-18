// Hand-drawn: the arena is swallowed by a starless cosmos threaded with streaming light, a pale eye of the domain at its centre (Domain Expansion: Infinite Void).
import { WHITE, hex } from "../../core/index.js";
import { rnd, ease, fade } from "./_sig.js";

export const meta = {
  name: "Unlimited void", desc: "A black rift opens and swells; stars and blue-white information streak outward from the centre in every direction while concentric lattice rings pulse, then it snaps shut in a flash.",
  tags: ["signature", "domain", "void", "ultimate", "one-shot"], size: [240, 150], origin: [120, 76], duration: 1.4, loop: false, fps: 30, bg: "dark",
  options: { seed: 29 },
};

const V = [hex("#000008"), hex("#171a4d"), hex("#5b6cff"), hex("#b9c8ff"), hex("#ffffff")];

export function draw(p, t, o) {
  const h = rnd(o.seed), u = t / meta.duration, open = ease(Math.min(1, u / 0.3)), close = u > 0.86 ? (u - 0.86) / 0.14 : 0, k = 1 - close;
  const RX = 104 * open * (1 - close * 0.6), RY = 66 * open * (1 - close * 0.6);
  p.glow(0, 0, RX * 1.1, V[2], 0.35 * k);
  p.ellipse(0, 0, RX + 3, RY + 3, V[2], k * 0.8); p.ellipse(0, 0, RX, RY, V[0], k);
  if (open > 0.15) {
    for (let r = 1; r <= 4; r++) { const ph = (u * 1.4 + r * 0.25) % 1; const rx = RX * ph * 0.95, ry = RY * ph * 0.95; for (let a = 0; a < 6.28; a += 0.12) p.dot(Math.cos(a) * rx, Math.sin(a) * ry, V[2], (1 - ph) * 0.8 * k); }
    for (let i = 0; i < 46; i++) {
      const an = h(i) * 6.28, ph = (u * 2.1 + h(i + 30)) % 1, d0 = 6 + ph * 100 * open, d1 = d0 + 4 + 14 * ph;
      p.line(Math.cos(an) * d0 * 1.05, Math.sin(an) * d0 * 0.64, Math.cos(an) * d1 * 1.05, Math.sin(an) * d1 * 0.64, i % 4 ? V[3] : WHITE, Math.min(1, ph * 3) * (1 - ph * 0.4) * k);
    }
    for (let i = 0; i < 30; i++) p.dot((h(i + 70) - 0.5) * RX * 1.8, (h(i + 90) - 0.5) * RY * 1.8, V[4], (0.4 + 0.6 * Math.sin(t * 8 + i)) * k);
    const e = Math.min(1, (u - 0.18) / 0.2);
    if (e > 0) { p.ellipse(0, 0, 9 * e, 5 * e, V[4], k); p.ellipse(0, 0, 4 * e, 4 * e, V[0], k); p.glow(0, 0, 22 * e, WHITE, 0.6 * k); }
  }
  if (close > 0) { p.glow(0, 0, 30 + 90 * close, WHITE, 0.9 * (1 - close)); p.ring(0, 0, 10 + 110 * close, 3, V[3], 1 - close); }
}
