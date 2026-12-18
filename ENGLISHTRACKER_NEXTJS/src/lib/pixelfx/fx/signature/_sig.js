// Shared bits of the hand-drawn signature moves: the form's colour ramp, a seeded hash and easing.
import { fit, clamp } from "../../core/index.js";

/** Five-step ramp: dark, shadow, main, glow, white (the form's own colours come through the palette option). */
export const ramp = (o) => fit(o.palette, 5);
export const rnd = (seed) => (n) => {
  const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const ease = (u) => 1 - (1 - clamp(u)) * (1 - clamp(u));
export const easeIn = (u) => clamp(u) * clamp(u);
export const fade = (t, from, to) => 1 - clamp((t - from) / (to - from));
export const PAL5 = ["#1a1033", "#5b21b6", "#a855f7", "#e9d5ff", "#ffffff"];

/** Point on a quadratic curve a-b-c at s (0..1). */
export const bez = (a, b, c, s) => [(1 - s) * (1 - s) * a[0] + 2 * (1 - s) * s * b[0] + s * s * c[0], (1 - s) * (1 - s) * a[1] + 2 * (1 - s) * s * b[1] + s * s * c[1]];

/**
 * A blade-shaped stroke along a quadratic curve a-b-c: thin at both ends, fat in the middle, with a glow rim,
 * a coloured body and a white core. `head` (0..1) is how far the stroke has been drawn, `tail` where it has
 * been rubbed out from; `k` fades it. This is what makes a cut read as a blade, not a line.
 */
export function bladeStroke(p, a, b, c, head, tail, w, rim, body, core, k) {
  if (k <= 0.02 || head <= tail) return;
  const N = 16;
  let prev = bez(a, b, c, tail);
  for (let i = 1; i <= N; i++) {
    const s = tail + ((head - tail) * i) / N, q = bez(a, b, c, s), m = Math.sin(Math.PI * ((i - 0.5) / N));
    const ww = w * (0.25 + 0.75 * m);
    p.beam(prev[0], prev[1], q[0], q[1], ww + 3, rim, 0.55 * k);
    p.beam(prev[0], prev[1], q[0], q[1], ww, body, k);
    p.beam(prev[0], prev[1], q[0], q[1], Math.max(1, ww * 0.35), core, k);
    prev = q;
  }
}

/** An oni (demon) mask: two horns, a heavy brow, glowing eyes and a fanged grin. s is its half-width. */
export function oniFace(p, cx, cy, s, body, edge, eye, a) {
  if (a <= 0.02) return;
  p.tri(cx - s * 0.62, cy - s * 0.55, cx - s * 0.95, cy - s * 1.45, cx - s * 0.25, cy - s * 0.78, edge, a);
  p.tri(cx + s * 0.62, cy - s * 0.55, cx + s * 0.95, cy - s * 1.45, cx + s * 0.25, cy - s * 0.78, edge, a);
  p.ellipse(cx, cy, s, s * 0.92, body, a);
  p.poly([[cx - s * 0.92, cy - s * 0.42], [cx, cy - s * 0.18], [cx + s * 0.92, cy - s * 0.42], [cx + s * 0.92, cy - s * 0.62], [cx, cy - s * 0.4], [cx - s * 0.92, cy - s * 0.62]], edge, a);
  for (const sx of [-1, 1]) p.tri(cx + sx * s * 0.24, cy - s * 0.08, cx + sx * s * 0.68, cy - s * 0.3, cx + sx * s * 0.62, cy + s * 0.04, eye, a);
  p.rect(cx - s * 0.62, cy + s * 0.34, s * 1.24, s * 0.26, edge, a);
  for (let i = 0; i < 5; i++) { const x = cx - s * 0.52 + i * s * 0.26; p.tri(x, cy + s * 0.34, x + s * 0.11, cy + s * 0.62, x + s * 0.22, cy + s * 0.34, eye, a); }
}

/** An expanding flat ring (a shock on the floor or in the air): rx wide, ry tall. */
export function shockRing(p, x, y, rx, ry, w, c, a) {
  if (a <= 0.02) return;
  const N = Math.max(18, Math.floor(rx * 1.4));
  for (let i = 0; i < N; i++) { const an = (i / N) * 6.2832; p.beam(x + Math.cos(an) * rx, y + Math.sin(an) * ry, x + Math.cos(an) * rx, y + Math.sin(an) * ry, w, c, a); }
}
/** Rays from a centre: n tapered spikes between radii r0 and r1 (alternating long and short). */
export function rays(p, x, y, n, r0, r1, half, rot, c, a) {
  for (let i = 0; i < n; i++) { const an = rot + (i / n) * 6.2832, L = i % 2 ? r1 * 0.72 : r1; p.tri(x + Math.cos(an - half) * r0, y + Math.sin(an - half) * r0, x + Math.cos(an + half) * r0, y + Math.sin(an + half) * r0, x + Math.cos(an) * L, y + Math.sin(an) * L, c, a); }
}
/** A lightning path from (x0,y0) to (x1,y1) with a seeded zigzag; drawn up to `k` (0..1). */
export function bolt(p, x0, y0, x1, y1, k, amp, h, seed, c, core, a) {
  const N = 9; let px = x0, py = y0;
  for (let i = 1; i <= N * k; i++) {
    const s = Math.min(1, i / N), qx = x0 + (x1 - x0) * s + (i < N ? (h(seed + i) - 0.5) * amp : 0), qy = y0 + (y1 - y0) * s + (i < N ? (h(seed + i + 40) - 0.5) * amp : 0);
    p.beam(px, py, qx, qy, 3, c, 0.7 * a); p.line(px, py, qx, qy, core, a); px = qx; py = qy;
  }
  return [px, py];
}
