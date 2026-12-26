// Cheon Yeo-woon, Raizel, Igris, Cid Kagenou and Okumura Rin: their own pictures for the blows that wore the shared stroke.
import { u, C, X, s, so, si, up, at, B, L, D, E, O, R, S as P, F, puff, cracks, star, glint, sword, crescent, flame, palm, hexa, petal, Z, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, chips, gone } from "./_lead.js";
import { d, fin, ult, circle, column, shock, burst } from "./std-d3-kit.js";

const moteUp = (n, c, x0 = 80, h = 60) => { for (let i = 0; i < n; i++) { const g = (u * 1.7 + i / n) % 1; D(((i * 0.618) % 1 - 0.5) * 2 * x0, 24 - h * g, 3 * (1 - g) + 0.6, c); } };

// ---- nano_demon: the heavenly demon's palm and the nano machine
const demonPalm = (x, y, r, an) => { const q = (l, w) => [x + cos(an) * l - sin(an) * w, y + sin(an) * l + cos(an) * w]; const hand = (g, c) => { D(x, y, r * 0.55 + g, c); for (let i = 0; i < 4; i++) { const w = (i - 1.5) * r * 0.32; B(...q(r * 0.2, w), ...q(r * (i % 3 ? 1.25 : 1.05), w * 1.35), r * 0.24 + g, c); } B(...q(-r * 0.1, r * 0.4), ...q(r * 0.45, r * 0.95), r * 0.26 + g, c); }; hand(8, X.red); hand(3, X.black); for (let i = 0; i < 3; i++) L(...q(-r * 0.3 + i * r * 0.18, -r * 0.3), ...q(r * 0.3, -r * 0.1 + i * r * 0.2), X.red); };
const nanoHex = (n, r, g, spin = 0) => { for (let i = 0; i < n; i++) { const an = i * TAU / n + spin; hexa(cos(an) * r, -8 + sin(an) * r * 0.66, 7 * g, C[3], C[1], 0.7); } };
const demonPalmHit = d(
  () => { const f = si(0, IN); gone(0.46, 0.66, () => demonPalm(-74 + 68 * f, -8, 24, 0)); contact(IN, 6, -8, 12); shock(IN, 6, -8, 50, X.red, 5); },
  () => { hush(up(0, 0.06, 0.56, 0.84), 82); gone(0.6, 0.82, () => { for (let i = 0; i < 3; i++) { const g = so(IN + i * 0.04, IN + i * 0.04 + 0.16); if (g > 0 && g < 1) O(8, -8, 16 + 46 * g, 5 * (1 - g) + 1, i % 2 ? X.black : X.red); } for (let i = 0; i < 5; i++) L(-110, -30 + i * 11, -110 + 90 * so(0, IN), -30 + i * 11, X.wine); }); },
);
const demonQi = d(
  () => { const f = so(0.02, IN + 0.06); gone(0.5, 0.72, () => swath((k) => [-22 + 44 * k + 14 * sin(k * PI), 30 - 90 * k], 13, max(0, f - 0.75), f, X.black, X.red, X.wine, 18)); contact(IN, 4, -8, 11); chips(IN, 14, -PI / 2, 3, 86, [X.black, X.red, WHITE]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.64, 0.86, () => { column(0, 34, 84 * so(0, IN), [X.wine, X.red, X.black]); }); scar(IN, -36, 36, 4); },
);
const analysis = d(
  () => { const g = so(0, IN); const r = 46 - 26 * g; gone(0.5, 0.72, () => { for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { B(dx * r, -8 + dy * r, dx * (r - 12), -8 + dy * r, 4, C[3]); B(dx * r, -8 + dy * r, dx * r, -8 + dy * (r - 12), 4, C[3]); } L(-r - 14, -8, -r + 8, -8, C[3]); L(r - 8, -8, r + 14, -8, C[3]); }); contact(IN, 0, -8, 11); const f = si(IN - 0.1, IN); if (u < IN + 0.14) B(-106, -8, -106 + 106 * f, -8, 5 * (1 - s(IN, IN + 0.14)), C[3]); thrown(IN, 14, 0, 6.3, 70, (x, y) => R(x - 2.5, y - 2.5, 5, 5, C[3]), { y: -8 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.62, 0.82, () => { for (let i = 0; i < 9; i++) L(-70, -46 + i * 9, -70 + 140 * so(i * 0.012, IN), -46 + i * 9, C[1]); nanoHex(6, 52, so(0.05, IN), u * 3); }); },
);
const nanoFin = fin("nano_demon", 6311, "Nanomachine ghép lưới quanh mục tiêu, bàn tay Thiên Ma khổng lồ giáng xuống từ trời",
  () => { hush(up(0, 0.08, 0.66, 0.92), 104); gone(0.66, 0.86, () => { nanoHex(10, 66, so(0, 0.14), u * 2); for (let i = 0; i < 9; i++) flame(-64 + i * 16, 26, (24 + 20 * sin(i * 1.7 + u * 20)) * so(0.02, 0.2), 0.2 * sin(u * 25 + i)); }); },
  () => { const f = si(0.03, HIT); gone(0.56, 0.74, () => demonPalm(0, -84 + 60 * f, 36, PI / 2)); contact(HIT, 0, -6, 14); shock(HIT, 0, 4, 82, X.red, 8); cracks(HIT, 9, 62); chips(HIT, 18, -PI / 2, 5.4, 92, [X.black, X.red, C[3]]); contact(0.45, 0, -8, 10); burst(0.45, 0, -8, 72, 14, X.red); thrown(0.45, 20, 0, 6.3, 88, (x, y) => hexa(x, y, 3.6, C[3], C[2], 0.9), { y: -8 }); roll(HIT, 0, 8, 88, C[0], C[2]); },
);
const nanoStar = ult("nano_demon", 6312, "Ma khí đỏ đen bốc lên, nanomachine ghép thành thanh ma kiếm khổng lồ rồi bổ xuống nghiền nát",
  () => { hush(up(0, 0.2, 0.85, 1), 56, -16); F(1 - s(0.9, 1), () => { for (let i = 0; i < 4; i++) flame(-38 + i * 10, 24, 20 + 10 * sin(i * 2 + u * 15), 0.2 * sin(u * 22 + i)); for (let i = 0; i < 14; i++) { const g = so(0.1 + i * 0.03, 0.3 + i * 0.03), tx = -22 + (i % 2 ? 7 : -7), ty = 18 - i * 5; hexa(tx + (1 - g) * cos(i * 2.4) * 70, ty + (1 - g) * sin(i * 2.4) * 50, 6, C[3], C[2], 0.9); } F(s(0.62, 0.78), () => sword(-22, -56, -PI / 2, 66, 8)); }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 112); gone(0.74, 0.94, () => { for (let i = 0; i < 40; i++) { const x = -108 + (i % 10) * 24 + (Math.floor(i / 10) % 2) * 12, y = 20 - Math.floor(i / 10) * 22; if (Math.abs(x) > 24 || y < -36) hexa(x, y, 11 * so(0.02 + (i % 10) * 0.012, 0.2 + (i % 10) * 0.012), C[3], i % 3 ? X.wine : X.black, 0.9); } nanoHex(12, 80, so(0.1, 0.3), -u * 2); for (const d0 of [-1, 1]) swath((k) => [d0 * (22 + 84 * k), 22 - 92 * k * so(0.08, 0.34) + 14 * sin(k * 7 - u * 16)], 13, 0, so(0.08, 0.34), X.black, X.red, X.wine); }); },
  () => { const f = si(0.06, HIT); gone(0.5, 0.66, () => sword(0, -104 + 126 * f, PI / 2, 92, 15)); contact(HIT, 0, -8, 13); shock(HIT, 0, -8, 68, X.red, 6); cracks(HIT, 8, 58); const g = si(0.42, 0.55); if (u > 0.42) gone(0.66, 0.8, () => demonPalm(0, -92 + 64 * g, 46, PI / 2)); contact(0.55, 0, -8, 15); burst(0.55, 0, -8, 98, 18, X.red, 4); shock(0.55, 0, 6, 94, X.red, 9); chips(0.55, 26, -PI / 2, 5.8, 108, [X.black, X.red, C[3], WHITE]); gone(0.8, 0.96, () => { const g = so(0.55, 0.66); if (g > 0) for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + u; P([at(0, -8, an - 0.1, 26), at(0, -8, an, 26 + 92 * g), at(0, -8, an + 0.1, 26)], i % 2 ? X.red : X.wine); } }); roll(0.55, 0, 10, 100, C[0], C[2]); },
);

// ---- noble_vampire: the blood field, spears and the noble's command
const moon = (x, y, r) => { D(x, y, r + 3, X.wine); D(x, y, r, X.red); D(x - r * 0.3, y - r * 0.25, r * 0.2, X.wine); D(x + r * 0.35, y + r * 0.2, r * 0.14, X.wine); O(x, y, r, 1.4, X.pink); };
const bloodSpear = (x, y, an, len, w) => { const q = (l, s2) => [x + cos(an) * l - sin(an) * s2, y + sin(an) * l + cos(an) * s2]; P([q(0, 0), q(-w * 2.6, w), q(-len, 0.8), q(-w * 2.6, -w)], X.wine); P([q(-1, 0), q(-w * 2.4, w * 0.55), q(-len * 0.8, 0), q(-w * 2.4, -w * 0.3)], X.red); L(...q(-2, -1), ...q(-len * 0.6, -1), X.pink); };
const bloodDrops = (t, n, v, y = -8) => thrown(t, n, -PI / 2, 5.8, v, (x, y1, i) => { D(x, y1, 2.8 - (i % 3) * 0.5, X.red); P([[x - 2, y1], [x, y1 - 6], [x + 2, y1]], X.red); }, { y });
const field = d(
  () => { const g = so(0, IN); for (let i = 0; i < 5; i++) { const x = -44 + i * 22, h = [30, 46, 62, 42, 28][i] * so(i * 0.02 + 0.02, i * 0.02 + 0.18); gone(0.55, 0.78, () => { if (i !== 2) bloodSpear(x, 26 - h, -PI / 2, h, 6); }); } contact(IN, 0, -6, 11); bloodDrops(IN, 16, 70); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 88); gone(0.62, 0.84, () => { const g = so(0, IN); circle(0, 24, 60 * g, u * 3, X.red, 7, 3); E(0, 25, 52 * g, 7 * g, X.wine); }); },
);
const spearShot = d(
  () => { const f = si(0, IN); gone(0.5, 0.7, () => { bloodSpear(-60 + 82 * f, -8, 0, 74, 9); L(-112, -8, -60 + 30 * f, -8, X.wine); }); contact(IN, 6, -8, 12); thrown(IN, 16, 0, 2.2, 92, (x, y) => { D(x, y, 2.4, X.red); }, { y: -8 }); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.56, 0.76, () => { for (const dir of [-1, 1]) swath((k) => [-100 + 112 * k, -8 + dir * 16 * (1 - k) * (1 + sin(k * 12 - u * 30) * 0.4)], 5, 0, so(0, IN), X.wine, X.red, X.black); }); shock(IN, 0, -8, 56, X.red, 6); },
);
const soulBlade = d(
  () => { for (let i = 0; i < 3; i++) { const t = i * 0.05, f = si(t + 0.02, t + 0.18); gone(t + 0.3, t + 0.46, () => { const an = [2.2, 0.95, PI / 2][i]; const [x, y] = at(0, -8, an, -62 * (1 - f) + 14); sword(x, y, an, 44, 6); }); contact(t + 0.18, 0, -8, 9); } bloodDrops(IN, 12, 62); },
  () => { hush(up(0, 0.06, 0.62, 0.88), 86); gone(0.66, 0.86, () => { const g = so(0, IN); moon(0, -34, 22 * g); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + u * 3; petal(0, -34, an, 46 * g, 6 * g, X.wine, X.red); } }); },
);
const pressure = (g, w = 40, c = X.wine) => { if (g <= 0) return; for (let i = 0; i < 7; i++) { const x = -w + i * w / 3, y = -100 + 124 * g; B(x, -100, x, y - (i % 2) * 10, i % 2 ? 5 : 8, c); L(x, -90, x, y - 8, X.red); } };
const raiFin = fin("noble_vampire", 6313, "Trăng máu mở ra, uy áp đỏ dội từ trời xuống khiến đối thủ phải quỳ, mặt đất nứt toác",
  () => { hush(up(0, 0.08, 0.68, 0.92), 104); gone(0.72, 0.92, () => { moon(0, -48, 30 * so(0, 0.2)); pressure(so(0.06, HIT + 0.03), 62); }); },
  () => { contact(HIT, 0, -8, 14); gone(0.55, 0.72, () => { for (let i = 0; i < 3; i++) { const g = (s(HIT, 0.6) * 2 + i / 3) % 1; O(0, 24, 20 + 46 * g, 3 * (1 - g) + 0.6, X.red); } }); cracks(HIT, 10, 68); shock(HIT, 0, 20, 84, X.red, 8); contact(0.45, 0, -8, 11); for (let i = 0; i < 6; i++) { const x = [-58, -40, -26, 28, 42, 60][i], g = so(0.42 + i * 0.012, 0.54 + i * 0.012); gone(0.68, 0.86, () => { if (g > 0.05) bloodSpear(x, 26 - (30 + (i % 3) * 12) * g, -PI / 2, (30 + (i % 3) * 12) * g, 6); }); } bloodDrops(0.45, 24, 96); roll(HIT, 0, 8, 90, C[0], X.wine); },
);
const raiStar = ult("noble_vampire", 6314, "Trăng máu dâng sau cặp cánh đỏ, huyết thương vây kín bầu trời rồi đồng loạt giáng xuống theo mệnh lệnh",
  () => { hush(up(0, 0.2, 0.85, 1), 100, -16); F(1 - s(0.9, 1), () => { const g = so(0, 0.35); moon(-14, -38, 30 * g); for (const dir of [-1, 1]) for (let i = 0; i < 5; i++) { const an = (dir > 0 ? 0 : PI) + dir * (-1.1 + i * 0.34); petal(-14, -26, an, (54 - i * 7) * so(0.3, 0.6), 7, i % 2 ? X.red : X.wine, X.pink); } for (let i = 0; i < 10; i++) { const k = (u * 1.5 + i / 10) % 1; petal(-60 + i * 12, -60 + 80 * k, k * 9 + i, 6, 3, i % 2 ? X.red : X.pink); } }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 112); gone(0.74, 0.94, () => moon(0, -50, 38 * so(0, 0.18))); gone(0.62, 0.78, () => { for (let i = 0; i < 10; i++) { const x = (i < 5 ? -92 + i * 17 : 24 + (i - 5) * 17), t = 0.12 + i * 0.022, f = si(t, t + 0.12); if (f > 0) bloodSpear(x, -60 + 84 * f, PI / 2, 52, 7); } }); },
  () => { contact(HIT, 0, -8, 11); const f = si(0.44, 0.56); if (u > 0.44) gone(0.7, 0.86, () => bloodSpear(0, -84 + 108 * f, PI / 2, 110, 15)); contact(0.56, 0, -8, 15); burst(0.56, 0, -8, 98, 18, X.red, 4); shock(0.56, 0, 8, 94, X.red, 9); cracks(0.56, 10, 68); bloodDrops(0.56, 34, 112); gone(0.78, 0.94, () => { const g = so(0.56, 0.66); if (g > 0) for (let i = 0; i < 9; i++) { const x = -80 + i * 20; if (Math.abs(x) > 14) bloodSpear(x, 26 - (26 + (i % 3) * 14) * g, -PI / 2, (26 + (i % 3) * 14) * g, 7); } }); roll(0.56, 0, 10, 100, C[0], X.wine); },
);

// ---- solo_iron: Igris, the red knight commander
const great = (x, y, an, len, w = 11) => { const [gx, gy] = at(x, y, an, -len), nx = -sin(an), ny = cos(an); const tip = at(x, y, an, -w * 1.4); P([[x, y], [tip[0] + nx * w * 0.7, tip[1] + ny * w * 0.7], [gx + nx * w * 0.7, gy + ny * w * 0.7], [gx - nx * w * 0.7, gy - ny * w * 0.7], [tip[0] - nx * w * 0.7, tip[1] - ny * w * 0.7]], X.black); B(gx, gy, ...tip, w * 0.8, X.steel); L(gx, gy, x, y, X.red); L(gx + nx * w * 0.3, gy + ny * w * 0.3, tip[0] + nx * w * 0.3, tip[1] + ny * w * 0.3, WHITE); B(gx - nx * w * 1.3, gy - ny * w * 1.3, gx + nx * w * 1.3, gy + ny * w * 1.3, 5, X.red); B(gx, gy, ...at(gx, gy, an, -len * 0.26), 5, X.black); D(...at(gx, gy, an, -len * 0.28), 4, X.red); };
const helm = (x, y, k) => { const q = (l) => l.map(([px, py]) => [x + px * k, y + py * k]); P(q([[-16, 14], [-18, -8], [-8, -20], [8, -20], [18, -8], [16, 14], [0, 22]]), X.black); P(q([[-13, 11], [-15, -7], [-7, -16], [7, -16], [15, -7], [13, 11], [0, 17]]), X.wine); P(q([[-12, -6], [12, -6], [10, 0], [2, -1], [0, 14], [-2, -1], [-10, 0]]), X.black); for (const d0 of [-1, 1]) D(x + d0 * 6 * k, y - 3 * k, 2 * k, X.gold); swath((t) => [x - 30 * k * t * t + 3 * sin(u * 20 + t * 5) * k, y - 18 * k - 14 * k * sin(t * 2.4) + 16 * k * t * t], 9 * k, 0, 1, X.red, X.pink, X.wine, 10); };
const redArc = (f, w, from, to) => swath(f, w, from, to, X.red, WHITE, X.black, 20);
const commander = d(
  () => { const f = si(0.02, IN); gone(0.55, 0.75, () => { const an = -1.9 + 3.3 * f; great(...at(-6, -16, an, 34), an, 62); redArc((k) => at(-6, -16, -1.9 + 3.3 * k, 40), 9, max(0, f - 0.7), f); }); contact(IN, 4, -4, 12); chips(IN, 14, -PI / 3, 3, 84, [X.red, X.steel, WHITE]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.62, 0.82, () => redArc((k) => at(-6, -16, -2.6 + 4.4 * k, 56), 14, 0, so(0.04, IN + 0.04))); cracks(IN, 6, 40); roll(IN, 0, 6, 60, C[0], C[2]); },
);
const lunge = d(
  () => { const f = si(0, IN); gone(0.45, 0.65, () => { great(-50 + 74 * f, -8, 0, 62, 10); for (let i = 0; i < 3; i++) L(-112, -18 + i * 10, -50 + 30 * f - i * 8, -18 + i * 10, X.red); }); contact(IN, 8, -8, 12); burst(IN, 8, -8, 54, 10, X.red); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.56, 0.76, () => redArc((k) => [-108 + 150 * k, -8], 20, 0, so(0, IN + 0.04))); shock(IN, 0, -8, 62, X.red, 6); },
);
const whirl = d(
  () => { const g = so(0, IN + 0.12); gone(0.5, 0.72, () => { const an = -2.6 + g * TAU; great(cos(an) * 46, -8 + sin(an) * 20, an, 40, 8); }); contact(IN, 0, -8, 11); chips(IN, 16, 0, 6.3, 74, [X.red, X.wine, WHITE]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.62, 0.84, () => { const g = so(0, IN + 0.12); for (let j = 0; j < 2; j++) redArc((k) => at(0, -6 - j * 18, -2.6 + g * TAU - 4.6 * (1 - k) + j * 2.2, 52 - j * 12).map((v, n) => (n ? -6 - j * 18 + (v + 6 + j * 18) * 0.42 : v)), 9 - j * 3, 0, 1); }); },
);
const igrisFin = fin("solo_iron", 6315, "Đại kiếm của Igris cắm xuống giữa ngọn lửa bóng tối, hai nhát chém đỏ chữ X khép lại",
  () => { hush(up(0, 0.08, 0.68, 0.92), 104); gone(0.72, 0.92, () => { for (let i = 0; i < 9; i++) flame(-64 + i * 16, 26, (20 + 34 * sin(PI * (i + 0.5) / 9)) * so(HIT, 0.34) * (1 + 0.2 * sin(u * 30 + i)), 0.2 * sin(u * 22 + i)); }); gone(0.6, 0.8, () => helm(0, -52, 1.3 * so(0, 0.16))); },
  () => { const f = si(0.04, HIT); gone(0.5, 0.66, () => great(0, -90 + 114 * f, PI / 2, 76, 13)); contact(HIT, 0, -8, 14); shock(HIT, 0, 16, 78, X.red, 7); cracks(HIT, 9, 58); contact(0.45, 0, -8, 12); gone(0.62, 0.84, () => { redArc((k) => [-62 + 124 * k, -56 + 80 * k], 11, 0, so(0.36, 0.48)); redArc((k) => [62 - 124 * k, -56 + 80 * k], 11, 0, so(0.43, 0.55)); }); burst(0.45, 0, -8, 70, 14, X.red); chips(0.45, 20, -PI / 2, 5.6, 96, [X.red, X.steel, X.black, WHITE]); roll(HIT, 0, 8, 88, C[0], C[2]); },
);
const igrisStar = ult("solo_iron", 6316, "Vũng bóng tối sôi lên, hiệp sĩ đỏ trỗi dậy quỳ gối tuốt đại kiếm rồi chém ba nhát xé sàn đấu",
  () => { hush(up(0, 0.2, 0.85, 1), 100, -16); F(1 - s(0.9, 1), () => { const g = so(0.1, 0.55), y = 30 - 60 * g; E(-24, 26, 46 * so(0, 0.2), 8, X.purple); E(-24, 26, 36 * so(0, 0.2), 6, X.black); for (let i = 0; i < 7; i++) flame(-58 + i * 11, 26, 18 + 14 * sin(i * 2 + u * 18), 0.2); helm(-24, y, 1.7); F(s(0.55, 0.7), () => great(10, -58 + 4 * sin(u * 12), -PI / 2, 68, 11)); }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 112); gone(0.72, 0.94, () => { helm(0, -48, 2.2 * so(0, 0.16)); for (let i = 0; i < 13; i++) flame(-96 + i * 16, 26, (20 + 22 * sin(i * 1.9 + u * 18)) * so(0.1, 0.3), 0.25 * sin(u * 24 + i)); }); },
  () => { contact(HIT, 0, -8, 12); gone(0.62, 0.8, () => redArc((k) => [-100 + 200 * k, -46 + 62 * k], 14, 0, so(0.06, HIT + 0.04))); contact(0.36, 0, -8, 11); gone(0.68, 0.84, () => redArc((k) => [100 - 200 * k, -50 + 66 * k], 14, 0, so(0.26, 0.4))); const f = si(0.46, 0.58); if (u > 0.46) gone(0.76, 0.92, () => great(0, -100 + 126 * f, PI / 2, 92, 16)); contact(0.58, 0, -8, 15); burst(0.58, 0, -8, 98, 18, X.red, 4); shock(0.58, 0, 10, 94, X.red, 9); cracks(0.58, 10, 70); chips(0.58, 26, -PI / 2, 5.8, 110, [X.red, X.steel, X.black, WHITE]); roll(0.58, 0, 10, 100, C[0], C[2]); },
);

// ---- shadow_atomic: the slime sword, the suit, the garden and the atomic
const goo = (path, w, from, to) => { if (to - from < 0.04) return; swath(path, w, from, to, X.purple, C[3], X.black, 18); for (let i = 1; i < 5; i++) { const [x, y] = path(from + (to - from) * i / 5); D(x + 4 * sin(u * 24 + i * 2), y + w * 0.7, 2.4, X.purple); D(x, y, w * 0.32, X.black); } };
const slimeSword = d(
  () => { const f = so(0.02, IN + 0.06); gone(0.5, 0.72, () => goo((k) => [-58 + 80 * k + 16 * sin(k * PI), 22 - 70 * k + 8 * sin(k * 9 - u * 30) * (1 - k)], 11, max(0, f - 0.8), f)); contact(IN, 2, -10, 11); thrown(IN, 16, -PI / 2, 5, 72, (x, y, i) => { D(x, y, 3.4 - (i % 3), X.purple); D(x - 1, y - 1, 1, C[3]); }, { y: -10 }); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.6, 0.8, () => crescent(0, -8, 46 * so(0, IN), -0.9, 8, X.black, C[3])); },
);
const slimeSuit = d(
  () => { for (let i = 0; i < 4; i++) { const t = i * 0.02, f = si(t, t + 0.18), y = -34 + i * 17; gone(0.44, 0.62, () => goo((k) => [-108 + 116 * f * k, y * (1 - k * k) - 6 * k * k], 5, 0, 1)); } contact(IN, 4, -6, 12); burst(IN, 4, -6, 56, 12, C[3]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.6, 0.82, () => { for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + u * 5, r = 62 - 24 * so(0, IN); crescent(0, -8, r, an, 5, X.black, X.purple); } }); shock(IN, 0, -8, 60, C[3], 5); },
);
const garden = d(
  () => { for (let i = 0; i < 6; i++) { const x = [-46, -30, -16, 18, 32, 48][i], g = so(i * 0.016 + 0.04, i * 0.016 + 0.2); gone(0.55, 0.76, () => sword(x, 26 - 44 * g - (i % 3) * 7 * g, -PI / 2 + x * 0.006, 44 * g, 4)); } contact(IN, 0, -6, 10); contact(IN + 0.12, 0, -8, 9); chips(IN, 14, -PI / 2, 3, 68, [X.purple, C[3], WHITE]); },
  () => { hush(up(0, 0.06, 0.62, 0.88), 88); gone(0.66, 0.86, () => { const g = so(0, IN); circle(0, 24, 58 * g, u * 3, X.purple, 7, 3); moteUp(14, C[3], 60, 66 * g); }); },
);
const atomicBall = (r) => { if (r < 3) return; D(0, -10, r + 4, X.purple); D(0, -10, r, C[3]); D(0, -10, r * 0.7, WHITE); for (let i = 0; i < 3; i++) O(0, -10, r * (1.15 + i * 0.22), 1.4, i % 2 ? C[3] : X.purple); };
const cidFin = fin("shadow_atomic", 6317, "Vòng phép tím co lại thành điểm, rồi quả cầu nguyên tử nở bung xé tung bóng tối",
  () => { hush(up(0, 0.08, 0.7, 0.94), 108); gone(0.6, 0.78, () => { const g = so(0, 0.3); circle(0, 24, 68 * (1 - 0.5 * g), u * 5, X.purple, 7, 3); for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + u * 3, r = 92 * (1 - so(0.02, 0.3)) + 12; L(...at(0, -10, an, r), ...at(0, -10, an, r + 18), C[3]); } }); gone(0.72, 0.9, () => { if (u > 0.36) atomicBall(46 * so(0.36, 0.56)); }); },
  () => { contact(HIT, 0, -10, 12); gone(0.36, 0.42, () => D(0, -10, 8 * so(HIT, 0.34), WHITE)); contact(0.38, 0, -10, 18); shock(0.38, 0, -10, 92, X.purple, 10); shock(0.46, 0, -10, 100, C[3], 6); burst(0.38, 0, -10, 92, 18, C[3], 4); cracks(0.4, 9, 66); chips(0.4, 22, 0, 6.3, 108, [X.purple, X.black, WHITE]); roll(0.4, 0, 10, 100, C[0], C[2]); },
);

// ---- blue_exorcist: Kurikara and the blue flames
const blue = (x, y, r, sway = 0) => { if (r < 3) return; for (const [c, k] of [[C[1], 1.14], [X.blue, 1], [X.ice, 0.66], [WHITE, 0.3]]) { const R0 = r * k; P([[x - R0 * 0.34, y], [x - R0 * 0.3, y - R0 * 0.4], [x - R0 * 0.05 + sway * R0 * 0.4, y - R0 * 0.7], [x + sway * R0, y - R0 * 1.2], [x + R0 * 0.16 + sway * R0 * 0.4, y - R0 * 0.6], [x + R0 * 0.36, y - R0 * 0.3], [x + R0 * 0.28, y], [x, y + R0 * 0.2]], c); } };
const kurikara = (x, y, an, k = 1) => { sword(x, y, an, 56 * k, 6 * k); for (let i = 0; i < 6; i++) { const [px, py] = at(x, y, an, -6 - i * 8 * k); blue(px, py, (11 - i * 0.7) * k, 0.4 * sin(u * 26 + i * 2)); } };
const bluePop = (t, n, v, y = -8) => thrown(t, n, -PI / 2, 5.8, v, (x, y1, i) => blue(x, y1, 7 + (i % 3) * 2, 0.4 * sin(i)), { y });
const draw = d(
  () => { const f = si(0, IN); gone(0.45, 0.65, () => kurikara(-58 + 82 * f, -8, 0, 1.2)); contact(IN, 8, -8, 12); bluePop(IN, 12, 66); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 82); gone(0.56, 0.78, () => swath((k) => [-110 + 150 * k, -8 + 4 * sin(k * 14 - u * 40)], 16, 0, so(0, IN + 0.03), X.blue, X.ice, C[0])); shock(IN, 0, -8, 56, X.ice, 5); },
);
const flameBurst = d(
  () => { for (let i = 0; i < 6; i++) { const t = i * 0.035, f = si(t, t + 0.12), y = -26 + ((i * 17) % 40); if (f < 1 && f > 0) { blue(-90 + 88 * f, y, 16, -0.9); } else if (f >= 1) { contact(t + 0.12, 2, y * 0.6 - 4, 8); gone(t + 0.2, t + 0.34, () => blue(-8 + (i % 3) * 8, y * 0.6 + 4, 20, 0.3 * sin(u * 30 + i))); } } bluePop(IN, 12, 60); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.62, 0.84, () => { const g = so(0.08, IN + 0.1); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + u * 2; blue(cos(an) * 44 * g, 4 + sin(an) * 22 * g, 24 * g, cos(an) * 0.6); } }); },
);
const bluePillar = d(
  () => { gone(0.55, 0.78, () => { for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) blue(-40 + i * 16, 26, 34 * so(0.04 + Math.abs(i - 2.5) * 0.02, IN), 0.25 * sin(u * 28 + i)); }); contact(IN, 0, -6, 12); bluePop(IN, 14, 76); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 88); gone(0.64, 0.86, () => column(0, 30, 92 * so(0, IN), [X.blue, X.ice, WHITE])); scar(IN, -42, 42, 4); },
);
const cross = (g0, g1, w) => { swath((k) => [-62 + 124 * k, -58 + 84 * k], w, 0, g0, X.blue, WHITE, C[0]); swath((k) => [62 - 124 * k, -58 + 84 * k], w, 0, g1, X.blue, WHITE, C[0]); };
const rinFin = fin("blue_exorcist", 6318, "Kurikara bùng lửa xanh chém chữ thập, cột lửa dựng lên quanh mục tiêu và tàn lửa rơi dần",
  () => { hush(up(0, 0.08, 0.68, 0.92), 104); gone(0.72, 0.92, () => { for (let i = 0; i < 9; i++) blue(-72 + i * 18, 26, (22 + 34 * sin(PI * (i + 0.5) / 9)) * so(HIT, 0.4), 0.3 * sin(u * 26 + i * 2)); }); },
  () => { contact(HIT, 0, -8, 13); gone(0.55, 0.74, () => cross(so(0.06, HIT + 0.04), so(0.3, 0.45), 14)); shock(HIT, 0, -8, 70, X.ice, 6); contact(0.45, 0, -8, 13); burst(0.45, 0, -8, 76, 14, X.ice); bluePop(0.45, 20, 92); for (let i = 0; i < 9; i++) { const g = s(0.5 + i * 0.02, 1); if (g > 0) F(1 - s(0.82, 1), () => blue(-70 + i * 17, -40 + 58 * g, 6, 0.5 * sin(u * 12 + i))); } roll(HIT, 0, 8, 86, C[0], C[2]); },
);
const rinStar = ult("blue_exorcist", 6319, "Kurikara được tuốt khỏi vỏ, ngọn lửa xanh có sừng trùm cả trời, một nhát chém làm nổ biển lửa",
  () => { hush(up(0, 0.2, 0.85, 1), 100, -16); F(1 - s(0.9, 1), () => { const g = so(0.1, 0.5); B(-38 - 24 * g, 2 + 14 * g, -8 - 24 * g, -26 + 14 * g, 9, X.black); B(-36 - 24 * g, 0 + 14 * g, -10 - 24 * g, -24 + 14 * g, 5, X.wine); kurikara(-20 + 24 * g, -46 - 14 * g, -PI / 2 + 0.6, 1.1); blue(-24, 26, 48 * so(0.45, 0.9), 0.15 * sin(u * 25)); }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 112); gone(0.72, 0.94, () => { blue(0, 26, 78 * so(0, 0.24), 0.1 * sin(u * 21)); for (const d0 of [-1, 1]) swath((k) => [d0 * (20 + 46 * k), -34 - 34 * sin(k * 2.4) * so(0.05, 0.25)], 10, 0, so(0.05, 0.25), X.blue, X.ice, C[0]); for (let i = 0; i < 8; i++) blue((i < 4 ? -96 + i * 18 : 42 + (i - 4) * 18), 26, 38 * so(0.1 + i * 0.015, 0.34), 0.3 * sin(u * 24 + i)); }); },
  () => { contact(HIT, 0, -8, 12); gone(0.56, 0.72, () => kurikara(...at(0, -10, -2.2 + 3.6 * so(0.05, HIT + 0.04), 40), -2.2 + 3.6 * so(0.05, HIT + 0.04), 1.3)); contact(0.55, 0, -8, 15); gone(0.66, 0.84, () => cross(so(0.46, 0.56), so(0.5, 0.6), 18)); burst(0.55, 0, -8, 98, 18, X.ice, 4); shock(0.55, 0, -8, 94, X.blue, 9); bluePop(0.55, 30, 112); cracks(HIT, 8, 60); roll(0.55, 0, 10, 100, C[0], C[2]); },
);

export const d4bPictures = {
  nano_demon: { demonPalm: demonPalmHit, demonQi, analysis },
  noble_vampire: { field, spearShot, soulBlade },
  solo_iron: { commander, lunge, whirl },
  shadow_atomic: { slimeSword, slimeSuit, garden },
  blue_exorcist: { draw, flameBurst, bluePillar },
};
export const nanoDemonFinish = nanoFin;
export const nanoDemonStar1 = nanoStar;
export const nobleVampireFinish = raiFin;
export const nobleVampireStar1 = raiStar;
export const soloIronFinish = igrisFin;
export const soloIronStar1 = igrisStar;
export const shadowAtomicFinish = cidFin;
export const blueExorcistFinish = rinFin;
export const blueExorcistStar1 = rinStar;
