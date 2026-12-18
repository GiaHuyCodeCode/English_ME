// Hand-drawn: a hex-tiled dome of shield, and a curse that crawls over its inner face like black ivy (Shield Prison / Curse Series).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Shield prison", desc: "Hexagon plates lock into a glowing dome around the target one ring at a time, a black curse vine creeps over it, the dome flashes and holds.", tags: ["signature", "shield", "dome", "curse", "one-shot"], size: [200, 150], origin: [100, 84], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 175 } };
function hex(p, x, y, r, c, a) { const pts = []; for (let i = 0; i < 6; i++) pts.push([x + Math.cos(i * 1.047) * r, y + Math.sin(i * 1.047) * r * 0.9]); p.polyline(pts.concat([pts[0]]), c, a); }
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.85, 1), R = 38;
  p.ellipse(0, 6, R, R * 0.35, C[1], 0.5 * fa);
  for (let ring = 0; ring < 4; ring++) { const k = ease(Math.min(1, Math.max(0, (u - ring * 0.1) / 0.2))); if (k <= 0) continue; const n = 5 + ring * 2, rr = R * (1 - ring * 0.2); for (let i = 0; i < n; i++) { const an = -3.14 + (i + 0.5) * 3.14 / n; hex(p, Math.cos(an) * rr, -4 + Math.sin(an) * rr * 0.9, 8 * k, ring % 2 ? C[2] : C[3], fa); if (ring === 0) p.disc(Math.cos(an) * rr, -4 + Math.sin(an) * rr * 0.9, 2.2, C[2], 0.5 * fa); } }
  p.arc(0, 4, R, 3, -3.14, 0, C[3], 0.9 * fa); p.glow(0, -10, R * 1.3, C[3], 0.2 * fa);
  const c = ease(Math.min(1, Math.max(0, (u - 0.45) / 0.4))); for (let j = 0; j < 3; j++) { let px = -30 + j * 30, py = 6; for (let i = 1; i <= 16 * c; i++) { const x = px + Math.sin(i * 1.1 + j) * 5, y = 6 - i * 3.2; p.beam(px, py, x, y, 2.2, C[0], 0.9 * fa); if (i % 4 === 0) p.tri(x, y, x + 6, y - 5, x + 2, y + 1, C[0], 0.9 * fa); px = x; py = y; } }
  if (u > 0.8) { const e = ease((u - 0.8) / 0.2); shockRing(p, 0, -4, R * (0.8 + 0.4 * e), R * 0.7 * (0.8 + 0.4 * e), 2.5, WHITE, (1 - e) * fa); p.glow(0, -4, R * 1.2, WHITE, 0.4 * (1 - e)); }
}
