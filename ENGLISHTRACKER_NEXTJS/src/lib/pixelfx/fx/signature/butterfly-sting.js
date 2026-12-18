// Hand-drawn: a purple butterfly dances to the target and a single needle-thin sting lands, wings quivering (Insect Breathing: Dance of the Butterfly: Caprice).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Butterfly sting", desc: "A paired-wing butterfly flutters in an arc towards the target, a long thin needle flashes out and the wings dissolve into scales.", tags: ["signature", "butterfly", "thrust", "poison", "directional", "one-shot"], size: [260, 110], origin: [14, 55], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 143, reach: 150 } };
function wings(p, x, y, s, C, a, ph) { const w = Math.abs(Math.sin(ph)) * 0.7 + 0.3; for (const sy of [-1, 1]) { p.poly([[x, y], [x - 4 * s, y + sy * 18 * s * w], [x - 14 * s, y + sy * 14 * s * w], [x - 8 * s, y + sy * 2 * s]], C[2], a); p.poly([[x, y], [x - 3 * s, y + sy * 12 * s * w], [x - 9 * s, y + sy * 9 * s * w]], C[3], a); p.poly([[x, y + sy * 1], [x + 9 * s, y + sy * 12 * s * w], [x + 1 * s, y + sy * 14 * s * w]], C[1], a); } p.beam(x - 6 * s, y, x + 6 * s, y, 2.5, C[0], a); }
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), X = o.reach - 6, f = ease(Math.min(1, u / 0.55)), x = 10 + f * (X - 40), y = -14 * Math.sin(f * 6.28);
  if (u < 0.62) { for (let i = 1; i < 8; i++) p.dot(x - i * 8, y + Math.sin(t * 14 - i) * 4, C[3], 0.6 * (1 - i / 8)); wings(p, x, y, 1, C, 1, t * 36); p.glow(x, y, 16, C[3], 0.4); }
  const s = (u - 0.45) / 0.3; if (s > 0) { const L = (X - x) * Math.min(1, s * 1.8); p.beam(x + 8, y, x + 8 + L, y * (1 - Math.min(1, s * 1.8)), 3.5, C[2], (1 - Math.max(0, s - 0.7)) * fa); p.beam(x + 8, y, x + 8 + L, y * (1 - Math.min(1, s * 1.8)), 1.5, WHITE, fa); }
  if (u > 0.7) { const e = ease((u - 0.7) / 0.3); burst(p, X, 0, e, C, fa, h, 0.9); for (let i = 0; i < 12; i++) { const an = h(i) * 6.28, d = 6 + 32 * e; p.tri(X + Math.cos(an) * d, Math.sin(an) * d, X + Math.cos(an) * d + 3, Math.sin(an) * d + 2, X + Math.cos(an) * d, Math.sin(an) * d + 4, C[3], (1 - e) * fa); } }
}
