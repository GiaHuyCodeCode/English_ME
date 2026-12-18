// Hand-drawn: a hex grid of nano-machines locks around the target, red circuit lines run through it, and a vertical blade of red light strikes (Nano Machine: Demonic Cult Art).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Nano circuit", desc: "A flickering hex lattice, circuit traces crawling at right angles, a red laser grid and a final column of red light.", tags: ["signature", "cyber", "grid", "laser", "one-shot"], size: [200, 150], origin: [100, 80], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 193 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), k = ease(Math.min(1, u / 0.35));
  for (let r = -2; r <= 2; r++) for (let c = -3; c <= 3; c++) { const x = c * 13 + (r % 2 ? 6 : 0), y = r * 12, d = Math.hypot(x, y); if (d > 42 * k) continue; const on = (Math.floor(t * 20 + c * 3 + r) % 4) !== 0, pts = []; for (let i = 0; i < 6; i++) pts.push([x + Math.cos(i * 1.047 + 0.52) * 6, y + Math.sin(i * 1.047 + 0.52) * 6]); p.polyline(pts.concat([pts[0]]), on ? C[3] : C[1], 0.8 * fa); }
  for (let j = 0; j < 6; j++) { let x = -50 + 20 * j, y = -40, c = 0; const len = ease(Math.min(1, Math.max(0, (u - 0.2 - j * 0.03) / 0.4))) * 12; for (let i = 0; i < len; i++) { const nx = x + (i % 2 ? 0 : (h(j + i) > 0.5 ? 5 : -5)), ny = y + (i % 2 ? 7 : 0); p.line(x, y, nx, ny, j % 2 ? C[2] : C[3], 0.9 * fa); x = nx; y = ny; } p.dot(x, y, WHITE, fa); }
  const s = ease(Math.min(1, Math.max(0, (u - 0.62) / 0.12))); if (s > 0) { p.beam(0, -90, 0, 20, 14 * (1 - Math.max(0, (u - 0.78) / 0.2)), C[2], 0.7 * fa); p.beam(0, -90, 0, 20, 5, WHITE, fa); burst(p, 0, 20, ease((u - 0.7) / 0.3), C, fa, h, 1.2); }
}
