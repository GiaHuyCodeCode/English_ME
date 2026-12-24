// Water and weather: sea creatures, strings of water, a curtain, a storm's eye, holy springs.
import { sig, seg, sOut, sIn, hold, at, oval, petal, flower, star, glint, wing, crescent, puff, body, seal, burst, bolt, bladeStroke, ease, fist, clamp, TAU, WHITE } from "./_kit.js";
const { sin, cos, PI, abs } = Math;
const jet = (p, x0, y0, x1, y1, w, C, a) => { p.beam(x0, y0, x1, y1, w + 2, C[1], a); p.beam(x0, y0, x1, y1, w, C[2], a); p.beam(x0, y0, x1, y1, w * 0.4, WHITE, a); };

export const tidalTrio = sig("Tidal Trio", "A jellyfish, a ray and a seahorse of living water dance round the target and dive in, one after another.", { tags: ["water", "summon"], d: 1.15 }, (p, u, C, h, fa) => {
  const pos = (i) => { const dive = sIn(u, 0.36 + i * 0.13, 0.5 + i * 0.13), an = u * 4 + i * 2.1; return [cos(an) * 46 * (1 - dive), (-26 + sin(an * 1.4) * 12) * (1 - dive), dive < 1 ? seg(u, 0, 0.12) : 0]; };
  let [x, y, a] = pos(0); if (a) { p.ellipse(x, y, 11, 8, C[2], a); p.rect(x - 11, y, 23, 5, C[2], a); crescent(p, x, y + 1, 9, -1.6, 2.5, C[3], WHITE, a); for (let i = 0; i < 5; i++) p.polyline([[x - 8 + i * 4, y + 5], [x - 9 + i * 4 + sin(u * 20 + i) * 2, y + 12], [x - 7 + i * 4 - sin(u * 20 + i) * 2, y + 19]], C[3], a); }
  [x, y, a] = pos(1); if (a) { const f = sin(u * 26) * 6; p.poly([[x + 12, y], [x, y - 14 - f], [x - 9, y], [x, y + 14 + f]], C[2], a); p.poly([[x + 12, y], [x + 2, y - 5], [x - 9, y], [x + 2, y + 5]], C[3], a); p.polyline([[x - 9, y], [x - 17, y + 3], [x - 26, y - 2]], C[3], a); p.dot(x + 7, y - 2, WHITE, a); }
  [x, y, a] = pos(2); if (a) { const q = body(p, (s) => [x + sin((1 - s) * 5) * 7 * (1 - s * 0.4), y + 16 - 28 * s], 7, C, a, 9); p.beam(q[0], q[1], q[0] + 9, q[1] + 3, 4, C[3], a); petal(p, x - 3, y + 2, PI - 0.3, 10, 4, C[3], a); p.dot(q[0] + 2, q[1], WHITE, a); }
  for (let i = 0; i < 3; i++) { const e = seg(u, 0.5 + i * 0.13, 0.78 + i * 0.13); if (e > 0 && e < 1) { for (let j = 0; j < 9; j++) { const an = -PI * (0.08 + j * 0.105), d = 10 + 30 * e; p.beam(...at(0, 8, an, d * 0.4), cos(an) * d, 8 + sin(an) * d + 26 * e * e, 3.4 * (1 - e) + 1, j % 2 ? C[3] : C[2], 1); } p.ring(0, 0, 5 + 26 * e, 2.4, C[4], 1 - e); p.disc(0, 0, 13 * (1 - e), C[3], 1); } }
});

export const harpOfWaters = sig("Harp of Waters", "Strings of water stretch from floor to sky; a hand runs across them and every note is a wave through the target.", { tags: ["water", "music"], d: 1.1 }, (p, u, C, h, fa) => {
  const pluck = seg(u, 0.26, 0.6) * 11; p.beam(-44, 26, -38, -60, 4, C[1], fa * seg(u, 0, 0.1)); const top = []; for (let i = 0; i <= 10; i++) top.push([-38 + i * 8.2, -60 + sin(i * 0.5) * 12 + i * 5.6]); p.polyline(top, C[3], fa * seg(u, 0, 0.1)); p.polyline(top.map(([x, y]) => [x, y - 2]), WHITE, fa * seg(u, 0, 0.1));
  for (let i = 0; i < 10; i++) { const g = sOut(u, i * 0.015, 0.16 + i * 0.015), x = -36 + i * 8, y0 = 26, y1 = 26 + (top[i][1] - 26) * g, k = clamp(pluck - i), v = k > 0 ? sin(u * 120 + i) * 6 * (1 - seg(u, 0.26 + i * 0.03, 0.62 + i * 0.03)) : 0; const m = (y0 + y1) / 2; p.beam(x, y0, x + v, m, 2.6, C[2], fa); p.beam(x + v, m, x, y1, 2.6, C[2], fa); p.line(x, y0, x + v, m, WHITE, fa); p.line(x + v, m, x, y1, WHITE, fa); if (k > 0 && k < 1) p.disc(x, m, 5, WHITE, 1); const q = seg(u, 0.28 + i * 0.03, 0.56 + i * 0.03); if (q > 0 && q < 1) oval(p, x, 0, 4 + 16 * q, 7 + 22 * q, C[4], 1 - q); }
  const e = sOut(u, 0.62, 1); if (u > 0.62) for (let k = 0; k < 3; k++) for (let i = 0; i < 16; i++) { const x = -48 + i * 6.4, y = -16 + k * 16 + sin(i * 0.9 + u * 18 + k) * 7 * (1 - e); p.beam(x, y, x + 6.4, -16 + k * 16 + sin((i + 1) * 0.9 + u * 18 + k) * 7 * (1 - e), 5 * (1 - e) + 1.4, k % 2 ? C[3] : C[2], fa); }
});

export const curtainCall = sig("Curtain Call", "Two curtains of water sweep in from the wings, fall shut on the target, and part on a crown of spray.", { tags: ["water", "stage", "ultimate"], d: 1.3 }, (p, u, C, h, fa) => {
  const shut = sOut(u, 0.04, 0.4), part = sOut(u, 0.58, 0.86), gap = 66 * (1 - shut) + 60 * part, a = seg(u, 0, 0.08) * fa;
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x0 = s * (gap + i * (9 - part * 5)), w = (10 - part * 5); if (abs(x0) > 104) continue; const sway = sin(u * 9 + i) * 2.4; p.poly([[x0, -58], [x0 + s * w, -58], [x0 + s * w + sway, 26], [x0 + sway, 26]], i % 2 ? C[1] : C[2], 0.86 * a); p.line(x0 + s * 2, -58, x0 + s * 2 + sway, 26, i % 2 ? C[2] : C[3], a); p.disc(x0 + s * w * 0.5 + sway, 26, 4, C[3], a); }
  if (a > 0) { for (let i = 0; i < 14; i++) p.disc(-78 + i * 12, -58, 7, C[1], a); p.beam(-84, -63, 84, -63, 3, C[3], a); }
  const e = seg(u, 0.56, 1); if (e > 0) { for (let i = 0; i < 9; i++) { const x = (i - 4) * 8 * (1 + e * 0.7), H = (24 + (i % 2) * 20) * sin(Math.min(1, e * 1.5) * PI * 0.62); p.poly([[x - 5, 25], [x, 25 - H], [x + 5, 25]], i % 2 ? C[3] : C[2], fa); p.disc(x, 22 - H - 5 * e, 3, WHITE, fa); } oval(p, 0, 25, 20 + 40 * e, 5 + 5 * e, WHITE, 1 - e); p.glow(0, 4, 40, C[3], 0.6 * (1 - e)); }
});

export const mirageCyclone = sig("Mirage Cyclone", "One cyclone splits into three, two of them only heat haze; the true one closes on the target from behind them.", { tags: ["wind", "water", "illusion"], d: 1.1 }, (p, u, C, h, fa) => {
  const funnel = (x, s, a, ghost) => { if (a <= 0.02) return; for (let i = 0; i < 13; i++) { const y = 25 - i * 6.4 * s, r = (4 + i * 2.3) * s, sw = sin(u * 10 + i * 0.5) * 4; if (ghost) { if (i % 2) oval(p, x + sw, y, r, r * 0.24, C[2], a, 16); } else { p.ellipse(x + sw, y, r, r * 0.26 + 1.5, i % 2 ? C[1] : C[2], a); const an = u * 30 + i; p.beam(x + sw + cos(an) * r, y + sin(an) * r * 0.24, x + sw + cos(an + 1) * r, y + sin(an + 1) * r * 0.24, 2.4, WHITE, a); } } };
  const sp = sOut(u, 0.08, 0.32), cl = sIn(u, 0.42, 0.58), g = sOut(u, 0, 0.16); funnel(-52 * sp * (1 - cl), 0.8 * g, hold(u, 0.08, 0.2, 0.5, 0.6), true); funnel(52 * sp * (1 - cl), 0.8 * g, hold(u, 0.08, 0.2, 0.5, 0.6), true); funnel(sin(u * 12) * 3, g * (0.75 + 0.3 * cl), fa, false);
  if (u > 0.56) { const e = sOut(u, 0.56, 1); for (let i = 0; i < 12; i++) { const an = i * 0.52 + e * 5, d = 16 + 34 * e; p.beam(cos(an) * d, sin(an) * d * 0.5, cos(an - 0.4) * d, sin(an - 0.4) * d * 0.5, 3 * (1 - e) + 1, C[3], fa); } p.disc(0, 0, 16 * (1 - e), WHITE, fa); }
});

export const monsoonEye = sig("Monsoon Eye", "Cloud wheels overhead until an eye opens in it; slanted rain and three bolts come down through the hole.", { tags: ["storm", "lightning", "ultimate"], d: 1.3 }, (p, u, C, h, fa) => {
  const g = sOut(u, 0, 0.3), open = sOut(u, 0.3, 0.48), y = -50; for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 10; i++) { const an = u * (5 - ring) + i * 0.628 + ring, r = (24 + ring * 17) * g; p.disc(cos(an) * r, y + sin(an) * r * 0.24, (11 - ring * 1.4) * g, ring === 0 ? C[2] : i % 2 ? C[1] : C[0], fa); }
  p.ellipse(0, y, 19 * open, 6 * open, WHITE, fa); oval(p, 0, y, 24 * open, 8 * open, C[3], fa); if (open > 0) p.poly([[-14 * open, y + 3], [14 * open, y + 3], [26, 25], [-26, 25]], C[3], 0.22 * open * fa);
  const rn = hold(u, 0.3, 0.4, 0.86, 1); if (rn > 0) for (let i = 0; i < 34; i++) { const k = (h(i) + u * 5) % 1, x = -52 + h(i + 40) * 118 - k * 18, yy = -40 + k * 64; p.line(x, yy, x - 3, yy + 10, i % 3 ? C[3] : C[4], rn); }
  [[0.44, -18], [0.56, 16], [0.66, 0]].forEach(([t0, x], i) => { const a = hold(u, t0, t0 + 0.02, t0 + 0.1, t0 + 0.2); if (a > 0) { bolt(p, x * 0.4, y + 2, x, 24, 1, 22, h, i * 9 + 2, C[2], WHITE, a); if (i === 2) { p.beam(0, y, 0, 24, 11, C[3], 0.6 * a); p.beam(0, y, 0, 24, 5, WHITE, a); } p.glow(x, 20, 24, C[3], a); } }); const e = seg(u, 0.66, 1); if (e > 0) burst(p, 0, 4, e, C, fa, h, 1);
});

export const fountainFan = sig("Fountain Fan", "A folding fan snaps open and spring water leaps off every rib in an arc that ends on the target.", { tags: ["water", "fan"], d: 1, fwd: true }, (p, u, C, h, fa, o) => {
  const X = o.reach, g = sOut(u, 0, 0.18), a = 1 - seg(u, 0.72, 0.86), N = 8; for (let i = 0; i < N; i++) { const a0 = -1.35 + (i / N) * 2.1 * g, a1 = -1.35 + ((i + 1) / N) * 2.1 * g; p.tri(4, 8, ...at(4, 8, a0, 27), ...at(4, 8, a1, 27), i % 2 ? C[2] : C[3], a); p.line(4, 8, ...at(4, 8, a0, 29), WHITE, a); }
  for (let j = 0; j < 5; j++) { const f = seg(u, 0.18 + j * 0.05, 0.46 + j * 0.05), tail = seg(u, 0.5 + j * 0.05, 0.78 + j * 0.05), H = 16 + j * 11, P = (s) => [20 + (X - 22) * s, -2 - H * sin(s * PI) + s * 6]; for (let i = 0; i < 16; i++) { const s0 = i / 16, s1 = (i + 1) / 16; if (s1 <= f && s0 >= tail) { p.beam(...P(s0), ...P(s1), 4.4, C[2], fa); p.beam(...P(s0), ...P(s1), 1.6, WHITE, fa); } } if (f > 0 && f < 1) p.disc(...P(f), 3.4, WHITE, 1); }
  const e = seg(u, 0.46, 1); if (e > 0) { for (let i = 0; i < 14; i++) { const k = (h(i) + u * 2.6) % 1, an = -PI * h(i + 6), d = 30 * k; p.disc(X + cos(an) * d, 6 + sin(an) * d + 20 * k * k, 2.8 * (1 - k) + 0.6, i % 3 ? C[3] : WHITE, fa); } p.disc(X, 2, 13 * sin(e * PI), C[3], fa); oval(p, X, 25, 30 * e, 5 * e, C[3], 1 - e); }
});

export const purifyingSpring = sig("Purifying Spring", "A round pool opens under the target; light climbs it in rings and the pale shapes hiding there float up and are gone.", { tags: ["holy", "water"], d: 1.15 }, (p, u, C, h, fa) => {
  const g = sOut(u, 0, 0.24); p.ellipse(0, 25, 42 * g, 9 * g, C[1], fa); p.ellipse(0, 25, 36 * g, 7 * g, C[2], fa); oval(p, 0, 25, 42 * g, 9 * g, WHITE, fa); star(p, 0, 25, 1, 0, WHITE, 0);
  for (let i = 0; i < 6; i++) { const k = seg(u, 0.18 + i * 0.09, 0.52 + i * 0.09); if (k <= 0 || k >= 1) continue; const y = 25 - 82 * k, r = 28 - 9 * k; oval(p, 0, y, r, r * 0.22, C[4], 1 - k); oval(p, 0, y + 1, r, r * 0.22, C[3], 1 - k); p.beam(-r, y, -r, y + 10, 2, C[3], (1 - k) * 0.7); p.beam(r, y, r, y + 10, 2, C[3], (1 - k) * 0.7); }
  const pil = hold(u, 0.34, 0.46, 0.8, 1); p.rect(-17, -66, 34, 92, C[3], 0.42 * pil); p.rect(-9, -66, 18, 92, WHITE, 0.6 * pil);
  for (let i = 0; i < 5; i++) { const k = seg(u, 0.4 + i * 0.08, 0.78 + i * 0.05), x = [-26, 21, -7, 31, -36][i] + sin(u * 9 + i) * 4, y = 16 - 66 * k; if (k > 0 && k < 1) { const a = 1 - k * k; p.disc(x, y, 6, WHITE, a); p.poly([[x - 6, y], [x + 6, y], [x + 4, y + 10], [x, y + 16], [x - 4, y + 10]], C[4], a); p.dot(x - 2, y, C[1], a); p.dot(x + 2, y, C[1], a); } }
});

export const lotusFist = sig("Lotus Fist", "A fist wrapped in a spring lotus comes straight across; the flower opens on impact and rinses everything white.", { tags: ["holy", "water", "fist"], d: 1, fwd: true }, (p, u, C, h, fa, o) => {
  const X = o.reach, f = sIn(u, 0.24, 0.44), x = 4 + (X - 18) * f, e = sOut(u, 0.44, 0.9); if (u < 0.5) { const g = sOut(u, 0, 0.22); for (let i = 0; i < 7; i++) petal(p, x - 12, 0, PI + (i - 3) * 0.32, (22 + f * 24) * g, 5, i % 2 ? C[2] : C[3], 1, WHITE); fist(p, x, 0, 13, 1, C, 1); p.glow(x + 4, 0, 26, C[3], 0.5); }
  if (u > 0.42) { const a = fa; for (let k = 0; k < 3; k++) for (let i = 0; i < 9 - k; i++) { const an = -PI + (i / (8 - k)) * PI; petal(p, X, 16, an, (50 - k * 13) * e, (9 - k) * e, [C[1], C[2], C[3]][k], a, C[4]); } p.disc(X, 6, 13 * (1 - seg(u, 0.5, 0.8)), WHITE, a); for (let i = 0; i < 10; i++) { const k = (h(i) + e) % 1; p.disc(X + (h(i + 4) - 0.5) * 74, 14 - 52 * k, 2, C[4], (1 - k) * a); } oval(p, X, 24, 44 * e, 7 * e, WHITE, a * (1 - e * 0.5)); }
});

export const waterballBarrage = sig("Waterball Barrage", "Water beads swell in a ring behind the hand and are thrown flat and fast, each bursting on the one before.", { tags: ["water", "projectile"], d: 0.95, fwd: true }, (p, u, C, h, fa, o) => {
  const X = o.reach; for (let i = 0; i < 7; i++) { const t0 = 0.2 + i * 0.065, f = seg(u, t0, t0 + 0.2), an = -PI / 2 + (i - 3) * 0.55, bx = 2 + cos(an) * 20, by = sin(an) * 22, r = (4 + (i % 3) * 1.6) * sOut(u, i * 0.02, 0.16 + i * 0.02); if (f < 1) { const x = bx + (X - bx) * f, y = by * (1 - f) + ((i % 3) - 1) * 8 * f; if (f > 0) p.beam(x - 22, y, x, y, r * 0.9, C[2], 0.6); p.disc(x, y, r, C[2], 1); p.disc(x - r * 0.3, y - r * 0.3, r * 0.5, WHITE, 1); } const e = seg(u, t0 + 0.2, t0 + 0.46); if (e > 0 && e < 1) { const y = ((i % 3) - 1) * 9; p.ring(X, y, 4 + 15 * e, 2.6 * (1 - e) + 0.8, i % 2 ? C[3] : C[4], 1); for (let j = 0; j < 7; j++) { const q = j * 0.9 + i, d = 6 + 20 * e; p.disc(X + cos(q) * d, y + sin(q) * d + 14 * e * e, 2.2 * (1 - e) + 0.5, C[3], 1); } p.disc(X, y, 9 * (1 - e), C[2], 1); } }
});

export const rainTempo = sig("Rain Tempo", "A weather staff beats time under a small black cloud: bolts fall left, right, and on the last beat straight down the middle.", { tags: ["storm", "lightning"], d: 1.2, seed: 1301 }, (p, u, C, h, fa) => {
  const beats = [[0.26, -30], [0.42, 30], [0.6, 0]], g = sOut(u, 0, 0.2), y = -52;
  // The staff swings between the beats like a baton, a pearl of weather at its tip.
  const swing = Math.sin(clamp((u - 0.18) / 0.42) * Math.PI * 3) * 0.75, sa = 1 - seg(u, 0.62, 0.74), tip = at(0, 24, -PI / 2 + swing, 40 * g);
  p.beam(0, 24, ...tip, 3.4, C[1], sa); p.line(0, 24, ...tip, C[4], sa); p.disc(...tip, 4.5, C[3], sa); p.ring(...tip, 7, 1, C[4], sa);
  for (const [x, dy, r] of [[-34, 4, 10], [34, 4, 11], [-18, -3, 14], [18, -4, 15], [0, -8, 17]]) { p.disc(x * g, y + dy, r * g, C[1], fa); p.disc(x * g, y + dy - 3, r * 0.72 * g, C[2], fa); }
  for (let i = 0; i < 22; i++) { const k = (h(i) + u * 4) % 1, x = -44 + h(i + 30) * 88; p.line(x, y + 12 + k * 58, x - 2, y + 19 + k * 58, i % 3 ? C[2] : C[4], g * fa * 0.9); }
  beats.forEach(([t0, x], i) => {
    const last = i === 2, a = hold(u, t0, t0 + 0.02, t0 + (last ? 0.16 : 0.08), t0 + (last ? 0.3 : 0.18)), e = seg(u, t0, t0 + 0.32);
    if (a > 0) { if (last) { p.beam(0, y, 0, 24, 15, C[2], a * 0.8); p.beam(0, y, 0, 24, 7, C[4], a); } bolt(p, x * 0.6, y + 8, x, 24, 1, last ? 26 : 16, h, i * 11 + 3, C[3], WHITE, a); p.glow(x, 18, last ? 34 : 20, C[3], a); }
    if (e > 0 && e < 1) for (let r = 0; r < (last ? 3 : 1); r++) oval(p, x, 25, (last ? 58 - r * 16 : 24) * ease(e), (last ? 10 - r * 3 : 4) * ease(e), r % 2 ? C[4] : C[3], 1 - e);
  });
});
