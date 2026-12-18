// Hand-drawn: a hundred fists in one second, each landing on a pressure point of the Big Dipper, and then silence before the burst (Hokuto Hyakuretsu Ken / You are already dead).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Hokuto hundred", desc: "Dozens of tiny fist flashes land across a body outline, then seven points of the Big Dipper glow and the body bursts from within.", tags: ["signature", "martial", "barrage", "constellation", "one-shot"], size: [200, 150], origin: [100, 80], duration: 1.15, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 209 } };
const DIP = [[-30, -22], [-18, -26], [-6, -20], [4, -12], [4, 2], [22, 6], [28, -8]];
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.86, 1);
  if (u < 0.5) for (let i = 0; i < 40; i++) { const st = i * 0.012, k = (u - st) / 0.06; if (k < 0 || k > 1) continue; const x = (h(i) - 0.5) * 40, y = (h(i + 3) - 0.5) * 60; p.disc(x - 14 * (1 - k), y, 4, C[3], 1 - k); p.disc(x, y, 3 * k + 1, WHITE, (1 - k)); p.beam(x - 26, y, x, y, 1.5, C[2], (1 - k) * 0.7); }
  const s = ease(Math.min(1, Math.max(0, (u - 0.48) / 0.25)));
  if (s > 0) { p.glow(0, 0, 40 * s, C[1], 0.3 * fa); for (let i = 0; i < DIP.length; i++) { if (i / 7 > s) continue; if (i) p.line(DIP[i - 1][0], DIP[i - 1][1], DIP[i][0], DIP[i][1], C[3], 0.8 * fa); } for (let i = 0; i < DIP.length; i++) { if (i / 7 > s) continue; p.glow(DIP[i][0], DIP[i][1], 8, C[3], 0.7 * fa); p.disc(DIP[i][0], DIP[i][1], 2.4, WHITE, fa); } }
  if (u > 0.8) { const e = ease((u - 0.8) / 0.2); burst(p, 0, 0, e, C, fa, h, 1.5); p.disc(0, 0, 36 * e, WHITE, (1 - e) * 0.5); }
}
