// Yuno, Noelle, Yami, Jin Mu-won and Yu Iseol: their own pictures for the blows that wore the shared stroke.
import { u, C, X, s, so, si, up, at, B, L, D, E, O, S as P, F, puff, cracks, star, glint, sword, crescent, flower, petal, Z, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, chips, gone } from "./_lead.js";
import { d, fin, ult, circle, shock, burst } from "./std-d3-kit.js";

// ---- wind_yuno: green gales, the four-leaf grimoire, the spirit's bow
const clover = (x, y, r, rot = 0) => { for (let i = 0; i < 4; i++) { const an = rot + i * PI / 2, [cx, cy] = at(x, y, an, r * 0.62); D(cx, cy, r * 0.52 + 1.4, X.black); } for (let i = 0; i < 4; i++) { const an = rot + i * PI / 2, [cx, cy] = at(x, y, an, r * 0.62); D(cx, cy, r * 0.52, X.leaf); L(x, y, cx, cy, WHITE); } D(x, y, r * 0.22, X.gold); };
const funnel = (x, g, H = 76, W = 30) => { for (let i = 0; i < 9; i++) { const k = i / 8, y = 24 - H * k * g, w = (7 + W * k) * g, ph = u * 26 + i * 1.3; swath((t) => [x + 5 * sin(u * 12 + i) + cos(ph + t * 4.2) * w, y + sin(ph + t * 4.2) * w * 0.26], 3.4, 0, 1, C[2], WHITE, C[0], 8); } };
const windBlade = (x, y, an, k = 1) => swath((t) => [x + cos(an + (t - 0.5) * 2.2) * 15 * k - cos(an) * 12 * k, y + sin(an + (t - 0.5) * 2.2) * 15 * k - sin(an) * 12 * k], 5 * k, 0, 1, C[3], WHITE, C[1], 8);
const tornado = d(
  () => { gone(0.66, 0.9, () => funnel(0, so(0, IN), 40, 16)); contact(IN, 0, -6, 11); chips(IN, 14, -PI / 2, 4, 76, [X.leaf, WHITE, C[2]]); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 86); gone(0.66, 0.9, () => funnel(0, so(0, IN + 0.06), 90, 44)); roll(IN, 0, 7, 70, C[1], C[3]); },
);
const shower = d(
  () => { for (let i = 0; i < 6; i++) { const t = i * 0.025, f = si(t, t + 0.14), y = -30 + i * 9; if (f < 1) windBlade(-94 + 90 * f, y * (1 - 0.5 * f), 0.1 * (i - 3), 1.2); else gone(0.45, 0.6, () => windBlade(6 + 3 * (i % 3), y * 0.6 - 4, -0.9 + i * 0.4, 0.8)); } contact(IN, 0, -6, 10); burst(IN, 0, -6, 50, 10, C[3]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.6, 0.82, () => { for (let i = 0; i < 7; i++) { const y = -46 + i * 10; L(-110 + i * 6, y, -110 + 130 * so(i * 0.02, IN), y + 2, i % 2 ? C[2] : C[3]); } }); shock(IN, 0, -6, 62, C[3], 6); },
);
const crest = d(
  () => { const f = si(0, IN); if (f < 1) clover(0, -76 + 66 * f, 15, f * 4); contact(IN, 0, -6, 11); gone(0.55, 0.75, () => clover(0, -10, 15 + 6 * so(IN, 0.5), u * 3)); for (const dir of [-1, 1]) gone(0.5, 0.72, () => swath((t) => [dir * (4 + 40 * t), -10 + 26 * t * t], 7, 0, so(IN, IN + 0.14), C[3], WHITE, C[1])); },
  () => { hush(up(0, 0.06, 0.55, 0.84), 86); gone(0.62, 0.84, () => { circle(0, 23, 50 * so(0, IN), u * 3, C[2], 4, 1); F(s(IN, IN + 0.08), () => { for (let i = 0; i < 4; i++) { const an = i * PI / 2 + PI / 4; P([at(0, -10, an - 0.1, 18), at(0, -10, an, 56), at(0, -10, an + 0.1, 18)], C[2]); } }); }); },
);
const bow = (x, y, k) => { swath((t) => [x - 14 * k * sin(t * PI), y + (t - 0.5) * 84 * k], 6 * k, 0, 1, X.leaf, WHITE, X.black, 14); L(x, y - 42 * k, x + 12 * k, y, WHITE); L(x + 12 * k, y, x, y + 42 * k, WHITE); clover(x - 14 * k, y, 8 * k, u * 5); };
const yunoFin = fin("wind_yuno", 6301, "Cung gió của tinh linh giương lên, mũi tên lốc xoáy xuyên qua mục tiêu, cỏ bốn lá tan theo gió",
  () => { hush(up(0, 0.08, 0.66, 0.92), 100); gone(0.6, 0.82, () => bow(-70, -8, so(0, 0.12))); gone(0.72, 0.94, () => { funnel(0, so(HIT, 0.4), 84, 40); }); },
  () => { const f = si(0.06, HIT); if (f < 1) { L(-80, -8, -80 + 80 * f, -8, C[3]); } gone(0.55, 0.72, () => swath((t) => [-70 + (70 + 60 * so(HIT, 0.3)) * f * t, -8 + 3 * sin(t * 18 - u * 50) * (1 - t)], 9, 0, 1, C[2], WHITE, C[1], 16)); contact(HIT, 0, -8, 14); shock(HIT, 0, -8, 72, C[3], 7); burst(HIT, 0, -8, 68, 14, X.leaf); contact(0.45, 0, -8, 10); thrown(0.45, 18, -PI / 2, 5.6, 84, (x, y, i) => (i % 3 ? petal(x, y, i + u * 8, 7, 2.6, X.leaf) : clover(x, y, 4.4, i + u * 6)), { y: -8 }); roll(HIT, 0, 8, 84, C[1], C[3]); },
);
const spirit = (x, y, k) => { glint(x, y, 9 * k, C[3]); D(x, y, 4 * k, WHITE); for (const dir of [-1, 1]) { petal(x, y, dir > 0 ? -0.6 : PI + 0.6, 15 * k * (0.7 + 0.3 * sin(u * 30)), 5 * k, C[3], WHITE); petal(x, y, dir > 0 ? 0.5 : PI - 0.5, 10 * k, 3.4 * k, C[2]); } };
const yunoStar = ult("wind_yuno", 6302, "Ma đạo thư cỏ bốn lá mở ra cùng tinh linh gió, thanh cự kiếm Zephyr hạ xuống chém bão lốc",
  () => { hush(up(0, 0.2, 0.85, 1), 94, -16); F(1 - s(0.9, 1), () => { const o = so(0, 0.3); for (const dir of [-1, 1]) P([[-24, 4], [-24 + dir * 34 * o, -8], [-24 + dir * 34 * o, -40], [-24, -30]], X.bone); B(-24, 4, -24, -30, 4, X.brown); F(s(0.3, 0.45), () => clover(-24, -52, 15, u * 4)); for (let i = 0; i < 6; i++) { const g = (u * 1.8 + i / 6) % 1; petal(-24 + 26 * sin(i * 2.3), -4 - 64 * g, -PI / 2 + i, 7 * (1 - g), 2.4, C[3]); } spirit(14 + 4 * sin(u * 9), -36, so(0.45, 0.7)); }); },
  () => { hush(up(0, 0.08, 0.74, 0.95), 108); gone(0.74, 0.94, () => { funnel(0, so(0.02, 0.3), 96, 56); for (const dir of [-1, 1]) funnel(dir * 74, so(0.2, 0.44), 56, 18); }); gone(0.5, 0.68, () => sword(0, -96 + 116 * si(0.04, HIT), PI / 2, 84, 11)); },
  () => { contact(HIT, 0, -8, 13); for (let i = 0; i < 6; i++) { const t = HIT + i * 0.05, g = so(t, t + 0.12); if (g > 0) gone(t + 0.14, t + 0.3, () => windBlade((i % 2 ? 1 : -1) * 24 * (1 - g), -34 + i * 9, i * 1.9, 1.4 + g)); } contact(0.54, 0, -8, 15); burst(0.54, 0, -8, 96, 18, C[3], 4); shock(0.54, 0, -8, 90, X.leaf, 8); thrown(0.54, 26, 0, 6.3, 106, (x, y, i) => (i % 3 ? petal(x, y, i + u * 9, 8, 3, X.leaf) : clover(x, y, 5, i + u * 6)), { y: -10 }); cracks(HIT, 8, 60); roll(0.54, 0, 10, 100, C[1], C[3]); },
);

// ---- story_reader: Noelle's water, the sea dragon
const dragonHead = (x, y, an, k, jaw = 0.4) => { const q = (l, w) => [x + (cos(an) * l - sin(an) * w) * k, y + (sin(an) * l + cos(an) * w) * k]; P([q(-16, -12), q(4, -12), q(24, -5 - 4 * jaw), q(23, 0 - 5 * jaw), q(2, 2), q(-16, 6)], C[1]); P([q(-14, -10), q(3, -10), q(21, -4 - 4 * jaw), q(1, 0)], C[2]); P([q(-14, 6), q(2, 4), q(19, 5 + 9 * jaw), q(0, 13)], C[2]); P([q(-8, -10), q(-30, -25), q(-14, -5)], C[3]); P([q(-14, -4), q(-32, -6), q(-15, 3)], C[3]); D(...q(1, -6), 3 * k, WHITE); D(...q(2, -6), 1.2 * k, X.black); for (let i = 0; i < 3; i++) P([q(7 + i * 5, -1), q(9 + i * 5, 4), q(11 + i * 5, -2)], WHITE); L(...q(-14, -10), ...q(21, -4 - 4 * jaw), WHITE); };
const serpent = (path, from, to, w) => { if (to - from < 0.04) return; swath(path, w, from, to, C[2], C[3], C[0], 18); for (let i = 0; i < 6; i++) { const k = from + (to - from) * i / 7; const [x, y] = path(k); P([[x - 3, y - w * 0.4], [x, y - w * 0.95], [x + 3, y - w * 0.4]], C[3]); } };
const drops = (t, n, v, y = -6) => thrown(t, n, -PI / 2, 5.6, v, (x, y1) => { D(x, y1, 2.6, C[3]); D(x - 0.8, y1 - 0.8, 1, WHITE); }, { y });
const roar = d(
  () => { const f = si(0, IN); gone(0.45, 0.65, () => dragonHead(-60 + 46 * f, -44 + 34 * f, 0.6, 1.25, 0.8 - 0.6 * s(IN, IN + 0.08))); contact(IN, 0, -6, 12); drops(IN, 18, 70); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 88); const f = so(0, IN + 0.1); gone(0.6, 0.82, () => serpent((k) => [-108 + 92 * k, -46 + 32 * k + 16 * sin(k * 9 - u * 14) * (1 - k)], max(0, f - 0.85), f, 13)); shock(IN, 0, -6, 60, C[3], 6); },
);
const coil = (k) => { const an = k * 9.4 + u * 7; return [cos(an) * (40 - 14 * k), 20 - 44 * k + sin(an) * 9]; };
const nest = d(
  () => { const g = so(0, IN + 0.08); gone(0.62, 0.84, () => { const [x, y] = coil(g); for (let i = 1; i < 30; i++) { const a = coil(g * (i - 1) / 30), b = coil(g * i / 30); if (sin(g * i / 30 * 9.4 + u * 7) > 0) B(a[0], a[1], b[0], b[1], 6 * (0.4 + 0.6 * i / 30), C[2]); } dragonHead(x, y, -0.3, 0.8); }); contact(IN, 0, -6, 9); drops(IN, 14, 60); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.62, 0.84, () => { serpent(coil, 0, so(0, IN + 0.08), 9); for (let i = 0; i < 3; i++) O(0, 20, (20 + i * 17) * so(0, IN), 2.4, i % 2 ? C[3] : C[2]); }); },
);
const cradle = d(
  () => { const g = so(0, IN); gone(0.56, 0.74, () => { O(0, 4 - 14 * g, 30 * g, 4, C[3]); O(0, 4 - 14 * g, 25 * g, 1.4, WHITE); crescent(0, 4 - 14 * g, 22 * g, PI + 0.6, 3, WHITE); }); contact(IN, 0, -8, 9); contact(0.55, 0, -10, 12); burst(0.55, 0, -10, 54, 12, C[3]); drops(0.55, 20, 76, -10); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 84); gone(0.56, 0.72, () => D(0, 4 - 14 * so(0, IN), 36 * so(0, IN), C[1])); gone(0.7, 0.9, () => { for (const dir of [-1, 1]) swath((k) => [dir * (52 - 28 * sin(k * 2.6)), 26 - 60 * k], 8, 0, so(0.05, IN + 0.1), C[2], C[3], C[0]); }); },
);
const armor = d(
  () => { const f = si(0, IN); gone(0.55, 0.74, () => { const x = -78 + 86 * f; B(x - 70, -8, x, -8, 6, X.steel); L(x - 70, -10, x, -10, WHITE); P([[x + 18, -8], [x - 4, -18], [x + 2, -8], [x - 4, 2]], C[3]); P([[x + 14, -9], [x, -14], [x + 2, -9]], WHITE); }); contact(IN, 8, -8, 12); burst(IN, 8, -8, 54, 12, C[3]); drops(IN, 14, 70); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 88); gone(0.62, 0.86, () => { const o = so(0, IN); for (const dir of [-1, 1]) for (let i = 0; i < 5; i++) petal(dir * 12, -14, dir > 0 ? -1 + i * 0.32 : PI + 1 - i * 0.32, (62 - i * 8) * o, 8 * o, i % 2 ? X.steel : X.bone, C[3]); crescent(0, -12, 30 * o, -PI / 2, 4, C[3]); }); },
);
const wave = (g, H = 66, dir = 1) => { if (g <= 0.02) return; const pts = [[-108 * dir, 26]]; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push([dir * (-108 + 150 * k * g), 26 - H * g * sin(k * PI * 0.72) - 3 * sin(i * 2 + u * 30)]); } pts.push([dir * (-108 + 150 * g), 26]); P(pts, C[1]); for (let i = 1; i < pts.length - 2; i++) { B(...pts[i], ...pts[i + 1], 4, C[3]); if (i % 2) D(pts[i][0], pts[i][1] - 3, 3, WHITE); } };
const noelleFin = fin("story_reader", 6303, "Sóng triều dâng từ phía sau, đầu hải long khổng lồ há miệng gầm và nhấn chìm mục tiêu",
  () => { hush(up(0, 0.08, 0.68, 0.92), 104); gone(0.66, 0.9, () => wave(so(0, 0.36), 74)); gone(0.66, 0.9, () => serpent((k) => [-104 + 78 * k, 16 - 46 * sin(k * 2.2) + 8 * sin(k * 9)], 0, so(0, HIT), 15)); },
  () => { const f = si(0, HIT); gone(0.55, 0.74, () => dragonHead(-64 + 40 * f, -28 + 18 * f, 0.34, 1.9, 0.9 - 0.7 * s(HIT, HIT + 0.08))); contact(HIT, 0, -8, 14); shock(HIT, 0, -8, 76, C[3], 8); drops(HIT, 26, 96); contact(0.46, 0, -8, 11); burst(0.46, 0, -8, 80, 14, C[3]); gone(0.62, 0.82, () => { const g = so(0.36, 0.5); for (let i = 0; i < 7; i++) { const x = -54 + i * 18; E(x, 26, 7 * g, (i % 2 ? 13 : 8) * g, C[2]); E(x, 24, 3 * g, 6 * g, WHITE); } }); roll(HIT, 0, 8, 90, C[2], C[3]); },
);

// ---- devil_hunter: Yami's black blade edged in light
const dark = (pts, w, from, to) => swath(pts, w, from, to, X.black, C[3], C[2], 20);
const katana = (x, y, an, k = 1) => { const [gx, gy] = at(x, y, an, -52 * k); B(gx, gy, x, y, 8 * k, C[3]); B(gx, gy, x, y, 5 * k, X.black); L(gx, gy, x, y, C[2]); B(...at(gx, gy, an + PI / 2, 6 * k), ...at(gx, gy, an - PI / 2, 6 * k), 3, X.gold); B(gx, gy, ...at(gx, gy, an, -14 * k), 4, X.brown); };
const cloak = d(
  () => { const f = si(0, IN); gone(0.5, 0.7, () => { katana(-70 + 82 * f, -6, 0, 1.25); for (let i = 0; i < 5; i++) { const x = -110 + 82 * f + i * 9; dark((k) => [x + 36 * k, -6 + (i - 2) * 5 + 5 * sin(k * 7 + u * 30 + i)], 4, 0, 1); } }); contact(IN, 4, -6, 12); chips(IN, 14, 0, 2.4, 84, [X.black, C[2], WHITE]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.56, 0.76, () => dark((k) => [-108 + 150 * k, -6], 20 * so(0, IN), 0, so(0, IN + 0.04))); shock(IN, 0, -6, 60, C[2], 7); },
);
const blackMoon = d(
  () => { contact(IN, 0, -6, 11); gone(0.5, 0.7, () => crescent(0, -6, 30 + 10 * so(IN, 0.4), -2.4 + 5 * so(0, IN + 0.1), 9, X.black, C[3])); burst(IN, 0, -6, 58, 10, C[3]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 88); gone(0.62, 0.84, () => { const g = so(0, IN); D(0, -16, 38 * g, C[3]); D(0, -16, 35 * g, X.black); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + u * 5; crescent(0, -16, 46 * g, an, 3, X.black, C[2]); } }); },
);
const avidya = d(
  () => { const f = so(0.02, IN + 0.04); gone(0.42, 0.62, () => dark((k) => at(20, 8, -3.3 + 2.6 * k, 40 + 8 * k), 13, 0, f)); contact(IN, 0, -10, 12); thrown(IN, 14, -PI / 3, 2.6, 82, (x, y, i) => P([[x - 3, y], [x, y - 7], [x + 3, y], [x, y + 3]], i % 2 ? X.black : C[3]), { y: -10 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.62, 0.84, () => { for (let i = 0; i < 3; i++) dark((k) => [-48 + i * 34 + 26 * k, 26 - 92 * k], 10 - i, 0, so(i * 0.04, IN + i * 0.04)); }); },
);
const yamiStar = ult("devil_hunter", 6304, "Thanh katana phủ ám ma giơ cao trước trăng đen, một đường chém cắt đôi không gian rồi bóng tối tràn ra",
  () => { hush(up(0, 0.2, 0.85, 1), 96, -16); F(1 - s(0.9, 1), () => { const g = so(0, 0.35); D(-18, -34, 30 * g, C[2]); D(-13, -38, 29 * g, X.black); katana(-30, -34 - 40 * so(0.1, 0.5), -PI / 2 - 0.25, 1.4); for (let i = 0; i < 8; i++) { const k = (u * 2 + i / 8) % 1; dark((t) => [-44 + i * 7 + 5 * sin(t * 6 + u * 20), 20 - 70 * k - 14 * t], 4, 0, 1); } }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 112); const f = so(0.06, HIT + 0.02); gone(0.7, 0.92, () => { dark((k) => [-112 + 224 * k, 40 - 90 * k], 26 - 10 * s(0.3, 0.6), 0, f); const g = so(0.4, 0.56); if (g > 0) dark((k) => [-112 + 224 * k, -54 + 84 * k], 17, 0, g); }); },
  () => { contact(HIT, 0, -8, 13); shock(HIT, 0, -8, 68, C[3], 6); contact(0.54, 0, -8, 15); burst(0.54, 0, -8, 98, 18, C[3], 4); shock(0.54, 0, -8, 92, C[2], 8); thrown(0.54, 26, 0, 6.3, 108, (x, y, i) => P([[x - 5, y + 2], [x, y - 6], [x + 6, y]], i % 2 ? X.black : C[3]), { y: -10 }); cracks(HIT, 8, 62); roll(0.54, 0, 10, 100, C[0], C[2]); },
);

// ---- murim_reborn: the northern sword, black wind and the pole star
const northStar = (x, y, r) => { star(x, y, r + 2, 0, C[1], 4, 0.24); star(x, y, r, 0, C[3], 4, 0.2); star(x, y, r * 0.55, PI / 4, C[2], 4, 0.3); D(x, y, r * 0.18, WHITE); };
const heaven = d(
  () => { const f = si(0, IN); gone(0.55, 0.75, () => sword(0, -70 + 88 * f, PI / 2, 66, 9)); contact(IN, 0, -6, 12); chips(IN, 12, -PI / 2, 4.6, 78, [C[2], C[3], WHITE]); cracks(IN, 6, 38); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.6, 0.8, () => { for (const dir of [-1, 1]) swath((k) => [dir * 34 * (1 - k * 0.6), -60 + 80 * k], 6, 0, so(0, IN), X.black, C[3], C[2]); }); shock(IN, 0, 18, 56, C[3], 5); },
);
const starThrust = d(
  () => { const f = si(0, IN); gone(0.42, 0.6, () => { sword(-72 + 82 * f, -6, 0, 58, 6); L(-100, -6, -72 + 82 * f, -6, C[3]); }); contact(IN, 6, -6, 9); gone(0.55, 0.75, () => northStar(6, -6, 34 * so(IN, IN + 0.1))); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 88); gone(0.62, 0.84, () => { const pts = [[-64, -40], [-44, -48], [-26, -40], [-8, -34], [-6, -12], [20, -8], [22, -30]]; pts.forEach(([x, y], i) => { const g = so(i * 0.025, i * 0.025 + 0.08); if (i && g > 0) L(...pts[i - 1], x, y, C[2]); northStar(x, y, 7 * g); }); }); },
);
const blackQi = d(
  () => { const f = so(0.02, IN + 0.1); gone(0.55, 0.75, () => crescent(-72 + 54 * f, -6, 30, 0, 11, X.black, C[3])); contact(IN, 0, -6, 11); burst(IN, 0, -6, 54, 9, C[3]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.62, 0.84, () => { for (let i = 0; i < 4; i++) { const y = -30 + i * 15; swath((k) => [-110 + 170 * k, y + 7 * sin(k * 8 - u * 24 + i)], 6, max(0, s(0.2, 0.55)), so(i * 0.02, IN), X.black, C[2], C[1]); } }); },
);
const gale = (k = 1, H = 1) => { for (let i = 0; i < 6; i++) { const y = -52 * H + i * 17; swath((t) => [-116 + 232 * t, y + 9 * sin(t * 7 - u * 18 + i * 2)], (i % 2 ? 7 : 11) * k, max(0, s(0.3, 0.9) * 1.2 - 0.2), so(i * 0.025, 0.22 + i * 0.025), i % 2 ? X.black : C[1], C[3], C[0], 16); } };
const flakes = (n) => { for (let i = 0; i < n; i++) { const x = ((i * 47 + u * 210) % 220) - 110, y = -62 + ((i * 29 + u * 70) % 88); glint(x, y, 2 + (i % 3), C[3]); } };
const jinFin = fin("murim_reborn", 6305, "Bảy sao Bắc Đẩu nối thành đường kiếm, thanh Bắc Thiên kiếm khổng lồ giáng xuống giữa cuồng phong đen",
  () => { hush(up(0, 0.08, 0.66, 0.92), 102); gone(0.7, 0.92, () => gale(1, 0.9)); gone(0.6, 0.8, () => northStar(0, -42, 30 * so(0, 0.16))); },
  () => { const f = si(0.03, HIT); gone(0.62, 0.82, () => sword(0, -100 + 122 * f, PI / 2, 82, 11)); contact(HIT, 0, -8, 14); shock(HIT, 0, 10, 80, C[3], 7); burst(HIT, 0, -8, 70, 14, C[2]); cracks(HIT, 9, 60); contact(0.45, 0, -8, 10); for (let i = 0; i < 7; i++) { const t = 0.3 + i * 0.03, g = so(t, t + 0.08); if (g > 0) gone(0.64, 0.84, () => northStar(-66 + i * 22, -42 + 13 * sin(i * 1.3), 8 * g)); } chips(0.45, 20, -PI / 2, 5.6, 96, [X.black, C[2], C[3], WHITE]); roll(HIT, 0, 8, 90, C[0], C[2]); },
);
const jinStar = ult("murim_reborn", 6306, "Sao Bắc cực bừng sáng trên trời tuyết, kiếm khách rút kiếm, cuồng phong đen quét ngang và bảy kiếm quang giáng xuống",
  () => { hush(up(0, 0.2, 0.85, 1), 64, -16); F(1 - s(0.9, 1), () => { northStar(-20, -48, 24 * so(0, 0.3)); for (let i = 0; i < 6; i++) { const g = so(0.2 + i * 0.05, 0.34 + i * 0.05), x = -70 + i * 16, y = -20 - 10 * sin(i * 1.1); northStar(x, y, 6 * g); if (i) L(x - 16, -20 - 10 * sin(i * 1.1 - 1.1), x, y, C[2]); } sword(-28, 22, PI / 2, 50 * so(0.45, 0.75), 7); flakes(9); }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 112); gone(0.74, 0.94, () => { gale(1.7, 1); flakes(30); }); gone(0.66, 0.82, () => { for (let i = 0; i < 6; i++) { const t = 0.2 + i * 0.045, f = si(t, t + 0.1), x = [-52, 50, -32, 34, -68, 68][i]; if (f > 0) sword(x, -110 + 134 * f, PI / 2, 56, 7); } }); },
  () => { contact(HIT, 0, -8, 12); const f = si(0.44, 0.56); if (u > 0.44) gone(0.74, 0.9, () => sword(0, -104 + 128 * f, PI / 2, 96, 14)); contact(0.56, 0, -8, 15); burst(0.56, 0, -8, 98, 18, C[3], 4); shock(0.56, 0, 0, 94, C[2], 8); cracks(0.56, 10, 68); chips(0.56, 24, -PI / 2, 5.8, 108, [X.black, C[2], C[3], WHITE]); roll(0.56, 0, 10, 100, C[0], C[2]); },
);

// ---- plum_swordsman: Mount Hua's plum blossoms under snow
const plum = (x, y, r, rot = 0) => { if (r < 1.5) return; flower(x, y, r + 1.6, 5, rot, C[1], C[1], C[1]); flower(x, y, r, 5, rot, X.pink, WHITE, X.gold); };
const petals = (t, n, v, y = -8) => thrown(t, n, 0, 6.3, v, (x, y1, i, g) => (i % 4 ? petal(x, y1, i + g * 9, 8, 3.4, i % 2 ? X.pink : X.bone) : plum(x, y1, 4.4, i + g * 5)), { y });
const thin = (A, M, Q, g, w = 4) => swath((k) => [(1 - k) * (1 - k) * A[0] + 2 * k * (1 - k) * M[0] + k * k * Q[0], (1 - k) * (1 - k) * A[1] + 2 * k * (1 - k) * M[1] + k * k * Q[1]], w, 0, g, C[3], WHITE, X.wine, 14);
const sixSwords = d(
  () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3, t = i * 0.02, f = si(t + 0.05, t + 0.19); gone(0.46, 0.64, () => { const [x, y] = at(0, -6, an, 58 - 48 * f); sword(x, y, an + PI, 30, 4); }); } contact(IN, 0, -6, 11); petals(IN, 16, 66); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 84); gone(0.62, 0.82, () => { O(0, -6, 52 * so(0, IN), 2.4, X.pink); for (let i = 0; i < 6; i++) plum(...at(0, -6, i * TAU / 6 + u * 2, 52 * so(0, IN)), 8 * so(0.1, IN + 0.1), u * 4); }); },
);
const whitePlum = d(
  () => { gone(0.46, 0.66, () => thin([-24, 24], [20, 4], [6, -44], so(0.02, IN + 0.04), 7)); contact(IN, 4, -8, 10); gone(0.66, 0.86, () => { for (let i = 0; i < 4; i++) { const g = so(IN + i * 0.04, IN + i * 0.04 + 0.1); plum([-10, 16, -4, 12][i], [6, -12, -26, -42][i], [9, 8, 11, 9][i] * g, i); } }); petals(IN, 12, 58); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.66, 0.86, () => { const g = so(0, IN); thin([-44, 26], [-20, 0], [-40, -46], g, 6); thin([44, 26], [22, -6], [38, -54], g, 6); for (let i = 0; i < 6; i++) plum((i % 2 ? 1 : -1) * (30 + 5 * (i % 3)), 10 - i * 11, 7 * so(IN - 0.04 + i * 0.02, IN + 0.1 + i * 0.02), i); }); },
);
const blizzard = d(
  () => { for (let i = 0; i < 3; i++) { const t = 0.06 + i * 0.07; gone(t + 0.16, t + 0.3, () => thin([-44, [-34, 14, -8][i]], [0, [8, -28, -40][i]], [42, [18, -26, 10][i]], so(t, t + 0.1), 5)); contact(t + 0.08, [-8, 8, 0][i], -8, 8); } petals(IN, 18, 72); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 88); gone(0.68, 0.9, () => { for (let i = 0; i < 26; i++) { const an = i * 0.95 + u * 9, r = (14 + (i % 7) * 7) * so(0, IN); const [x, y] = [cos(an) * r * 1.3, -8 + sin(an) * r * 0.6]; if (i % 3) petal(x, y, an + PI / 2, 9, 3.4, i % 2 ? X.pink : X.bone); else glint(x, y, 4, C[3]); } }); },
);
const branch = (pts, w) => { for (let i = 0; i < pts.length - 1; i++) { B(...pts[i], ...pts[i + 1], w * (1 - i / pts.length) + 2, X.black); B(...pts[i], ...pts[i + 1], w * (1 - i / pts.length), X.brown); } };
const tree = (g, k = 1) => { const q = (l) => l.map(([x, y]) => [x * k, 26 + (y - 26) * k]); const a1 = q([[-72, 26], [-66, -6], [-44, -30], [-16, -44], [14, -50]]), a2 = q([[-66, -6], [-84, -30], [-78, -52]]), a3 = q([[-44, -30], [-40, -56], [-22, -66]]); [a1, a2, a3].forEach((b, j) => branch(b.slice(0, 1 + Math.ceil((b.length - 1) * min(1, g * 1.4))), 8 - j * 2)); [...a1.slice(2), ...a2.slice(1), ...a3.slice(1), [-30, -38], [0, -54], [26, -46]].forEach(([x, y], i) => plum(x, y, 9 * k * so(0.1 + i * 0.012, 0.26 + i * 0.012), i)); };
const iseolFin = fin("plum_swordsman", 6307, "Cành mai vươn ra giữa tuyết, nở rộ rồi một đường kiếm lạnh chém qua, hoa rơi trắng trời",
  () => { hush(up(0, 0.08, 0.68, 0.92), 102); gone(0.72, 0.92, () => tree(so(0, 0.3))); },
  () => { contact(HIT, 0, -8, 13); gone(0.52, 0.72, () => thin([-60, 20], [6, -8], [50, -46], so(0.06, HIT + 0.04), 10)); shock(HIT, 0, -8, 62, X.pink, 6); contact(0.45, 0, -8, 12); gone(0.6, 0.8, () => thin([60, 18], [-6, -10], [-50, -44], so(0.34, 0.48), 9)); burst(0.45, 0, -8, 74, 14, X.pink); petals(0.45, 26, 100); for (let i = 0; i < 16; i++) { const g = s(0.3, 1), x = -80 + i * 11; F(1 - s(0.8, 1), () => petal(x + 8 * sin(u * 8 + i), -66 + ((i * 23) % 40) + 56 * g, i + u * 5, 6 * s(0.3, 0.4), 2.4, i % 2 ? X.pink : X.bone)); } roll(HIT, 0, 7, 80, C[2], WHITE); },
);
const iseolStar = ult("plum_swordsman", 6308, "Trăng lạnh lên, mai khô nở trong tuyết, kiếm vẽ đóa mai khổng lồ rồi hoa vỡ tung",
  () => { hush(up(0, 0.2, 0.85, 1), 98, -16); F(1 - s(0.9, 1), () => { const g = so(0, 0.3); D(-6, -46, 20 * g, X.ice); D(0, -50, 17 * g, C[1]); tree(so(0.15, 0.9), 0.85); flakes(16); }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 112); gone(0.72, 0.94, () => { tree(1, 1.15); flakes(22); }); gone(0.62, 0.8, () => { for (let i = 0; i < 5; i++) { const t = 0.08 + i * 0.05, an = -PI / 2 + i * TAU / 5; thin([0, -8], at(0, -8, an - 0.75, 84), at(0, -8, an, 62), so(t, t + 0.1), 9); thin(at(0, -8, an, 62), at(0, -8, an + 0.75, 84), [0, -8], so(t + 0.05, t + 0.15), 9); } }); },
  () => { contact(HIT, 0, -8, 11); contact(0.56, 0, -8, 15); gone(0.6, 0.74, () => plum(0, -8, 44 * so(0.5, 0.58), u * 2)); burst(0.56, 0, -8, 98, 18, X.pink, 4); shock(0.56, 0, -8, 92, X.pink, 8); petals(0.56, 34, 110, -10); roll(0.56, 0, 10, 100, C[2], WHITE); },
);

export const d4aPictures = {
  wind_yuno: { tornado, shower, crest },
  story_reader: { roar, nest, cradle, armor },
  devil_hunter: { cloak, blackMoon, avidya },
  murim_reborn: { heaven, starThrust, blackQi },
  plum_swordsman: { sixSwords, whitePlum, blizzard },
};
export const windYunoFinish = yunoFin;
export const windYunoStar1 = yunoStar;
export const storyReaderFinish = noelleFin;
export const devilHunterStar1 = yamiStar;
export const murimRebornFinish = jinFin;
export const murimRebornStar1 = jinStar;
export const plumSwordsmanFinish = iseolFin;
export const plumSwordsmanStar1 = iseolStar;
