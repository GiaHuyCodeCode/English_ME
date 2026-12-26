// Batch 7 (heroes 91-105): own pictures for the blows that still shared one drawing and for the last shared ultimate payoffs.
// Drawn around the point of contact; the hero's hand is at about x = -80 and the floor is y = 25.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, W, F, move, pictures, star, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN } from "./_lead.js";
import { d, shock, burst } from "./std-d3-kit.js";

const fade = (fn, x = 0.8, y = 0.96) => F(1 - s(x, y), fn);
const ringOf = (n, r, fn, rot = 0, flat = 1) => { for (let i = 0; i < n; i++) { const an = rot + (i * TAU) / n; fn(cos(an) * r, sin(an) * r * flat, i, an); } };
const dim = (r = 80) => hush(up(0, 0.06, 0.6, 0.88), r);
const fly = (t0, t1, x0, y0, x1, y1) => { const f = si(t0, t1); return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, f]; };
const Z = (x0, y0, x1, y1, amp, seed, c, w = 4.4) => { let px = x0, py = y0; for (let i = 1; i <= 6; i++) { const k = i / 6, j = i < 6 ? (h(seed * 7 + i) - 0.5) * amp : 0, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + j; B(px, py, x, y, w, c); L(px, py, x, y, WHITE); px = x; py = y; } };
const frame = (pts, w, c) => pts.forEach((q, i) => B(...q, ...pts[(i + 1) % pts.length], w, c));
const horn = (x, y, k, an = 0, c = X.bone) => W(x, y, k, an, () => { P([[-7, 6], [-2, -12], [6, -24], [5, -8], [7, 6]], X.black); P([[-5, 5], [-1, -11], [4.6, -20], [3, -8], [5, 5]], c); });

// ---- Chung Myung: a plum tree grows wherever the sword has passed
const blossom = (x, y, r) => { if (r < 1.5) return; for (let i = 0; i < 5; i++) { const an = (i * TAU) / 5 - PI / 2; D(x + cos(an) * r * 0.62, y + sin(an) * r * 0.62, r * 0.55, i % 2 ? X.pink : X.red); } D(x, y, r * 0.32, X.gold); };
const petals = (x, y, n, rad, k, rot = 0) => { for (let i = 0; i < n; i++) { const an = rot + i * 2.4, r = rad * (0.25 + 0.75 * h(i + 3)) * k, a0 = an + u * 9; P([at(x + cos(an) * r, y + sin(an) * r * 0.7, a0, 4.6), at(x + cos(an) * r, y + sin(an) * r * 0.7, a0 + 2.3, 2.6), at(x + cos(an) * r, y + sin(an) * r * 0.7, a0 - 2.3, 2.6)], i % 3 ? X.pink : X.red); } };
const jian = (x, y, k, an) => W(x, y, k, an, () => { P([[34, 0], [26, -3.4], [-6, -3.4], [-6, 3.4], [26, 3.4]], X.black); P([[31, 0], [25, -2], [-5, -2], [-5, 2], [25, 2]], X.steel); L(-4, 0, 28, 0, WHITE); B(-7, -7, -7, 7, 3.4, X.gold); B(-8, 0, -18, 0, 4, X.black); swath((q) => [-18 - 16 * q, 9 * q + 3 * sin(q * 9 + u * 20)], 3.4, 0, 1, X.red, X.pink, X.wine, 8); });
const branch = (pts, k, w = 7) => { const n = (pts.length - 1) * min(1, k); for (let i = 0; i < n; i++) { const t = min(1, n - i), [x0, y0] = pts[i], [x1, y1] = pts[i + 1], x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; B(x0, y0, x, y, w * (1 - i * 0.16) + 2, X.black); B(x0, y0, x, y, w * (1 - i * 0.16), X.brown); if (t === 1) blossom(x1, y1 - 2, 8 * so(0.12 + i * 0.05, 0.3 + i * 0.05)); } };
const peaks = () => fade(() => { const g = so(0, 0.14); for (const [x, ht, w] of [[-34, 62, 28], [30, 78, 30], [0, 46, 34]]) { P([[x - w, 25], [x - 6, 25 - ht * g], [x + 2, 25 - ht * g * 0.86], [x + w, 25]], X.wine); P([[x - 10, 25 - ht * g * 0.86], [x - 6, 25 - ht * g], [x + 2, 25 - ht * g * 0.86], [x - 3, 25 - ht * g * 0.8]], WHITE); } }, 0.6, 0.86);
const qiThrust = d(
  () => { const [x, y, f] = fly(0.04, IN, -92, -10, -10, -8); fade(() => { swath((k) => [-86 + (x + 92) * k * 1.3, y + 9 * sin(k * 16 - u * 30) * (1 - k * 0.6)], 6, 0, f, X.pink, WHITE, X.wine, 18); jian(x, y, 1.1, 0); }, 0.5, 0.7); contact(IN, 4, -8, 11); if (u > IN) fade(() => { const g = so(IN, IN + 0.18); B(-20, -8, 8 + 46 * g, -8, 5, X.pink); L(-20, -8, 8 + 46 * g, -8, WHITE); for (let i = 0; i < 4; i++) blossom(12 + i * 14 * g, -8 + (i % 2 ? -10 : 9), 8 * g); }, 0.62, 0.86); },
  () => { dim(78); shock(IN, 0, -8, 50, X.pink, 4); },
);
const petalStorm = d(
  () => { const g = so(0, IN); fade(() => { for (let i = 0; i < 34; i++) { const k = i / 34, an = u * 16 + i * 1.7, r = (14 + 34 * k) * g, x = cos(an) * r, y = 22 - k * 70 * g + sin(an) * r * 0.24; if (sin(an) > -0.2) { if (i % 6) P([at(x, y, an, 5), at(x, y, an + 2.3, 3), at(x, y, an - 2.3, 3)], i % 2 ? X.pink : X.red); else blossom(x, y, 7.5); } } jian(-52 + 40 * si(0, IN), 4, 0.9, -0.5 + u * 5); }, 0.6, 0.86); contact(IN, 0, -10, 10); },
  () => { dim(84); fade(() => { for (let j = 0; j < 4; j++) { const r = 18 + j * 11; for (let i = 0; i < 14; i++) { const an = u * 16 + j + (i * TAU) / 28 + PI; L(cos(an) * r, 18 - j * 18 + sin(an) * r * 0.24, cos(an + 0.2) * r, 18 - j * 18 + sin(an + 0.2) * r * 0.24, X.pink); } } }, 0.55, 0.8); },
);
const plumTree = d(
  () => { fade(() => { jian(-54 + 44 * so(0, IN), 18 - 40 * so(0.02, IN), 1, -0.6 - 0.5 * so(0.1, IN + 0.1)); const g = so(0.06, IN + 0.14); branch([[-20, 25], [-14, 2], [-24, -18], [-14, -38]], g); branch([[-14, 2], [10, -12], [28, -34], [46, -38]], g, 5.4); branch([[-24, -18], [-44, -30], [-52, -48]], g, 4); petals(0, -16, 14, 60, so(IN, 0.7)); }, 0.66, 0.9); contact(IN, 0, -8, 10); },
  () => { dim(88); peaks(); },
);

// ---- Cheon Yeo-woon: the nanomachines build the weapon, then it strikes
const hex = (x, y, r, c, rim = X.ice) => { const pts = [0, 1, 2, 3, 4, 5].map((i) => at(x, y, (i * TAU) / 6, r)); P(pts, c); frame(pts, 1.2, rim); };
const swarm = (to, g) => to.forEach(([x, y], i) => { const k = 1 - so(i * 0.004, g), an = h(i) * TAU; hex(x + cos(an) * 60 * k, y + sin(an) * 44 * k, 4.6, i % 3 ? C[1] : X.purple); });
const BLADE = [[-44, -8], [-36, -8], [-28, -8], [-28, -16], [-28, 0], [-19, -8], [-10, -8], [-1, -8], [8, -8], [17, -8], [25, -8], [-19, -13], [-10, -13], [-1, -13], [8, -12]];
const nanoBlade = d(
  () => { const swing = so(IN - 0.06, IN + 0.08); fade(() => W(-30, -8, 1.2, -1.3 + 1.5 * swing, () => W(30, 8, 1, 0, () => { swarm(BLADE, IN - 0.08); const g = s(IN - 0.12, IN - 0.02); if (g > 0) F(g, () => { P([[34, -8], [22, -15], [-20, -13], [-20, -5], [24, -5]], X.purple); L(-20, -9, 30, -9, X.ice); }); })), 0.56, 0.78); if (swing > 0) fade(() => swath((k) => at(-30, -8, -1.2 + 1.6 * k, 62), 9, 0, swing, X.purple, X.ice, X.black), 0.36, 0.56); contact(IN + 0.06, 4, -6, 11); thrown(IN, 12, 0, 3.4, 70, (x, y, i) => hex(x, y, 3.4, i % 2 ? C[1] : X.purple), { y: -8, fall: 40 }); },
  () => { dim(80); shock(IN + 0.06, 0, -8, 52, X.ice, 4); },
);
const nanoArmor = d(
  () => { const [x, y, f] = fly(0.14, IN + 0.04, -52, -8, -12, -8); fade(() => { swath((k) => [-86 + (x + 76) * k, y], 9, 0, 1, C[1], X.ice, X.black, 8); W(x, y, 1.25, 0, () => { swarm([[-8, -9], [0, -10], [8, -9], [-9, 0], [0, 0], [9, 0], [-8, 9], [0, 10], [8, 9], [15, -5], [15, 5], [-17, -4], [-17, 4]], 0.14); }); }, 0.6, 0.82); contact(IN + 0.04, 0, -8, 13); if (u > IN + 0.04) fade(() => { const g = so(IN + 0.04, IN + 0.24); ringOf(6, 16 + 34 * g, (x0, y0, i) => hex(x0, -8 + y0, 8 * (1 - g) + 3, i % 2 ? C[1] : X.purple)); }, 0.5, 0.75); },
  () => { dim(80); shock(IN + 0.06, 0, -8, 58, X.purple, 6); scar(IN, -30, 34, 3); },
);

// ---- Kenshiro: one finger, the points light in order, and the burst comes late
const DOTS = [[-9, -26], [8, -22], [-2, -13], [10, -4], [-10, 0], [1, 8], [-6, 16]];
const points = (t0, dt = 0.035) => DOTS.forEach(([x, y], i) => { const t = t0 + i * dt; if (u < t) return; if (i) { const [px, py] = DOTS[i - 1]; L(px, py, x, y, X.gold); } D(x, y, 4.2, X.black); D(x, y, 3, X.red); D(x, y, 1.4, u - t < 0.05 ? WHITE : X.gold); if (u - t < 0.1) O(x, y, 3 + (u - t) * 70, 1.2, X.gold); });
const pointer = (x, y, k) => W(x, y, k, 0, () => { B(-40, 0, -14, 0, 15, X.black); B(-40, 0, -14, 0, 11, X.wine); D(-10, 1, 10, X.black); D(-10, 1, 8, X.skin); B(-8, -4, 14, -4, 7.4, X.black); B(-8, -4, 13, -4, 4.6, X.skin); for (let i = 0; i < 3; i++) B(-9, 1 + i * 4, -1, 1 + i * 4, 3.6, i % 2 ? X.skin : X.bone); });
const finger = d(
  () => { const [x, , f] = fly(0.02, IN, -70, -13, -24, -13); fade(() => pointer(x, -13, 1.15), 0.52, 0.72); contact(IN, -8, -18, 8); fade(() => points(IN), 0.7, 0.94); },
  () => { dim(74); },
);
const swell = d(
  () => { fade(() => points(0.04, 0.02), 0.5, 0.56); const g = so(IN, 0.52); if (u < 0.52) { for (let i = 0; i < 6; i++) { const k = (u * 3 + i / 6) % 1; O(DOTS[i][0], DOTS[i][1], (4 + 8 * g) * (0.5 + k), 1.6, X.red, 1 - k); } O(0, -8, 14 + 24 * g + 2 * sin(u * 60), 3, X.red, g); O(0, -8, 10 + 20 * g, 1.4, X.gold, g); } contact(0.52, 0, -8, 18); burst(0.52, 0, -8, 64, 14, X.red, 5); thrown(0.52, 14, 0, TAU, 66, (x, y, i) => D(x, y, 3.2, i % 2 ? X.red : X.wine), { y: -8, fall: 40 }); },
  () => { dim(84); shock(0.52, 0, -8, 70, X.red, 6); },
);

// ---- Desir Arman: the enemy's circle is scanned, turned backwards and broken
const circleAt = (x, y, r, rot, c, c2 = c) => { if (r < 4) return; O(x, y, r, 2.4, c); O(x, y, r * 0.7, 1.4, c2); for (const step of [0, 1]) frame([0, 1, 2].map((i) => at(x, y, rot + step * PI / 3 + (i * TAU) / 3, r * 0.7)), 1.2, c); ringOf(8, r * 0.85, (dx, dy) => R(x + dx - 1.6, y + dy - 1.6, 3.2, 3.2, c2), rot * 2); };
const reverse = d(
  () => { const turned = s(IN, IN + 0.14), broke = s(IN + 0.16, IN + 0.18); if (broke < 1) { circleAt(0, -10, 32 * so(0, 0.1), turned > 0 ? -u * 14 : u * 5, turned > 0 ? X.ice : X.red, turned > 0 ? X.purple : X.wine); if (turned < 1) fade(() => { for (let i = -3; i <= 3; i++) { L(i * 10, -44, i * 10, 24, X.ice); L(-34, -10 + i * 10, 34, -10 + i * 10, X.ice); } L(-34, -44 + 68 * s(0.02, IN), 34, -44 + 68 * s(0.02, IN), WHITE); }, 0.2, 0.32); } contact(IN + 0.17, 0, -10, 13); thrown(IN + 0.17, 16, 0, TAU, 62, (x, y, i, k) => W(x, y, 1, i + k * 9, () => P([[-6, 3], [0, -6], [7, 2]], i % 2 ? X.ice : X.purple)), { y: -10, fall: 40 }); },
  () => { dim(80); shock(IN + 0.17, 0, -10, 56, X.ice, 4); },
);
const fiveRings = d(
  () => { fade(() => { [0, 1, 2, 3, 4].forEach((i) => { const g = so(i * 0.035, i * 0.035 + 0.09), x = -62 + i * 15, r = 12 + i * 4; if (g > 0) { for (let j = 0; j < 20; j++) { const a0 = (j * TAU) / 20 + u * (i % 2 ? 7 : -7), a1 = a0 + TAU / 26; B(x + cos(a0) * r * 0.34 * g, -8 + sin(a0) * r * g, x + cos(a1) * r * 0.34 * g, -8 + sin(a1) * r * g, 2.6, i % 2 ? X.ice : X.purple); } } }); }, 0.6, 0.84); const [x, , f] = fly(IN - 0.06, IN + 0.05, -74, -8, 4, -8); if (f > 0) fade(() => { B(-74, -8, x, -8, 8, X.purple); B(-74, -8, x, -8, 3, WHITE); D(x, -8, 9, X.ice); D(x, -8, 4, WHITE); }, 0.42, 0.6); contact(IN + 0.05, 4, -8, 12); burst(IN + 0.05, 4, -8, 44, 10, X.ice, 4); },
  () => { dim(80); shock(IN + 0.05, 0, -8, 52, X.purple, 5); },
);
const manaSword = d(
  () => { const sw = so(IN - 0.08, IN + 0.05); fade(() => W(-34, -4, 1, -2 + 2.3 * sw, () => { P([[64, 0], [50, -9], [6, -7], [6, 7], [50, 9]], X.purple); P([[58, 0], [48, -5], [8, -4], [8, 4], [48, 5]], X.ice); L(8, 0, 54, 0, WHITE); B(4, -13, 4, 13, 4.4, X.gold); B(2, 0, -12, 0, 5, X.black); for (let i = 0; i < 4; i++) R(16 + i * 10, -14 + 24 * (i % 2), 3.4, 3.4, i % 2 ? X.ice : X.purple); circleAt(4, 0, 15, u * 8, X.ice); }), 0.5, 0.72); if (sw > 0) fade(() => swath((k) => at(-34, -4, -1.6 + 2 * k, 56), 8, 0, sw, X.ice, WHITE, X.purple), 0.32, 0.5); contact(IN + 0.04, 4, -6, 11); if (u > IN) fade(() => { const g = so(IN, IN + 0.14); B(-24 * g, -8 - 34 * g, 24 * g, -8 + 30 * g, 4, X.ice); L(-24 * g, -8 - 34 * g, 24 * g, -8 + 30 * g, WHITE); }, 0.5, 0.72); },
  () => { dim(78); scar(IN, -30, 30, 3); },
);

// ---- John Doe: the green and violet shockwave, the cross that puts an aura out, the ring of borrowed abilities
const fistShape = (x, y, k) => W(x, y, k, 0, () => { B(-22, 0, -8, 0, 13, X.black); P([[-10, -10], [8, -10], [14, -5], [14, 7], [8, 11], [-10, 10]], X.black); P([[-8, -8], [7, -8], [11, -4], [11, 6], [7, 9], [-8, 8]], X.skin); for (let i = 0; i < 3; i++) L(2, -3 + i * 4.4, 11, -3 + i * 4.4, X.brown); });
const shockFist = d(
  () => { const [x] = fly(0.04, IN, -66, -8, -14, -8); fade(() => { swath((k) => [-88 + (x + 80) * k, -8 + 10 * sin(k * 11 - u * 26)], 5, 0, 1, X.purple, WHITE, X.black, 14); swath((k) => [-88 + (x + 80) * k, -8 - 10 * sin(k * 11 - u * 26)], 5, 0, 1, X.leaf, WHITE, X.black, 14); fistShape(x, -8, 1.25); }, 0.55, 0.76); contact(IN, 0, -8, 13); for (let i = 0; i < 3; i++) { const g = s(IN + i * 0.07, IN + 0.3 + i * 0.07); if (g > 0 && g < 1) for (let j = -5; j <= 5; j++) { const an = j * 0.2, r = 16 + 46 * g, a1 = an + 0.2; B(cos(an) * r * 0.7, -8 + sin(an) * r, cos(a1) * r * 0.7, -8 + sin(a1) * r, 6 * (1 - g) + 1, i % 2 ? X.purple : X.leaf); } } },
  () => { dim(80); shock(IN, 0, -8, 60, X.purple, 6); },
);
const xCross = d(
  () => { const out = s(IN + 0.04, IN + 0.24); fade(() => { for (let i = 0; i < 9; i++) { const x = -28 + i * 7, ht = (26 + 20 * h(i)) * (1 - out) * so(0, 0.1); if (ht > 2) P([[x - 5, 24], [x + 3 * sin(u * 30 + i), 24 - ht - 16], [x + 5, 24]], i % 2 ? X.gold : X.orange); } }, 0.5, 0.6); [[-34, -44, 30, 16, 0.08], [34, -44, -30, 16, 0.14]].forEach(([x0, y0, x1, y1, t]) => { const g = so(t, t + 0.08); if (g > 0) fade(() => { const x = x0 + (x1 - x0) * g, y = y0 + (y1 - y0) * g; B(x0, y0, x, y, 12, X.black); B(x0, y0, x, y, 8, X.purple); L(x0, y0, x, y, WHITE); }, 0.6, 0.86); }); contact(0.22, -2, -14, 11); thrown(0.22, 12, PI / 2, 4, 50, (x, y, i) => R(x - 2, y - 2, 4, 4, i % 2 ? X.gold : X.orange), { y: -14, fall: 40 }); },
  () => { dim(82); },
);
const chip = (x, y, i) => { D(x, y, 11, X.black); D(x, y, 9, [X.leaf, X.blue, X.purple, X.orange, X.red][i % 5]); if (i % 5 === 0) frame([[x, y - 6], [x + 5, y + 4], [x - 5, y + 4]], 2.4, WHITE); else if (i % 5 === 1) Z(x - 5, y - 5, x + 5, y + 5, 8, i, WHITE, 2.4); else if (i % 5 === 2) { R(x - 4, y - 4, 8, 8, WHITE); D(x, y, 2, X.purple); } else if (i % 5 === 3) star(x, y, 7, u * 4, WHITE, 4, 0.3); else O(x, y, 4.5, 2.4, WHITE); };
const abilityRing = d(
  () => { const f = si(IN - 0.08, IN + 0.04); fade(() => ringOf(5, 40 * (1 - f) + 8, (x, y, i) => chip(x - 2, -10 + y, i), u * 7, 0.86), 0.3, 0.36); contact(IN + 0.04, 0, -10, 15); if (u > IN + 0.04) fade(() => ringOf(5, 16 + 40 * so(IN + 0.04, 0.5), (x, y, i) => swath((k) => [x * (0.3 + 0.7 * k), -10 + y * (0.3 + 0.7 * k)], 7, 0, 1, [X.leaf, X.blue, X.purple, X.orange, X.red][i], WHITE, X.black, 8), -PI / 2), 0.5, 0.74); },
  () => { dim(82); shock(IN + 0.04, 0, -10, 62, X.leaf, 5); },
);

// ---- Gon: the fishing rod, and the rock that is charged before it lands
const rod = d(
  () => { const cast = so(0.02, IN), reel = so(IN + 0.12, 0.6); fade(() => { const tip = [-52, -40 - 6 * sin(cast * PI)]; B(-86, 14, -68, -18, 6, X.black); B(-68, -18, ...tip, 4.4, X.black); B(-86, 14, -68, -18, 3.4, X.brown); B(-68, -18, ...tip, 2.4, X.leaf); O(-80, 5, 5, 2.4, X.steel); const hx = tip[0] + (58 - reel * 16) * cast, hy = tip[1] + 36 * cast - 30 * sin(cast * PI); let q = tip; for (let i = 1; i <= 14; i++) { const k = i / 14, n = [tip[0] + (hx - tip[0]) * k, tip[1] + (hy - tip[1]) * k - 14 * sin(k * PI) * (1 - reel)]; L(...q, ...n, X.bone); q = n; } W(hx, hy, 1.5, reel * -0.6, () => { B(0, -8, 0, 4, 3.4, X.black); B(0, 4, -5, 9, 3.4, X.black); B(-5, 9, -10, 3, 3.4, X.black); L(0, -8, 0, 4, X.steel); L(0, 4, -5, 9, X.steel); L(-5, 9, -10, 3, X.steel); D(0, -9, 4, X.red); D(0, -11, 2, WHITE); }); }, 0.66, 0.9); contact(IN, 6, -4, 10); thrown(IN, 10, -PI / 2, 3, 56, (x, y, i) => D(x, y, 2.6, i % 2 ? X.ice : X.blue), { y: -4, fall: 60 }); },
  () => { dim(74); },
);
const rockCharge = d(
  () => { const g = so(0, IN - 0.02), [x] = fly(IN - 0.02, IN + 0.08, -58, -8, -12, -8); fade(() => { if (u < IN) ringOf(10, 40 * (1 - g) + 12, (dx, dy) => B(-58 + dx, -8 + dy, -58 + dx * 0.6, -8 + dy * 0.6, 2.6, X.gold), u * 6); D(x, -8, 14 + 10 * g, X.orange); D(x, -8, 10 + 7 * g, X.gold); for (let i = 0; i < 9; i++) { const an = PI + (i - 4) * 0.3; P([at(x, -8, an - 0.18, 14), at(x, -8, an, 26 + 14 * h(i + ((u * 20) | 0))), at(x, -8, an + 0.18, 14)], X.gold); } fistShape(x, -8, 0.8 + 0.6 * g); }, 0.55, 0.78); contact(IN + 0.08, 0, -8, 16); burst(IN + 0.08, 0, -8, 60, 14, X.gold, 6); thrown(IN + 0.08, 10, -PI / 2, 4, 64, (x0, y0, i) => P([[x0 - 4, y0 + 3], [x0, y0 - 4], [x0 + 4, y0 + 2]], X.brown), { y: 20, fall: 70 }); },
  () => { dim(82); shock(IN + 0.08, 0, -8, 66, X.gold, 7); scar(IN + 0.08, -40, 40, 4); },
);

// ---- Kim Dokja: the pages of the story, the Fourth Wall, the wings of the demon king
const page = (x, y, k, an) => W(x, y, k, an, () => { R(-8, -10, 16, 20, X.black); R(-6.6, -8.6, 13.2, 17.2, WHITE); for (let i = 0; i < 4; i++) L(-4, -5 + i * 3.6, 4 - 2 * (i % 2), -5 + i * 3.6, X.iron); });
const pages = d(
  () => { const g = so(0, IN - 0.04), f = si(IN - 0.04, IN + 0.04); for (let i = 0; i < 9; i++) { const [x, y] = [-70 + (i % 3) * 8, -34 + i * 7]; const an = (i * TAU) / 9 + u * 6, px = x * (1 - g) + (cos(an) * 30 - 6) * g, py = y * (1 - g) + (-10 + sin(an) * 26) * g; fade(() => page(px * (1 - f), py * (1 - f) - 10 * f, 1, an * g * (1 - f)), 0.34, 0.4); } contact(IN + 0.04, 0, -10, 13); thrown(IN + 0.04, 12, 0, TAU, 66, (x, y, i, k) => page(x, y, 0.8, k * 9 + i), { y: -10, fall: 46 }); },
  () => { dim(78); shock(IN + 0.04, 0, -10, 52, X.purple, 4); },
);
const glassWall = d(
  () => { const rise = so(0, 0.12), push = so(IN - 0.02, IN + 0.06), x = -26 + 20 * push; fade(() => { const q = [[x - 14, 25 - 80 * rise], [x + 14, 25 - 70 * rise], [x + 14, 25], [x - 14, 22]]; F(0.34, () => P(q, X.ice)); frame(q, 2.4, WHITE); for (let i = 0; i < 4; i++) L(x - 8, 14 - i * 17 * rise, x + 8, 4 - i * 17 * rise, WHITE); for (let i = 0; i < 5; i++) B(x - 8, -44 + i * 13, x + 6 - 5 * (i % 2), -44 + i * 13, 2.4, X.purple); if (u > IN + 0.08) for (let i = 0; i < 6; i++) { const an = (i * TAU) / 6 + 0.3; Z(x, -10, ...at(x, -10, an, 24), 8, i, X.ice, 1.6); } }, 0.6, 0.86); contact(IN + 0.06, x + 8, -10, 11); },
  () => { dim(80); shock(IN + 0.06, 0, -10, 56, X.ice, 4); },
);

// ---- Han Sooyoung: the manuscript is corrected in red, and the black flame coils off her arm
const pen = (x, y, an) => W(x, y, 1, an, () => { P([[0, 0], [9, -5], [38, -6], [40, 0], [38, 6], [9, 5]], X.black); P([[9, -3], [36, -4], [36, 4], [9, 3]], X.wine); R(30, -6, 4, 12, X.gold); P([[0, 0], [9, -4], [9, 4]], X.gold); L(0, 0, 7, 0, X.black); });
const redPen = d(
  () => { fade(() => { for (let i = 0; i < 5; i++) B(-22, -32 + i * 12, 20 - 8 * (i % 2), -32 + i * 12, 3, X.bone); }, 0.55, 0.75); [[-28, -32, 26, -22, 0.08], [-28, -6, 26, -14, 0.16], [-26, 16, 24, -2, 0.24]].forEach(([x0, y0, x1, y1, t]) => { const g = so(t, t + 0.07); if (g > 0) fade(() => { const x = x0 + (x1 - x0) * g, y = y0 + (y1 - y0) * g; B(x0, y0, x, y, 7, X.black); B(x0, y0, x, y, 4, X.red); if (g < 1) pen(x, y, -0.9); }, 0.62, 0.86); contact(t + 0.07, x1 * 0.3, (y0 + y1) / 2, 7); }); if (u < 0.08) pen(-28, -32, -0.9); thrown(IN, 12, 0, 3, 60, (x, y, i) => D(x, y, 2.8, i % 2 ? X.red : X.wine), { y: -10, fall: 50 }); },
  () => { dim(80); },
);
const inkArm = d(
  () => { const g = so(0, IN), path = (k) => [-84 + 88 * k, -4 + 17 * sin(k * 11 - u * 12) * (1 - k * 0.5)]; fade(() => { B(-96, 10, -74, -2, 9, X.bone); for (let i = 0; i < 3; i++) L(-92 + i * 6, 3 + i, -88 + i * 6, 12 - i * 3, X.iron); swath(path, 13, max(0, g - 0.75), g, X.black, X.purple, X.purple, 28); const [x, y] = path(g); for (let i = 0; i < 8; i++) { const [bx, by] = path(g * (i / 8)); P([[bx - 4, by - 3], [bx - 8, by - 15 - 6 * h(i + ((u * 18) | 0))], [bx + 3, by - 4]], X.purple); } W(x, y, 1, 0, () => { P([[-8, -10], [6, -8], [20, -2], [6, 0], [18, 7], [2, 10], [-10, 7]], X.black); for (let i = 0; i < 3; i++) P([[5 + i * 5, -3], [7 + i * 5, 3], [9 + i * 5, -2]], WHITE); D(2, -4, 2.6, X.red); B(-4, -9, -16, -19, 3, X.gold); }); }, 0.56, 0.78); contact(IN, 4, -8, 12); thrown(IN, 14, -PI / 2, 4, 62, (x, y, i, k) => D(x, y, 4.6 * (1 - k) + 1, i % 2 ? X.purple : X.black), { y: -8, fall: -20 }); },
  () => { dim(86); shock(IN, 0, -8, 56, X.purple, 5); },
);

// ---- Bulma: a capsule is clicked and a machine comes out in a puff
const capsule = (x, y, k, an) => W(x, y, k, an, () => { B(-9, 0, 9, 0, 14, X.black); B(-8, 0, 0, 0, 11, X.blue); B(0, 0, 8, 0, 11, X.bone); R(10, -3, 5, 6, X.red); L(-7, -3, 7, -3, WHITE); });
const poof = (t, x, y, k = 1) => { const g = s(t, t + 0.34); if (g <= 0 || g >= 1) return; F(1 - g * g, () => ringOf(9, (8 + 30 * so(t, t + 0.3)) * k, (dx, dy, i) => { D(x + dx, y + dy, (10 - 5 * g) * k + 1.4, X.iron); D(x + dx, y + dy, (10 - 5 * g) * k, i % 2 ? WHITE : X.bone); }, 0.3, 0.7)); };
const house = d(
  () => { const [x, y, f] = fly(0, 0.1, -76, -6, 0, -54); if (f < 1) capsule(x, y, 1.2, u * 50); poof(0.1, 0, -52, 1.1); const drop = si(0.16, IN + 0.06); if (u > 0.13) fade(() => W(0, -54 + 56 * drop, 1.15, 0, () => { E(0, 6, 30, 22, X.black); E(0, 6, 27, 19, X.bone); R(-31, 10, 62, 16, X.black); R(-28, 10, 56, 13, X.bone); R(-28, 7, 56, 5, X.blue); for (const q of [-16, 16]) { D(q, -1, 6, X.black); D(q, -1, 4.4, X.ice); } R(-6, 9, 12, 14, X.pink); B(12, -14, 18, -26, 3, X.black); D(18, -27, 3, X.red); }), 0.6, 0.86); contact(IN + 0.06, 0, 8, 14); },
  () => { dim(84); roll(IN + 0.06, 0, 10, 80, X.bone, WHITE); shock(IN + 0.06, 0, 14, 60, X.ice, 5); },
);
const capsuleBlast = d(
  () => { [[-30, -30, 0], [20, -16, 0.07], [-8, 8, 0.14]].forEach(([tx, ty, t], i) => { const [x, y, f] = fly(t, t + 0.14, -76, -4, tx, ty); if (f > 0 && f < 1) capsule(x, y - 22 * sin(f * PI), 1.3, u * 40 + i); poof(t + 0.14, tx, ty, 0.9); if (u > t + 0.16) fade(() => W(tx, ty, 1, u * (i % 2 ? 9 : -9), () => { if (i === 1) { B(-10, 10, 8, -8, 6, X.steel); O(10, -10, 7, 3.4, X.steel); } else { ringOf(8, 11, (dx, dy) => R(dx - 2.6, dy - 2.6, 5.2, 5.2, X.steel)); D(0, 0, 9, X.steel); D(0, 0, 3.4, X.black); } }), 0.56, 0.8); contact(t + 0.14, tx, ty, 9); }); },
  () => { dim(80); },
);

// ---- Raizel: the red eyes that make the enemy kneel, and the wings of shards
const eye = (x, y, k, open) => W(x, y, k, 0, () => { P([[-17, 0], [-4, -8 * open], [17, -3 * open], [4, 7 * open]], X.black); P([[-13, 0], [-3, -5 * open], [12, -2 * open], [3, 4.4 * open]], X.red); D(0, -0.4, 3.4 * open, X.wine); R(-0.8, -3.4 * open, 1.6, 6.8 * open, X.black); D(-4, -2 * open, 1.4 * open, WHITE); });
const redEyes = d(
  () => { const g = so(0.02, 0.14); fade(() => { eye(-20, -44, 1.15, g); W(20, -44, 1.15, 0, () => W(0, 0, 1, 0, () => eye(0, 0, 1, g), 1, true)); }, 0.6, 0.84); contact(IN, 0, -40, 6); for (let i = 0; i < 6; i++) { const k = so(IN + i * 0.025, IN + 0.16 + i * 0.025); if (k > 0) fade(() => { const x = -32 + i * 13; B(x, -34, x, -34 + 54 * k, 3.4, X.wine); P([[x - 5, -36 + 54 * k], [x, -26 + 54 * k], [x + 5, -36 + 54 * k]], X.red); }, 0.55, 0.78); } if (u > IN + 0.1) fade(() => { const k = so(IN + 0.1, IN + 0.3); E(0, 25, 46 * k, 7 * k, X.black); for (let i = 0; i < 7; i++) Z(0, 25, ...at(0, 25, PI * (i % 2) + (i - 3) * 0.09, 50 * k), 7, i, X.red, 2); }, 0.66, 0.92); },
  () => { dim(90); },
);
const bloodWings = d(
  () => { fade(() => { jianRed(); }, 0.6, 0.84); contact(IN, 0, -8, 11); },
  () => { dim(90); const g = so(0, IN - 0.04), beat = so(IN - 0.04, IN + 0.06); fade(() => { for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const an = -1.25 + i * 0.32 + beat * 0.34, len = (58 - i * 5) * g; W(q * 8, -14, 1, 0, () => W(0, 0, 1, an, () => { P([[0, -3], [len, -8], [len + 14, 0], [len * 0.6, 5], [0, 3]], X.wine); P([[4, -1], [len, -5], [len + 8, 0], [len * 0.6, 2]], X.red); }), 1, q < 0); } }, 0.66, 0.9); },
);
function jianRed() { for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, [x, y, f] = fly(IN - 0.1 + i * 0.012, IN + 0.04 + i * 0.012, q * 46, -38 + i * 10, q * 6, -18 + i * 5); if (f > 0) W(x, y, 1, Math.atan2(-18 + i * 5 - (-38 + i * 10), -q * 40), () => { P([[14, 0], [-2, -5], [-14, 0], [-2, 5]], X.wine); P([[11, 0], [-2, -2.6], [-8, 0], [-2, 2.6]], X.red); L(-6, 0, 8, 0, WHITE); }); } }

// ---- Rem: the horn, the mop, and the flail that never stops
const flailHead = (x, y, r, rot) => { ringOf(10, r, (dx, dy, i, an) => P([at(x, y, an - 0.24, r * 0.86), at(x, y, an, r * 1.45), at(x, y, an + 0.24, r * 0.86)], X.bone), rot); D(x, y, r + 1.6, X.black); D(x, y, r, X.iron); D(x - r * 0.3, y - r * 0.3, r * 0.3, X.steel); };
const chainTo = (x0, y0, x1, y1, sag) => { for (let i = 0; i < 12; i++) { const k = i / 11, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + sin(k * PI) * sag; O(x, y, i % 2 ? 4.2 : 3, 2, X.black); O(x, y, i % 2 ? 4.2 : 3, 1, X.steel); } };
const mop = d(
  () => { const sweep = so(IN - 0.1, IN + 0.1); fade(() => W(-40 + 42 * sweep, -34 + 40 * sweep, 1.2, 0.5 - 0.9 * sweep, () => { B(-34, -26, 4, 4, 6, X.black); B(-34, -26, 4, 4, 3.4, X.brown); B(-2, 0, 10, 10, 9, X.black); B(-2, 0, 10, 10, 6, X.blue); for (let i = 0; i < 7; i++) B(6 + i * 1.6, 12 - i * 1.6, 8 + i * 4, 32 - i * 2 + 2 * sin(u * 30 + i), 3.4, i % 2 ? WHITE : X.ice); }), 0.56, 0.78); contact(IN, 0, -6, 11); if (u > IN) fade(() => swath((k) => [-40 + 82 * k, 22 - 4 * sin(k * PI)], 8, 0, so(IN, IN + 0.14), X.ice, WHITE, X.blue), 0.6, 0.86); thrown(IN, 14, -0.6, 2.4, 66, (x, y, i) => { D(x, y, 3.2, X.ice); D(x - 1, y - 1, 1.2, WHITE); }, { y: -4, fall: 60 }); },
  () => { dim(76); },
);
const hornRush = d(
  () => { const g = so(0, IN - 0.04), [x] = fly(IN - 0.04, IN + 0.05, -52, -14, -8, -14); fade(() => { swath((k) => [-92 + (x + 80) * k, -8 + 5 * sin(k * 9 - u * 30)], 9, 0, 1, X.blue, X.ice, X.black, 10); horn(x, -14, 1.5 * (0.6 + 0.4 * g), 1.15, WHITE); W(x - 6, -12, 1, -0.45, () => { B(-12, 4, 12, 4, 7, X.black); B(-11, 4, 11, 4, 4.4, X.blue); for (let i = 0; i < 6; i++) D(-10 + i * 4, 0, 3, WHITE); }); G(x + 12, -22, 20 * g, X.ice, 0.8); for (let i = 0; i < 3; i++) Z(x + 10, -20, x + 10 + 18 * cos(i * 2.1 + u * 9), -20 + 18 * sin(i * 2.1 + u * 9), 8, i, X.blue, 2); }, 0.52, 0.72); contact(IN + 0.05, 4, -10, 13); burst(IN + 0.05, 4, -10, 54, 12, X.ice, 4); },
  () => { dim(84); shock(IN + 0.05, 0, -10, 60, X.blue, 6); },
);
const maidStar2 = {
  tell: undefined,
  front: () => { const swing = so(0.06, 0.34), an = -2.5 + 3.1 * swing, hx = -20 + cos(an) * 46, hy = -20 + sin(an) * 40; fade(() => { chainTo(-86, -4, hx, hy, 18 * (1 - swing)); flailHead(hx, hy, 16, u * 9); }, 0.72, 0.94); contact(0.34, 6, 0, 20); burst(0.34, 6, 0, 78, 16, X.ice, 5); thrown(0.34, 16, -PI / 2, 4, 76, (x, y, i, k) => P([[x - 5, y + 4], [x, y - 8 * (1 - k)], [x + 5, y + 3]], i % 2 ? X.ice : X.blue), { y: 6, fall: 70 }); },
  back: () => { dim(96); fade(() => { const g = so(0, 0.2); G(-4, -52, 30 * g, X.ice, 0.9); horn(-4, -38, 1.9 * g, 0.16, WHITE); for (let i = 0; i < 3; i++) Z(-2, -60, -2 + (i - 1) * 34 * g, -38 - 26 * (i % 2), 14, i + ((u * 16) | 0), X.blue, 2.4); if (u > 0.34) for (const [x, ht] of [[-44, 34], [-28, 52], [34, 46], [50, 28]]) { const k = so(0.34, 0.46); P([[x - 8, 25], [x + (x > 0 ? 8 : -8), 25 - ht * k], [x + 8, 25]], X.blue); L(x, 24, x + (x > 0 ? 7 : -7), 27 - ht * k, WHITE); } }, 0.72, 0.94); shock(0.34, 0, 6, 80, X.blue, 7); },
};

// ---- Emilia: Puck, the little cat spirit, and the flower of ice
const cat = (x, y, k) => W(x, y, k, 0, () => { swath((q) => [8 + 18 * q, 8 - 22 * q * q + 3 * sin(u * 16 + q * 5)], 6, 0, 1, X.iron, WHITE, X.black, 8); E(0, 10, 9, 8, X.black); E(0, 10, 7.4, 6.6, X.steel); for (const q of [-1, 1]) { P([[q * 4, -11], [q * 14, -19], [q * 12, -3]], X.black); P([[q * 6, -10], [q * 12, -15], [q * 11, -5]], X.pink); } D(0, -4, 12.4, X.black); D(0, -4, 10.8, X.steel); E(0, 0, 6, 4, WHITE); for (const q of [-1, 1]) { D(q * 4.4, -6, 2.8, X.black); D(q * 3.8, -6.8, 1, X.ice); L(q * 7, -1, q * 16, -3, WHITE); L(q * 7, 1, q * 15, 3, WHITE); } D(0, -1.6, 1.4, X.pink); B(-6, 6, 6, 6, 3, X.blue); });
const lotus = (x, y, k, open) => W(x, y, k, 0, () => { for (const [n, len, c] of [[7, 46, X.purple], [5, 32, X.ice], [3, 19, WHITE]]) for (let i = 0; i < n; i++) { const an = -PI / 2 + (i - (n - 1) / 2) * (2.7 / (n - 1)) * open, L0 = len * (0.5 + 0.5 * open); P([[0, 4], at(0, 0, an - 0.3, L0 * 0.62), at(0, 0, an, L0), at(0, 0, an + 0.3, L0 * 0.62)], c); L(0, 0, ...at(0, 0, an, L0 * 0.9), X.ice); } });
const puck = d(
  () => { const [x, y, f] = fly(0.04, 0.14, -80, -10, -42, -36); fade(() => cat(x, y + 3 * sin(u * 20), 1.25 * so(0, 0.1)), 0.64, 0.88); const g = so(0.14, IN); if (g > 0) fade(() => { swath((k) => [-36 + 36 * k, -30 + 22 * k], 9, max(0, s(IN, IN + 0.1)), g, X.ice, WHITE, X.purple); }, 0.4, 0.54); contact(IN, 0, -8, 12); if (u > IN) fade(() => ringOf(8, 12 + 26 * so(IN, IN + 0.12), (dx, dy, i, an) => P([at(dx, -8 + dy, an, 12), at(dx, -8 + dy, an + 2.2, 5), at(dx, -8 + dy, an - 2.2, 5)], i % 2 ? X.ice : X.purple)), 0.55, 0.8); },
  () => { dim(80); shock(IN, 0, -8, 52, X.ice, 4); },
);
const emiliaStar4 = {
  front: () => { fade(() => { cat(-46, -40 + 3 * sin(u * 16), 1.7 * so(0, 0.16)); for (let i = 0; i < 7; i++) { const an = -PI + (i * PI) / 6, t = 0.14 + i * 0.02, f = si(t + 0.1, t + 0.2), r = 52 * (1 - f) + 6, g = so(t, t + 0.08); if (g > 0 && f < 1) W(cos(an) * r, -8 + sin(an) * r, g, an + PI, () => { P([[16, 0], [-6, -6], [-14, 0], [-6, 6]], X.purple); P([[13, 0], [-5, -3.6], [-10, 0], [-5, 3.6]], X.ice); L(-6, 0, 11, 0, WHITE); }); } }, 0.66, 0.9); contact(0.42, 0, -8, 18); burst(0.42, 0, -8, 80, 16, X.ice, 4); thrown(0.44, 16, 0, TAU, 70, (x, y, i, k) => P([at(x, y, k * 9 + i, 7), at(x, y, k * 9 + i + 2.2, 4), at(x, y, k * 9 + i - 2.2, 4)], i % 2 ? X.purple : X.ice), { y: -8, fall: 50 }); },
  back: () => { dim(98); fade(() => { const g = so(0.34, 0.54); if (g > 0) lotus(0, 24, 1.5, g); E(0, 25, 56 * so(0, 0.2), 8, X.purple); E(0, 24, 40 * so(0, 0.2), 4, X.ice); }, 0.74, 0.95); },
};

// ---- Esdeath: the officer's cap and heel, the stakes that cage, the frozen ground
const cap = (x, y, k) => W(x, y, k, -0.06, () => { P([[-20, -2], [-24, -14], [-8, -20], [10, -20], [24, -14], [20, -2]], X.black); P([[-18, -4], [-20, -13], [-7, -17], [9, -17], [21, -13], [18, -4]], X.bone); R(-20, -4, 40, 7, X.black); P([[-20, 3], [20, 3], [26, 10], [0, 8], [-26, 10]], X.black); star(0, -11, 5.4, 0, X.gold, 5, 0.45); L(-18, -0.6, 18, -0.6, X.red); });
const stake = (x, ht, lean, w = 6) => { if (ht < 4) return; P([[x - w, 25], [x + lean - 1, 25 - ht], [x + w, 25]], X.blue); P([[x - w * 0.4, 25], [x + lean, 27 - ht], [x + w * 0.6, 25]], X.ice); L(x, 23, x + lean, 28 - ht, WHITE); };
const cage = d(
  () => { for (let i = 0; i < 8; i++) { const x = -35 + i * 10, g = so(0.04 + (i % 4) * 0.02, IN - 0.04 + (i % 4) * 0.02); if (i !== 3 && i !== 4) fade(() => stake(x, 70 * g, -x * 0.42 * so(IN, IN + 0.08), 5), 0.66, 0.9); } contact(IN + 0.08, 0, -26, 11); fade(() => cap(0, -48, 1.1 * so(0.1, 0.2)), 0.66, 0.9); },
  () => { dim(84); fade(() => { E(0, 25, 52 * so(0, IN), 8, X.blue); E(0, 24, 36 * so(0, IN), 4, X.ice); }, 0.7, 0.94); },
);
const boot = (x, y, k) => W(x, y, k, 0, () => { P([[-10, -34], [8, -34], [8, -8], [20, -2], [20, 6], [-4, 6], [-4, 12], [-10, 12]], X.black); P([[-7, -31], [5, -31], [5, -6], [17, 0], [17, 3], [-7, 3]], X.iron); L(-5, -29, -5, -2, X.bone); B(-10, -34, 8, -34, 4, X.gold); B(-8, 6, -8, 14, 4.4, X.black); });
const esdeathStar4 = {
  front: () => { const stomp = si(0.14, 0.34); fade(() => { boot(-6, -60 + 70 * stomp, 1.5); cap(0, -68 + 6 * sin(u * 8), 1.2 * so(0, 0.14) * (1 - s(0.14, 0.3))); }, 0.6, 0.82); contact(0.34, -4, 20, 20); if (u > 0.34) fade(() => { const g = so(0.34, 0.5); for (const [x, ht] of [[-58, 30], [-44, 54], [-28, 38], [28, 46], [44, 62], [60, 28]]) stake(x, ht * g, x * 0.2, 8); }, 0.74, 0.96); thrown(0.34, 14, -PI / 2, 4.6, 70, (x, y, i, k) => P([[x - 4, y + 3], [x, y - 7 * (1 - k)], [x + 4, y + 3]], i % 2 ? X.ice : WHITE), { y: 18, fall: 80 }); },
  back: () => { dim(100); const g = so(0.34, 0.5); if (g > 0) fade(() => { E(0, 25, 92 * g, 14 * g, X.blue); E(0, 24, 76 * g, 9 * g, X.ice); for (let i = 0; i < 9; i++) Z(0, 25, ...at(0, 25, PI * (i % 2) + (i - 4) * 0.05, 92 * g), 8, i, X.blue, 2); }, 0.76, 0.97); shock(0.34, 0, 18, 80, X.ice, 6); },
};

// ---- Rukia: the white sword with its long ribbon, the circle, the pillar of ice to the sky
const sode = (x, y, k, an) => W(x, y, k, an, () => { swath((q) => [-12 - 44 * q, 16 * q * q + 7 * sin(q * 8 - u * 18) * q], 5, 0, 1, WHITE, WHITE, X.ice, 18); P([[46, -5], [34, -3], [-4, -3], [-4, 3], [38, 3]], X.ice); P([[44, -4], [32, -1.6], [-3, -1.6], [-3, 1.6], [36, 1.6]], WHITE); O(-7, 0, 5, 3, WHITE); B(-11, 0, -20, 0, 4.4, X.bone); });
const rukiaStar4 = {
  front: () => { const stab = si(0.06, 0.26); fade(() => sode(-52, -52 + 58 * stab, 1.25, PI / 2), 0.66, 0.88); contact(0.26, -52, 24, 12); contact(0.4, 0, -8, 20); burst(0.4, 0, -8, 64, 12, X.ice, 6); if (u > 0.4) fade(() => { const k = so(0.4, 0.5); for (const [x, y, w] of [[-14, 8, 7], [0, -4, 9], [13, 10, 6]]) P([[x - w, y + 16], [x, y + 16 - 40 * k], [x + w, y + 16]], X.ice); L(0, 10, 0, 12 - 38 * k, WHITE); }, 0.6, 0.82); if (u > 0.3) fade(() => { const g = so(0.34, 0.5); for (const [x, y, k] of [[-20, -4, 1], [18, -30, 0.8], [-10, -46, 0.7], [20, 8, 0.9]]) star(x, y * g, 7 * k * g, u * 2, WHITE, 6, 0.2); }, 0.76, 0.96); thrown(0.5, 14, -PI / 2, 5, 60, (x, y, i) => star(x, y, 4.4, i + u * 6, WHITE, 6, 0.2), { y: -16, fall: 60 }); },
  back: () => { dim(104); const ring = so(0.26, 0.38), rise = so(0.36, 0.54); fade(() => { if (ring > 0) { E(0, 25, 50 * ring + 3, 10 * ring + 2, WHITE); E(0, 25, 44 * ring, 7.6 * ring, C[0]); E(0, 25, 34 * ring, 5 * ring, X.ice); } if (rise > 0) { const H = 140 * rise; P([[-34, 25], [-30, 25 - H], [30, 25 - H], [34, 25]], X.blue); P([[-24, 25], [-20, 25 - H], [20, 25 - H], [24, 25]], X.ice); for (const x of [-20, -7, 9, 21]) L(x, 22, x * 0.8, 27 - H, WHITE); for (let i = 0; i < 6; i++) { const y = 14 - i * 20; if (25 - y < H) { L(-28, y, -12, y - 12, WHITE); L(28, y - 8, 13, y - 19, WHITE); } } for (const x of [-42, -32, 32, 42]) P([[x - 8, 25], [x * 1.2, 25 - 30 * rise], [x + 8, 25]], X.ice); } }, 0.72, 0.95); },
};

// ---- Yamato: the studded kanabo in black lightning, the horns, the white wolf
const kanabo = (x, y, k, an) => W(x, y, k, an, () => { B(-30, 0, -6, 0, 7, X.black); B(-30, 0, -6, 0, 4, X.wine); D(-32, 0, 4.4, X.gold); P([[-8, -6], [42, -13], [48, -8], [48, 8], [42, 13], [-8, 6]], X.black); P([[-6, -4], [41, -10], [45, -6], [45, 6], [41, 10], [-6, 4]], X.iron); L(-2, -2, 40, -6, X.steel); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { const px = 4 + i * 11; P([[px - 4, q * (7 + i * 1.6)], [px, q * (15 + i * 1.6)], [px + 4, q * (7 + i * 1.6)]], X.bone); } });
const blackBolt = (x0, y0, x1, y1, seed) => { Z(x0, y0, x1, y1, 20, seed, X.black, 7); Z(x0, y0, x1, y1, 20, seed, X.red, 2.6); };
const horns = (y, k, g) => { horn(-18, y, k * g, -0.3, X.red); W(18, y, 1, 0, () => horn(0, 0, k * g, -0.3, X.red), 1, true); };
const yamatoStar1 = {
  front: () => { const sw = so(0.16, 0.36), an = -2.6 + 3 * sw; fade(() => { kanabo(-30 + 12 * sw, -18, 1.45, an); for (let i = 0; i < 3; i++) blackBolt(-30, -18, ...at(-30, -18, an - 0.3 + i * 0.3, 70), i + ((u * 18) | 0)); }, 0.68, 0.9); if (sw > 0) fade(() => swath((k) => at(-24, -18, -2.4 + 2.9 * k, 64), 11, 0, sw, C[2], WHITE, X.black), 0.4, 0.6); contact(0.36, 6, -8, 20); burst(0.36, 6, -8, 82, 14, X.red, 6); if (u > 0.36) fade(() => ringOf(6, 16 + 62 * so(0.36, 0.56), (x, y, i) => blackBolt(6, -8, 6 + x, -8 + y, i + 9 + ((u * 14) | 0)), 0.4, 0.8), 0.54, 0.78); thrown(0.36, 14, 0, TAU, 70, (x, y, i) => D(x, y, 3.4, i % 2 ? X.black : X.red), { y: -8 }); },
  back: () => { dim(100); fade(() => { horns(-50, 2, so(0, 0.18)); E(0, 25, 58 * so(0.36, 0.5), 9 * so(0.36, 0.5), X.black); }, 0.72, 0.94); shock(0.36, 0, -8, 90, X.gold, 7); cracksOni(); },
};
function cracksOni() { if (u > 0.36) fade(() => { const g = so(0.36, 0.5); for (let i = 0; i < 8; i++) Z(0, 25, ...at(0, 25, PI * (i % 2) + (i - 4) * 0.06, 70 * g), 9, i, X.black, 2.6); }, 0.74, 0.96); }
const wolf = (x, y, k, jaw) => W(x, y, k, 0, () => { swath((q) => [-10 - 56 * q, 2 + 8 * sin(q * 7 - u * 16) * q], 18, 0, 1, X.bone, WHITE, X.ice, 14); P([[-16, -10], [-6, -28], [4, -14], [14, -26], [16, -11], [36, -4 - jaw * 4], [10, -1], [-14, 8]], X.black); P([[-13, -9], [-6, -23], [3, -11], [13, -21], [14, -9], [31, -5 - jaw * 4], [9, -3], [-12, 5]], WHITE); P([[-10, 6], [8, 3 + jaw * 4], [30, 9 + jaw * 9], [6, 15 + jaw * 5], [-12, 14]], X.black); P([[-8, 7], [8, 5 + jaw * 4], [26, 9 + jaw * 9], [6, 12 + jaw * 5], [-10, 11]], X.bone); for (let i = 0; i < 4; i++) { P([[9 + i * 5, -2], [11.5 + i * 5, 4], [14 + i * 5, -3]], WHITE); } P([[5, -13], [12, -11], [6, -8]], X.red); horn(-2, -16, 0.9, -0.5, X.red); });
const yamatoStar2 = {
  front: () => { const [x, y] = fly(0.14, 0.38, -76, -20, -8, -10); const snap = s(0.38, 0.44); fade(() => wolf(x, y, 1.55 * (0.5 + 0.5 * so(0, 0.16)), 1 - snap), 0.66, 0.9); contact(0.42, 8, -8, 20); burst(0.42, 8, -8, 76, 14, X.ice, 5); thrown(0.42, 18, 0, TAU, 72, (x0, y0, i) => star(x0, y0, 4.4, i + u * 6, i % 2 ? WHITE : X.ice, 6, 0.2), { y: -8, fall: 40 }); },
  back: () => { dim(100); fade(() => { const g = so(0, 0.2); for (let i = 0; i < 16; i++) { const k = (u * 1.8 + h(i)) % 1; L(-100 + 200 * h(i + 7), -70 + 90 * k, -106 + 200 * h(i + 7), -62 + 90 * k, i % 2 ? X.ice : WHITE); } E(0, 25, 62 * g, 9 * g, X.ice); }, 0.72, 0.94); shock(0.42, 0, -8, 86, X.ice, 6); },
};

const DANCES = {
  mount_hua: { qiThrust, petalStorm, plumTree },
  nano_demon: { nanoBlade, nanoArmor },
  murim_log: { finger, swell },
  returner_magic: { reverse, fiveRings, manaSword },
  unordinary_ace: { shockFist, xCross, abilityRing },
  levelling_farmer: { rod, rockCharge },
  reader_omniscient: { pages, glassWall },
  constellation_writer: { redPen, inkArm },
  greatest_builder: { house, capsuleBlast },
  noble_vampire: { redEyes, bloodWings },
};
/** Pictures added to the strikes of the heroines, which live in their own folder. */
const HEROINE_DANCES = { frostDemonMaid: { mop, hornRush }, frostSpirit: { puck }, iceGeneral: { cage } };

let seed = 6800;
const drawn = (name, pic) => move(name, { is: name, d: 1.15, front: pic.front, back: pic.back }, ++seed);
export const frostDemonMaidStar2 = drawn("frost_demon_maid star 2", maidStar2);
export const frostSpiritStar4 = drawn("frost_spirit star 4", emiliaStar4);
export const iceGeneralStar4 = drawn("ice_general star 4", esdeathStar4);
export const snowDancerStar4 = drawn("snow_dancer star 4", rukiaStar4);
export const oniPrincessStar1 = drawn("oni_princess star 1", yamatoStar1);
export const oniPrincessStar2 = drawn("oni_princess star 2", yamatoStar2);
/** Called by index.js once every hero is built. */
export function redrawBatch7(all, heroines) {
  for (const [id, list] of Object.entries(DANCES)) pictures(all[id].strike, list);
  for (const [name, list] of Object.entries(HEROINE_DANCES)) pictures(heroines[`${name}Strike`], list);
}
