// Hand-drawn: one enormous fist streaking in and landing with a shock ring and cracks (Gomu Gomu Bazooka, Kong Gun, Detroit Smash, Serious Punch).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, PAL5 } from "./_sig.js";

export const meta = {  /* inflated Gear Fourth fist */
  name: "Gear fist", desc: "A building-sized fist rushes in under speed lines, stops on the target, and the ground and air ring out from it.",
  tags: ["signature", "fist", "punch", "impact", "one-shot"], size: [220, 130], origin: [110, 85], duration: 0.95, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 12 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), fa = fade(t, 0.75, 0.95), land = 0.3;
  const x = t < land ? -120 + easeIn(t / land) * 112 : -8 + Math.min(4, (t - land) * 14), y = -8;
  if (t < land + 0.15) {
    // the rubber arm: a coiled spring from the left edge to the fist, stretching as it goes
    const pts = []; for (let k = 0; k <= 16; k++) pts.push([-100 + k * ((x - 14) + 100) / 16, y + (k % 2 ? 7 : -7) * (1 - k / 22)]);
    p.polyline(pts, C[2], fa); p.polyline(pts.map(([a, b]) => [a, b + 1]), C[0], fa);
    for (let l = 0; l < 7; l++) p.line(x - 80, y + (l - 3) * 7, x - 18, y + (l - 3) * 7, C[3], 0.6 * fa);
    p.disc(x, y, 19, C[0], fa); p.disc(x, y, 17, C[1], fa); p.disc(x - 3, y - 4, 8, C[2], fa);
    for (let f = 0; f < 4; f++) { p.rect(x + 12, y - 12 + f * 6, 9, 5, C[0], fa); p.rect(x + 12, y - 11 + f * 6, 7, 3, C[3], fa); }
    p.rect(x - 12, y - 12, 26, 3, C[3], fa); p.rect(x - 10, y - 5, 20, 1, C[1], fa); p.rect(x - 14, y + 4, 6, 10, C[1], fa);
    p.glow(x, y, 46, C[3], 0.3 * fa);
  }
  if (t >= land) {
    const s = ease((t - land) / 0.45);
    const ra = s < 0.55 ? 1 : (1 - s) / 0.45; p.ring(14, y, 8 + 70 * s, 5, C[3], ra * fa); p.ring(14, y, 4 + 44 * s, 3, WHITE, ra * fa);
    for (let c = 0; c < 9; c++) { const a = c * 0.7 + h(c); p.line(Math.cos(a) * 14, y + Math.sin(a) * 14, Math.cos(a) * (14 + 52 * s), y + Math.sin(a) * (14 + 40 * s), C[4], (1 - s) * fa); }
    p.glow(14, y, 50 + 30 * s, C[3], 0.55 * (1 - s));
  }
}
