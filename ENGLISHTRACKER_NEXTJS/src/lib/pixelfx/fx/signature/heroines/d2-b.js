// Ordinary heroes, batch 2 (B): Keqing, Lucy, Kaguya, Uta, Fern — their own blows, finisher and first-star ultimate.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, W, F, puff, star, glint, petal, flower, sword, heart, move, dances, sin, cos, PI, TAU, abs, min, max, clamp, WHITE } from "../heroes/_kit.js";
import { contact, hush, thrown, roll, scar, curve, swath } from "../heroes/_blow.js";

const ringOut = (t0, x, y, r, c = WHITE, w = 3) => { const q = s(t0, t0 + 0.3); if (q > 0 && q < 1) O(x, y, 8 + r * q, w * (1 - q) + 0.6, c, 1 - q); };
const burstLines = (t0, x, y, n, r0, r1, c, w = 3) => { const q = s(t0, t0 + 0.22); if (q > 0 && q < 1) for (let i = 0; i < n; i++) { const an = i * TAU / n + h(i), d = r0 + (r1 - r0) * so(t0, t0 + 0.22); B(...at(x, y, an, d * 0.6), ...at(x, y, an, d), w * (1 - q) + 0.6, i % 2 ? c : WHITE); } };
/** A straight flash across the target, thinning out. */
const flash = (t0, x0, y0, x1, y1, w, c) => { const g = so(t0, t0 + 0.06), q = s(t0 + 0.12, t0 + 0.34); if (g <= 0 || q >= 1) return; const x = x0 + (x1 - x0) * g, y = y0 + (y1 - y0) * g; B(x0, y0, x, y, w * (1 - q) + 0.6, c); L(x0, y0, x, y, WHITE, 1 - q); };

// ---- jade_lightning: a violet sword, lightning that stands where she threw her hairpin
const zig = (x0, y0, x1, y1, w, seed, c = C[2]) => { let x = x0, y = y0; for (let i = 1; i <= 5; i++) { const k = i / 5, j = i < 5 ? (h(seed + i) - 0.5) * 24 : 0, nx = x0 + (x1 - x0) * k + j, ny = y0 + (y1 - y0) * k + j * 0.4; B(x, y, nx, ny, w + 3, C[1]); B(x, y, nx, ny, w, c); L(x, y, nx, ny, WHITE); x = nx; y = ny; } };
const pin = (x, y, an, k = 1) => W(x, y, k, an, () => { P([[26, 0], [6, -6], [-8, 0], [6, 6]], C[1]); P([[22, 0], [6, -3.6], [-5, 0], [6, 3.6]], C[3]); B(-8, 0, -22, 0, 3.4, X.gold); D(-24, 0, 4.4, X.purple); D(-25, -1, 1.6, WHITE); });
const blade = (x, y, an, len = 46) => { sword(x, y, an, len, 3.2); L(...at(x, y, an, -len * 0.8), x, y, X.purple); };
const gem = (x, y, r, turn) => { if (r < 1) return; const pts = Array.from({ length: 6 }, (_, i) => at(x, y, turn + i * TAU / 6, i % 3 ? r * 0.62 : r * 1.15)); P(pts, C[1]); P(pts.map(([px, py]) => [x + (px - x) * 0.7, y + (py - y) * 0.7]), C[2]); P([pts[0], pts[1], [x, y]], C[3]); L(...pts[0], ...pts[3], WHITE); };
const keqing = {
  hairpin: {
    back: () => { const g = so(0.28, 0.4); F(1 - s(0.62, 0.86), () => { gem(0, -8, 30 * g, u * 3); for (let i = 0; i < 5; i++) zig(0, -8, ...at(0, -8, i * TAU / 5 + u, 54 * g), 2.4, i * 7); }); },
    front: () => { const f = si(0.04, 0.28); F(1 - s(0.5, 0.72), () => pin(-96 + 92 * f, -18 + 10 * f, 0.1, 1.5)); flash(0.06, -100, -20, -8, -8, 7, C[2]); contact(0.28, 0, -8, 13); burstLines(0.29, 0, -8, 10, 14, 46, C[3]); },
  },
  overtime: {
    back: () => { for (let i = 0; i < 3; i++) { const g = so(0.06 + i * 0.07, 0.2 + i * 0.07), q = s(0.34 + i * 0.07, 0.6 + i * 0.07), an = [-0.7, 0.55, -0.05][i]; if (q < 1) swath((k) => at(0, -6, an + (k < 0.5 ? PI : 0), abs(k - 0.5) * 140), 11 * (1 - q), q, g, C[2], C[3], C[1], 14); } },
    front: () => { const f = so(0.04, 0.3); F(1 - s(0.5, 0.7), () => blade(...at(0, -6, -2.4 + 4.2 * f, 42), -2.4 + 4.2 * f - 1.6, 38)); contact(0.28, 0, -8, 13); thrown(0.3, 14, 0, TAU, 70, (px, py, i) => { B(px, py, px + 5 * cos(i), py + 5 * sin(i), 2.4, i % 2 ? C[3] : X.purple); }, { y: -8, fall: 16 }); ringOut(0.3, 0, -8, 38, C[3]); },
  },
  mark: {
    back: () => { const g = so(0.02, 0.26); F(1 - s(0.68, 0.92), () => { for (const [r, d] of [[48, 1], [32, -1]]) { O(0, -8, r * (1.5 - 0.5 * g), 2, C[2]); for (let i = 0; i < 6; i++) gem(...at(0, -8, d * u * 4 + i * TAU / 6, r * (1.5 - 0.5 * g)), 4.4, i); } }); },
    front: () => { F(1 - s(0.58, 0.8), () => pin(0, -66 + 34 * si(0.06, 0.28), PI / 2, 1.3)); contact(0.3, 0, -8, 14); const g = so(0.3, 0.38); F(1 - s(0.52, 0.76), () => { if (g > 0) { zig(0, -96, 0, 22, 7 * g, 3); zig(-4, -20, -46 * g, 24, 3, 11); zig(4, -20, 46 * g, 24, 3, 19); } }); roll(0.32, 0, 6, 58, C[1], C[2]); },
  },
  heels: {
    back: () => { roll(0.3, -1, 6, 70, C[1], C[2]); F(1 - s(0.5, 0.74), () => { for (let i = 0; i < 4; i++) { const x = -90 + i * 26, g = so(0.04 + i * 0.05, 0.14 + i * 0.05); gem(x, 20, 9 * g, i); if (g > 0 && i) zig(x - 26, 20, x, 20, 2, i * 5); } }); },
    front: () => { const g = so(0.06, 0.28), q = s(0.32, 0.6); if (q < 1) swath((k) => [-96 + 140 * k, 20 - 26 * k * k - 8 * sin(PI * k)], 14 * (1 - q), q, g, X.purple, WHITE, C[1], 16); contact(0.28, 0, -4, 13); burstLines(0.29, 2, -4, 9, 14, 40, X.purple); thrown(0.3, 10, -0.5, 1.8, 76, (px, py, i) => glint(px, py, 4, i % 2 ? C[3] : WHITE), { y: -4 }); },
  },
  palace: {
    back: () => { const g = so(0.26, 0.4); F(1 - s(0.66, 0.9), () => { for (let i = -3; i <= 3; i++) { const x = i * 16, H = (50 - 9 * abs(i)) * g; P([[x - 7, 26], [x + i * 3, 26 - H], [x + 7, 26]], C[1]); P([[x - 3, 26], [x + i * 3, 33 - H], [x + 3, 26]], C[3]); } }); },
    front: () => { const f = si(0.06, 0.28); F(1 - s(0.52, 0.72), () => { blade(-30 * (1 - f), -70 + 88 * f, PI / 2 - 0.3 * (1 - f), 46); }); flash(0.1, -34, -92, 0, 18, 6, X.purple); contact(0.29, 0, 12, 15); ringOut(0.3, 0, 16, 46, C[3], 4); thrown(0.3, 12, -PI / 2, 3.4, 68, (px, py, i) => gem(px, py, 4.4, i), { y: 16, fall: 70 }); scar(0.3, -42, 42, 4); },
  },
};
export const jadeLightningStrike = dances("jade_lightning", "Keqing", keqing, "mark", 8401);
export const jadeLightningFinish = move("jade_lightning finish", {
  is: "Con dấu lôi ấn khổng lồ hiện sau boss, ba đường kiếm tím chéo nhau đóng lại", d: 0.85,
  back: () => { const g = so(0, 0.3); F(1 - s(0.66, 0.9), () => { const r = 58 * (1.4 - 0.4 * g); for (let i = 0; i < 4; i++) B(...at(0, -10, i * PI / 2 + u, r), ...at(0, -10, (i + 1) * PI / 2 + u, r), 4, C[2]); O(0, -10, r * 0.66, 2.4, C[3]); gem(0, -10, 24 * g, -u * 2); }); roll(0.4, 0, 7, 70, C[1], C[2]); },
  front: () => { [[-80, -54, 66, 22], [80, -54, -66, 22], [-92, -8, 92, -12]].forEach(([x0, y0, x1, y1], i) => flash(0.2 + i * 0.09, x0, y0, x1, y1, 11, i === 2 ? X.purple : C[2])); contact(0.4, 0, -10, 19); ringOut(0.41, 0, -10, 70, C[3], 5); thrown(0.41, 18, 0, TAU, 88, (px, py, i) => i % 2 ? gem(px, py, 4.6, i) : glint(px, py, 5, WHITE), { y: -10, fall: 40 }); },
}, 8402);
export const jadeLightningStar1 = move("jade_lightning star 1", {
  is: "Trâm lôi cắm giữa trời, mưa kiếm tím bổ theo tám hướng rồi một cột sét khổng lồ đánh xuống", d: 1.2,
  tell: () => { const g = so(0, 0.55); F(up(0, 0.12, 0.86, 1), () => { pin(0, -96 + 36 * g, PI / 2, 2.2 * g); for (let i = 0; i < 6; i++) if (g > 0.3) zig(0, -56, ...at(0, -56, i * TAU / 6 + u * 2, 46 * g), 2, i * 9 + Math.floor(u * 12)); for (let i = 0; i < 7; i++) gem((i - 3) * 28, 22, 8 * so(i * 0.05, 0.4 + i * 0.05), i); }); },
  back: () => { hush(up(0, 0.06, 0.7, 0.94), 98); F(1 - s(0.74, 0.96), () => { const g = so(0.08, 0.34); for (let i = 0; i < 10; i++) gem(...at(0, -12, i * TAU / 10 + u * 1.6, 88 * g), 9 * g, i); const q = so(0.44, 0.52); if (q > 0) { for (let i = 0; i < 9; i++) zig(0, -8, ...at(0, -8, i * TAU / 9, 102 * q), 3.4, i * 13); O(0, -8, 60 * q, 4, C[3]); } }); },
  front: () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3; flash(0.14 + i * 0.045, ...at(0, -8, an, 96), ...at(0, -8, an + PI, 60), 7, i % 2 ? X.purple : C[2]); } const g = so(0.43, 0.48); F(1 - s(0.64, 0.86), () => { if (g > 0) { zig(-6, -104, 0, -104 + 128 * g, 16, 5); zig(10, -104, 4, -104 + 128 * g, 6, 23, X.purple); } }); contact(0.47, 0, -6, 24); ringOut(0.48, 0, 0, 92, C[3], 6); roll(0.48, 0, 10, 104, C[1], C[2]); scar(0.48, -70, 70, 5); thrown(0.48, 24, -PI / 2, 4.4, 112, (px, py, i) => gem(px, py, 5, i), { y: 0, fall: 90 }); },
}, 8403);

// ---- star_dress_mage: golden keys open gates, and each spirit leaves its shape
const key = (x, y, an, k = 1) => W(x, y, k, an, () => { O(-18, 0, 8, 3.4, X.gold); D(-18, 0, 3, C[2]); B(-10, 0, 18, 0, 4.4, X.gold); B(10, 0, 10, 8, 3.4, X.gold); B(16, 0, 16, 6, 3.4, X.gold); L(-8, -1, 16, -1, WHITE); });
const gate = (x, y, r, turn, c = X.gold) => { if (r < 2) return; O(x, y, r, 3, c); O(x, y, r * 0.66, 1.4, C[3]); for (let i = 0; i < 12; i++) L(...at(x, y, turn + i * TAU / 12, r * 0.66), ...at(x, y, turn + i * TAU / 12, r), C[3]); for (let i = 0; i < 4; i++) star(...at(x, y, -turn + i * PI / 2, r), 4.4, i, WHITE, 4, 0.34); };
const stars = (t0, x, y, n, speed, r = 5) => thrown(t0, n, -PI / 2, TAU, speed, (px, py, i, q) => star(px, py, r * (0.6 + 0.3 * (i % 3)), i + q * 6, i % 2 ? X.gold : C[3]), { x, y, fall: 40 });
const whip = (path, g, q) => { if (q < 1) { swath(path, 8 * (1 - q), q, g, C[2], WHITE, C[1], 20); } };
const lucy = {
  keyjab: {
    back: () => { const g = so(0.26, 0.38); F(1 - s(0.62, 0.86), () => gate(0, -8, 34 * g, u * 4)); },
    front: () => { const f = si(0.04, 0.28); F(1 - s(0.54, 0.76), () => key(-92 + 74 * f, -8, 0, 1.8)); for (let i = 0; i < 4; i++) if (f > 0 && f < 1) star(-104 + 74 * f - i * 12, -8 + (i % 2 ? 8 : -8), 4, u * 20, X.gold); contact(0.28, 0, -8, 13); stars(0.3, 0, -8, 14, 60); ringOut(0.3, 0, -8, 40, X.gold); },
  },
  whip: {
    back: () => { const g = so(0, 0.2); F(1 - s(0.5, 0.74), () => gate(-72, -30, 22 * g, u * 5)); for (let i = 0; i < 7; i++) { const t = 0.12 + i * 0.03, a0 = s(t, t + 0.3); if (a0 > 0 && a0 < 1) star(-60 + i * 11, -30 - 16 * sin(i), 5 * (1 - a0), i, X.gold); } },
    front: () => { const g = so(0.06, 0.3), q = s(0.38, 0.66); whip((k) => [-72 + 96 * k + 8 * sin(k * PI * 3), -30 + 20 * k - 34 * sin(PI * k * 1.5) * (1 - 0.5 * k)], g, q); contact(0.3, 6, -8, 14); burstLines(0.31, 6, -8, 11, 14, 46, X.gold); stars(0.32, 6, -8, 10, 56, 4); },
  },
  crab: {
    back: () => { const g = so(0.02, 0.26); F(1 - s(0.66, 0.9), () => { for (const d of [-1, 1]) { E(d * 44, -34, 11 * g, 9 * g, C[1]); for (let i = 0; i < 3; i++) B(d * 44, -34, d * (58 + 4 * i), -44 + 13 * i, 3, C[2]); } E(0, 24, 40 * g, 6 * g, C[2], 0.5); }); },
    front: () => { const f = si(0.08, 0.28); for (const d of [-1, 1]) F(1 - s(0.52, 0.74), () => W(d * (76 - 58 * f), -8, 1.3, d < 0 ? 0 : PI, () => { const open = 0.6 * (1 - so(0.24, 0.3)); W(0, 0, 1, -open, () => { P([[-16, -3], [20, -12], [28, -2], [6, 0]], C[1]); P([[-12, -3], [19, -9], [24, -3]], C[3]); }); W(0, 0, 1, open, () => { P([[-16, 3], [20, 12], [28, 2], [6, 0]], C[1]); P([[-12, 3], [19, 9], [24, 3]], C[2]); }); D(-12, 0, 4, X.gold); })); flash(0.29, -40, -40, 40, 26, 7, C[3]); flash(0.31, 40, -40, -40, 26, 7, C[2]); contact(0.29, 0, -8, 14); thrown(0.3, 14, -PI / 2, 4.6, 64, (px, py, i) => { O(px, py, 3 + (i % 3), 1.4, i % 2 ? X.ice : WHITE); }, { y: -8, fall: 30 }); },
  },
  bull: {
    back: () => { const g = so(0, 0.22); F(1 - s(0.66, 0.9), () => { gate(0, 20, 36 * g, u * 3); for (const d of [-1, 1]) swath((k) => [d * (10 + 44 * k), -34 - 36 * k * k + 14 * k], 12 * g, 0, so(0.28, 0.42), X.gold, WHITE, C[1], 12); }); },
    front: () => { const f = si(0.08, 0.3); F(1 - s(0.52, 0.74), () => W(0, 62 - 64 * f, 1.5, 0, () => { B(0, 10, 0, 46, 14, C[1]); P([[-14, -8], [14, -8], [9, 10], [-9, 10]], C[2]); for (const d of [-1, 1]) { swath((k) => [d * (10 + 18 * k), -8 - 14 * k * k + 4 * k], 7, 0, 1, X.bone, WHITE, X.brown, 8); D(d * 5, -1, 2, X.black); } O(0, 8, 4, 2, X.gold); })); contact(0.3, 0, -10, 15); const q = s(0.3, 0.62); if (q > 0 && q < 1) for (let i = -2; i <= 2; i++) B(i * 13, 10 - 60 * q, i * 13, -8 - 76 * q, 4 * (1 - q) + 0.6, i % 2 ? WHITE : X.gold); stars(0.32, 0, -14, 12, 62); roll(0.3, 0, 7, 66, C[1], C[2]); },
  },
};
export const starDressMageStrike = dances("star_dress_mage", "Lucy Heartfilia", lucy, "bull", 8411);
export const starDressMageFinish = move("star_dress_mage finish", {
  is: "Cổng tinh linh khổng lồ mở sau boss, chùm sao chổi vàng từ cổng ập xuống", d: 0.85,
  back: () => { const g = so(0, 0.3); F(1 - s(0.68, 0.92), () => { gate(0, -18, 66 * g, u * 2.6); D(0, -18, 40 * g, C[1], 0.7); for (let i = 0; i < 9; i++) star(...at(0, -18, i * 2.4, (10 + 4 * i) * g), 3, i + u * 5, WHITE); }); },
  front: () => { F(1 - s(0.5, 0.7), () => key(0, -74, PI / 2, 1.8 * so(0, 0.24))); for (let i = 0; i < 5; i++) { const t = 0.2 + i * 0.045, f = si(t, t + 0.18); if (f > 0 && f < 1) { const x0 = (i - 2) * 46, x = x0 * (1 - f), y = -86 + 78 * f; swath((k) => [x + x0 * 0.3 * (1 - k), y - 34 * (1 - k)], 7, 0, 1, i % 2 ? X.gold : C[2], WHITE, C[1], 8); star(x, y, 11, u * 16, X.gold); } } contact(0.4, 0, -8, 19); ringOut(0.41, 0, -8, 72, X.gold, 5); stars(0.42, 0, -8, 24, 90, 7); roll(0.42, 0, 8, 76, C[1], C[2]); },
}, 8412);
const jar = (x, y, rot, k) => W(x, y, k, rot, () => { P([[-10, -30], [10, -30], [8, -22], [20, -10], [18, 10], [9, 22], [-9, 22], [-18, 10], [-20, -10], [-8, -22]], C[1]); P([[-7, -27], [7, -27], [6, -21], [16, -9], [15, 8], [7, 18], [-7, 18], [-15, 8], [-16, -9], [-6, -21]], X.gold); B(-12, -30, 12, -30, 4, C[3]); for (const d of [-1, 1]) O(d * 20, -16, 7, 3, X.gold); for (let i = -1; i <= 1; i++) swath((q) => [-13 + 26 * q, i * 7 + 3 * sin(q * 9)], 3, 0, 1, C[2], C[3], C[1], 8); star(0, -13, 5, 0, WHITE, 4, 0.34); });
export const starDressMageStar1 = move("star_dress_mage star 1", {
  is: "Chìa khóa vàng mở cổng Bảo Bình: chiếc vò khổng lồ nghiêng đổ một dòng sông sao cuốn boss", d: 1.2,
  tell: () => { const g = so(0, 0.55); F(up(0, 0.12, 0.86, 1), () => { gate(0, -30, 62 * g, u * 6); key(0, -30, -PI / 2 + so(0.3, 0.7) * PI, 2.4 * g); for (let i = 0; i < 16; i++) { const q = (u * 1.4 + h(i)) % 1; star((i - 7.5) * 13, -90 + 112 * q, 4 * g * (1 - q * 0.5), i, i % 2 ? X.gold : WHITE); } }); },
  back: () => { hush(up(0, 0.06, 0.7, 0.94), 98); F(1 - s(0.74, 0.96), () => { gate(-52, -54, 52 * so(0.04, 0.3), u * 3, C[2]); const g = so(0.34, 0.5); if (g > 0) { for (const [w, c, p0] of [[46, C[1], 0], [30, C[2], 1], [14, C[3], 2]]) swath((k) => [-50 + 150 * k, -46 + 60 * sin(k * 1.9) + 8 * sin(k * 9 - u * 18 + p0)], w, 0, g, c, c, C[0], 20); } }); },
  front: () => { F(1 - s(0.66, 0.86), () => jar(-70 + 8 * so(0.06, 0.3), -58, 0.2 + 1.6 * si(0.26, 0.4), 1.8 * so(0.04, 0.26))); const g = so(0.36, 0.52), q = s(0.66, 0.92); if (g > 0 && q < 1) swath((k) => [-44 + 140 * k, -40 + 58 * sin(k * 1.9) + 6 * sin(k * 11 - u * 22)], 12 * (1 - q), q, g, X.ice, WHITE, C[2], 20); for (let i = 0; i < 12; i++) { const k = (s(0.36, 0.8) * 1.5 + h(i)) % 1; if (u > 0.38 && u < 0.78) star(-44 + 140 * k, -40 + 58 * sin(k * 1.9) + 14 * (h(i + 3) - 0.5), 6, u * 14 + i, i % 2 ? X.gold : WHITE); } contact(0.46, 0, -4, 24); ringOut(0.47, 0, -4, 92, X.gold, 6); thrown(0.48, 30, -PI / 2, 4.4, 116, (px, py, i, a0) => i % 2 ? star(px, py, 6, i + a0 * 6, X.gold) : D(px, py, 3.6, X.ice), { y: -4, fall: 90 }); roll(0.5, 0, 10, 104, C[2], C[3]); scar(0.48, -66, 66, 5); },
}, 8413);

// ---- crimson_archer: a heiress's fan, an archer's patience
const fan = (x, y, rot, k, open = 1) => W(x, y, k, rot, () => { const n = 8; for (let i = 0; i < n; i++) { const a0 = -PI / 2 - 1.1 * open + i * 2.2 * open / n, a1 = a0 + 2.2 * open / n; P([[0, 0], at(0, 0, a0, 30), at(0, 0, a1, 30)], i % 2 ? X.bone : C[2]); L(0, 0, ...at(0, 0, a0, 30), X.brown); } swath((t) => at(0, 0, -PI / 2 - 1.1 * open + 2.2 * open * t, 30), 3, 0, 1, X.gold, WHITE, C[1], 10); D(0, 0, 3, X.gold); });
const arrowS = (x, y, an, k = 1) => W(x, y, k, an, () => { B(-34, 0, 4, 0, 3, X.brown); P([[14, 0], [2, -6], [5, 0], [2, 6]], X.bone); for (const d of [-1, 1]) P([[-24, 0], [-36, d * 8], [-34, 0]], C[2]); });
const target = (x, y, r) => { if (r < 2) return; for (const [k, c] of [[1, X.bone], [0.74, C[1]], [0.5, X.bone], [0.26, C[2]]]) O(x, y, r * k, max(1.6, r * 0.12), c); D(x, y, r * 0.1, X.gold); };
const windR = (t0, x, y, n, c) => { for (let i = 0; i < n; i++) { const g = so(t0 + i * 0.03, t0 + 0.2 + i * 0.03), q = s(t0 + 0.16 + i * 0.03, t0 + 0.42 + i * 0.03), r = 18 + 11 * i; if (g > 0 && q < 1) swath((k) => [x + cos(i * 2.1 + k * 4) * r, y + sin(i * 2.1 + k * 4) * r * 0.5], 6 * (1 - q), q, g, c, WHITE, C[1], 12); } };
const kaguya = {
  memo: {
    back: () => { const g = so(0.02, 0.2); F(1 - s(0.66, 0.9), () => target(0, -8, 36 * g)); },
    front: () => { const f = si(0.1, 0.3); F(1 - s(0.66, 0.88), () => { const x = -100 + 86 * f; arrowS(x, -8, 0.0, 1.5); W(x - 30, -8, 1, 0.2 * sin(u * 30), () => { P([[-9, -2], [9, -2], [9, 16], [-9, 16]], X.bone); for (let i = 0; i < 3; i++) L(-6, 3 + 4 * i, 6, 3 + 4 * i, X.iron); }); }); flash(0.14, -108, -8, -10, -8, 4, C[3]); contact(0.3, 0, -8, 13); burstLines(0.31, 0, -8, 12, 16, 48, X.gold); thrown(0.32, 10, PI, 3, 56, (px, py, i, q) => W(px, py, 1, i + q * 7, () => P([[-4, -3], [4, -3], [4, 3], [-4, 3]], X.bone)), { y: -8 }); },
  },
  sleeve: {
    back: () => { windR(0.26, 0, -6, 3, C[2]); },
    front: () => { const g = so(0.06, 0.28), q = s(0.32, 0.6); if (q < 1) swath((k) => [-76 + 130 * k, -38 + 62 * k - 26 * sin(PI * k)], 17 * (1 - q), q, g, C[2], WHITE, C[1], 18); F(1 - s(0.46, 0.66), () => fan(-60 + 26 * so(0.04, 0.26), 6, 0.3 + 1.6 * so(0.14, 0.3), 1.2)); contact(0.28, 0, -6, 13); thrown(0.3, 12, -0.3, 2.2, 70, (px, py, i, q) => petal(px, py, i + q * 8, 7, 3, i % 2 ? C[3] : X.pink, WHITE), { y: -6 }); },
  },
  tea: {
    back: () => { const g = so(0.28, 0.4); F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 3; i++) E(0, 22 - i * 3, (24 + 18 * i) * g, (5 + 2 * i) * g, i % 2 ? X.leaf : C[1], 0.55); for (let i = 0; i < 4; i++) { const q = (u * 1.5 + i / 4) % 1; O((i - 1.5) * 18 + 5 * sin(u * 9 + i), 10 - 60 * q, 6 * (1 - q) * g + 1, 2, X.bone, 1 - q); } }); },
    front: () => { const f = si(0.02, 0.28); F(1 - s(0.5, 0.7), () => W(-80 + 80 * f, -14 - 38 * sin(PI * f), 1.5, f * 7, () => { P([[-11, -8], [11, -8], [8, 9], [-8, 9]], X.bone); E(0, -8, 11, 3.4, X.leaf); L(-9, 1, 9, 1, C[2]); })); contact(0.28, 0, -10, 13); thrown(0.29, 18, -PI / 2, 4, 66, (px, py, i) => D(px, py, 2.4 + (i % 3), i % 2 ? X.leaf : X.bone), { y: -12, fall: 76 }); ringOut(0.29, 0, -10, 34, X.leaf, 3); },
  },
  confess: {
    back: () => { const g = so(0.04, 0.28); F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 6; i++) heart(...at(0, -10, i * TAU / 6 + u * 3, 46 * g), 8 * g, i % 2 ? X.pink : X.red); O(0, -10, 46 * g, 1.4, X.pink); }); },
    front: () => { const g = so(0.08, 0.28), q = s(0.4, 0.66); for (const d of [-1, 1]) F(1 - q, () => heart(d * (70 - 66 * g), -10, 15, d < 0 ? X.red : X.pink)); contact(0.28, 0, -10, 14); if (u > 0.3) F(1 - s(0.52, 0.72), () => heart(0, -36 - 14 * s(0.3, 0.7), 15 * so(0.3, 0.42), X.red)); thrown(0.3, 14, -PI / 2, TAU, 60, (px, py, i) => heart(px, py, 4 + (i % 2) * 2, i % 2 ? X.pink : C[3]), { y: -10, fall: 26 }); },
  },
  snap: {
    back: () => { const g = so(0.26, 0.4); F(1 - s(0.62, 0.86), () => { for (let i = 0; i < 7; i++) { const an = -1.2 + i * 0.4; B(...at(-20, -8, an, 20 + 26 * g), ...at(-20, -8, an, 30 + 58 * g), 4, i % 2 ? C[2] : C[3]); } }); },
    front: () => { F(1 - s(0.56, 0.76), () => fan(-38, 20, 1.1, 1.8, so(0.06, 0.26))); const g = so(0.24, 0.34); if (g > 0) windR(0.26, 0, -8, 4, C[3]); contact(0.29, 0, -8, 13); ringOut(0.3, 0, -8, 42, X.gold, 4); thrown(0.3, 10, 0, 1.6, 74, (px, py, i) => B(px, py, px - 10, py, 2.6, i % 2 ? WHITE : X.gold), { y: -8, fall: 6 }); },
  },
};
export const crimsonArcherStrike = dances("crimson_archer", "Kaguya Shinomiya", kaguya, "confess", 8421);
export const crimsonArcherFinish = move("crimson_archer finish", {
  is: "Tấm bia khổng lồ dựng sau boss, ba mũi tên cắm hồng tâm khi chiếc quạt vàng xòe ra", d: 0.85,
  back: () => { const g = so(0, 0.3); F(1 - s(0.68, 0.92), () => { target(0, -12, 62 * g); }); const q = so(0.4, 0.52); if (q > 0) F(1 - s(0.66, 0.92), () => fan(0, 26, 0, 3 * q, q)); },
  front: () => { for (let i = 0; i < 3; i++) { const t = 0.14 + i * 0.08, f = si(t, t + 0.12), an = (i - 1) * 0.34; F(1 - s(0.7, 0.9), () => { if (f > 0) arrowS(-106 + 92 * f, -10 + (i - 1) * 34 * (1 - f), -an * (1 - f), 1.5); }); ringOut(t + 0.12, 0, -10 + (i - 1) * 4, 30 + 12 * i, X.gold); } contact(0.42, 0, -10, 19); burstLines(0.43, 0, -10, 14, 20, 70, X.gold, 4); thrown(0.43, 20, -PI / 2, TAU, 80, (px, py, i, q) => petal(px, py, i + q * 8, 9, 4, i % 2 ? C[3] : X.pink, WHITE), { y: -10 }); roll(0.43, 0, 7, 72, C[1], C[2]); },
}, 8422);

// ---- red_diva: a voice with a shape, a stage that answers
const note = (x, y, k, c = X.bone) => W(x, y, k, 0, () => { E(-4, 6, 7, 5, C[0]); E(-4, 6, 5.4, 3.6, c); B(0, 6, 0, -14, 4, C[0]); B(0, 6, 0, -14, 2, c); B(0, -14, 9, -9, 3.4, c); });
const notesOut = (t0, x, y, n, speed) => thrown(t0, n, -PI / 2, TAU, speed, (px, py, i) => note(px, py, 0.6 + 0.2 * (i % 3), i % 2 ? X.bone : i % 4 ? X.red : C[3]), { x, y, fall: 20 });
const stave = (t0, y, g, q, amp, c = C[2]) => { if (q < 1) for (let j = -2; j <= 2; j++) swath((k) => [-106 + 150 * k, y + j * 6 + amp * sin(k * 8 - u * 18)], 2.6 * (1 - q), q, g, j ? c : X.bone, WHITE, C[1], 14); };
const uta = {
  note: {
    back: () => { stave(0, -8, so(0.04, 0.28), s(0.4, 0.66), 9); },
    front: () => { const f = so(0.04, 0.3); F(1 - s(0.5, 0.7), () => note(-92 + 88 * f, -10 - 12 * sin(f * 9), 2.4, X.red)); contact(0.29, 0, -10, 14); ringOut(0.3, 0, -10, 50, X.bone, 4); ringOut(0.36, 0, -10, 36, X.red); notesOut(0.3, 0, -10, 10, 58); },
  },
  stand: {
    back: () => { const g = so(0.1, 0.28), q = s(0.34, 0.62); if (q < 1) swath((k) => { const an = 2.7 + k * 3.6; return [-14 + cos(an) * 52, -6 + sin(an) * 40]; }, 13 * (1 - q), q, g, C[2], WHITE, C[1], 18); },
    front: () => { const an = -2.6 + 3 * si(0.06, 0.3); F(1 - s(0.52, 0.72), () => W(-52, 8, 1.3, an, () => { B(0, 0, 44, 0, 5, X.iron); L(0, -1, 44, -1, WHITE); E(52, 0, 11, 8, X.black); E(52, 0, 9, 6, X.steel); L(48, -4, 56, 4, X.iron); E(0, 0, 3, 10, X.iron); })); contact(0.3, 0, -8, 14); burstLines(0.31, 0, -8, 10, 16, 46, X.red); notesOut(0.32, 0, -8, 8, 54); },
  },
  boots: {
    back: () => { const g = so(0.28, 0.4); F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 9; i++) { const x = (i - 4) * 14, H = (14 + 40 * abs(sin(i * 2.3 + u * 22))) * g; B(x, 25, x, 25 - H, 9, C[1]); B(x, 25, x, 25 - H, 6, i % 2 ? X.red : X.bone); } }); },
    front: () => { const g = so(0.06, 0.28), q = s(0.3, 0.58); if (q < 1) swath((k) => { const an = 2.6 + k * 3.9; return [cos(an) * 44 - 8, 8 + sin(an) * 34]; }, 15 * (1 - q), q, g, X.red, WHITE, C[1], 18); contact(0.28, 0, -4, 14); star(0, -4, 22 * up(0.28, 0.32, 0.36, 0.5), 0.3, X.gold, 6, 0.45); thrown(0.3, 16, -PI / 2, TAU, 64, (px, py, i, a0) => W(px, py, 1, i + a0 * 9, () => P([[-4, -2], [4, -2], [4, 2], [-4, 2]], i % 3 ? (i % 2 ? X.red : X.gold) : X.bone)), { y: -4 }); },
  },
  bass: {
    back: () => { for (let i = 0; i < 4; i++) { const q = s(0.28 + i * 0.07, 0.62 + i * 0.07); if (q > 0 && q < 1) E(0, 22, 14 + 80 * q, 3 + 14 * q, i % 2 ? X.red : C[2], 1 - q); } },
    front: () => { const f = si(0.04, 0.28); F(1 - s(0.56, 0.78), () => W(0, -84 + 66 * f, 1.3, 0, () => { P([[-24, -20], [24, -20], [24, 20], [-24, 20]], X.black); P([[-21, -17], [21, -17], [21, 17], [-21, 17]], C[1]); D(0, 3, 12, X.black); D(0, 3, 9, X.iron); D(0, 3, 4, X.red); D(-14, -11, 4, X.steel); D(14, -11, 4, X.steel); })); contact(0.29, 0, -4, 15); roll(0.3, 0, 8, 72, C[1], C[2]); notesOut(0.3, 0, -10, 10, 66); scar(0.3, -44, 44, 4); },
  },
  white: {
    back: () => { const g = so(0, 0.3); F(1 - s(0.66, 0.9), () => { for (const d of [-1, 1]) P([[d * 70, -96], [d * 44, -96], [-d * 12 * g, 26], [d * 30 * g, 26]], d < 0 ? X.red : X.bone, 0.45); E(0, 25, 34 * g, 6 * g, C[3]); }); },
    front: () => { for (const d of [-1, 1]) { const g = so(0.06, 0.28), q = s(0.32, 0.6); if (q < 1) swath((k) => [d * (-86 + 118 * k), -34 + 30 * k + d * 26 * sin(PI * k)], 11 * (1 - q), q, g, d < 0 ? X.bone : X.red, WHITE, C[1], 16); } contact(0.28, 0, -6, 14); burstLines(0.29, 0, -6, 12, 14, 44, X.red); notesOut(0.3, 0, -6, 9, 52); },
  },
};
export const redDivaStrike = dances("red_diva", "Uta", uta, "boots", 8431);
export const redDivaStar1 = move("red_diva star 1", {
  is: "Sân khấu thế giới mới dựng lên: khuông nhạc xoắn quanh boss, nốt nhạc khổng lồ giáng xuống cùng pháo hoa", d: 1.2,
  tell: () => { const g = so(0, 0.55); F(up(0, 0.12, 0.86, 1), () => { for (let i = 0; i < 4; i++) { const d = i % 2 ? 1 : -1, x = d * (48 + 26 * (i >> 1)); P([[x - 6, -100], [x + 6, -100], [x * 0.3 + 22 * g, 26], [x * 0.3 - 22 * g, 26]], i % 2 ? X.red : X.bone, 0.4 * g); D(x, -98, 6, WHITE); } note(0, -52 - 6 * sin(u * 10), 3.4 * g, X.red); for (let i = 0; i < 17; i++) { const x = (i - 8) * 13, H = (8 + 30 * abs(sin(i * 1.7 + u * 20))) * g; B(x, 26, x, 26 - H, 8, i % 2 ? C[2] : X.red); } }); },
  back: () => { hush(up(0, 0.06, 0.7, 0.94), 98); F(1 - s(0.74, 0.96), () => { const g = so(0.06, 0.36); for (let j = 0; j < 3; j++) swath((k) => { const an = j * TAU / 3 + u * 5 + k * 4.4; return [cos(an) * (94 - 40 * k), -12 - 20 * j + 20 * k + sin(an) * 20]; }, 8, 0, g, j % 2 ? X.red : C[2], X.bone, C[1], 22); for (let i = 0; i < 8; i++) note(...at(0, -16, i * TAU / 8 - u * 3, 90 * g), 1.3 * g, i % 2 ? X.bone : X.red); }); const q = s(0.47, 0.8); if (q > 0 && q < 1) for (let i = 0; i < 14; i++) P([at(0, -8, i * TAU / 14 - 0.08, 24), at(0, -8, i * TAU / 14, 50 + 66 * so(0.47, 0.7)), at(0, -8, i * TAU / 14 + 0.08, 24)], i % 2 ? X.red : X.gold, 1 - q); },
  front: () => { const f = si(0.2, 0.45); F(1 - s(0.66, 0.84), () => { if (f > 0) note(0, -110 + 98 * f, 4.4, X.red); }); contact(0.45, 0, -10, 24); ringOut(0.46, 0, -10, 92, X.bone, 7); ringOut(0.54, 0, -10, 70, X.red, 5); for (let k = 0; k < 3; k++) { const t = 0.5 + k * 0.07, x = [-66, 60, 0][k], y = [-48, -54, -66][k]; burstLines(t, x, y, 12, 6, 34, [X.gold, X.red, C[3]][k], 4); } notesOut(0.46, 0, -10, 24, 112); roll(0.48, 0, 10, 104, C[1], C[2]); scar(0.47, -66, 66, 5); },
}, 8433);

// ---- purple_mage: plain, fast, exact — a wand, and many small bright shots
const wand = (x, y, an, k = 1) => W(x, y, k, an, () => { B(-22, 0, 12, 0, 5, X.black); B(-20, 0, 10, 0, 2.6, X.brown); O(17, 0, 6, 2.4, X.steel); D(17, 0, 3, C[3]); });
const sigil = (x, y, r, turn) => { if (r < 2) return; O(x, y, r, 2.4, C[3]); O(x, y, r * 0.62, 1.4, C[2]); const v = Array.from({ length: 6 }, (_, i) => at(x, y, turn + i * TAU / 6, r)); for (let i = 0; i < 6; i++) L(...v[i], ...v[(i + 2) % 6], WHITE, 0.8); };
const shot = (x0, y0, t0, fly = 0.16, w = 7) => { const f = si(t0, t0 + fly); if (f > 0 && f < 1) { const x = x0 * (1 - f), y = y0 + (-8 - y0) * f, bx = x0 * (1 - max(0, f - 0.4)), by = y0 + (-8 - y0) * max(0, f - 0.4); B(bx, by, x, y, w + 3, C[1]); B(bx, by, x, y, w, C[3]); D(x, y, w * 0.8, WHITE); } };
const sparks = (t0, x, y, n, speed) => thrown(t0, n, 0, TAU, speed, (px, py, i) => B(px, py, px - 6 * cos(i), py - 6 * sin(i), 2.6, i % 2 ? C[3] : WHITE), { x, y, fall: 18 });
const fern = {
  quick: {
    back: () => { F(1 - s(0.5, 0.74), () => { for (let i = 0; i < 5; i++) sigil(-84 + 8 * (i % 2), -44 + i * 17, 9 * so(i * 0.02, 0.14 + i * 0.02), u * 6 + i); }); },
    front: () => { for (let i = 0; i < 5; i++) { shot(-84 + 8 * (i % 2), -44 + i * 17, 0.1 + i * 0.035); ringOut(0.26 + i * 0.035, 0, -8, 14 + 7 * i, i % 2 ? C[3] : WHITE); } contact(0.28, 0, -8, 13); sparks(0.34, 0, -8, 18, 70); },
  },
  side: {
    back: () => { const g = so(0, 0.2); F(1 - s(0.66, 0.88), () => { sigil(0, -74, 22 * g, u * 5); sigil(0, 30, 16 * g, -u * 5); }); },
    front: () => { const g = so(0.14, 0.3), q = s(0.36, 0.62); if (g > 0 && q < 1) { B(0, -74, 0, -74 + 100 * g, 17 * (1 - q) + 1, C[2]); B(0, -74, 0, -74 + 100 * g, 7 * (1 - q) + 0.6, WHITE); } F(1 - s(0.44, 0.62), () => wand(-48, -46, -0.3, 1.3)); contact(0.28, 0, -8, 14); ringOut(0.3, 0, -8, 40, C[3], 4); sparks(0.3, 0, -8, 14, 62); roll(0.3, 0, 6, 56, C[1], C[2]); },
  },
  thrust: {
    back: () => { const g = so(0.02, 0.22); F(1 - s(0.62, 0.86), () => { for (let i = 0; i < 3; i++) E(-66 + 24 * i, -8, 5 * g, (26 - 6 * i) * g, i % 2 ? C[3] : C[2], 0.8); }); },
    front: () => { F(1 - s(0.56, 0.76), () => wand(-92 + 10 * si(0.04, 0.2), -8, 0, 1.6)); const g = so(0.18, 0.28), q = s(0.34, 0.6); if (g > 0 && q < 1) { P([[-58, -8], [-58 + 66 * g, -8 - 16 * (1 - q)], [-58 + 108 * g, -8], [-58 + 66 * g, -8 + 16 * (1 - q)]], C[2]); B(-58, -8, -58 + 108 * g, -8, 7 * (1 - q) + 0.6, WHITE); } contact(0.28, 0, -8, 14); burstLines(0.29, 4, -8, 9, 16, 44, C[3]); sparks(0.3, 6, -8, 12, 60); },
  },
  coat: {
    back: () => { const g = so(0.04, 0.3), q = s(0.4, 0.68); if (q < 1) for (const [r, p0] of [[50, 0], [36, 3.1]]) swath((k) => { const an = p0 + k * 4 + u * 8; return [cos(an) * r, -8 + sin(an) * r * 0.42 + (p0 ? 14 : -10)]; }, 12 * (1 - q), q, g, p0 ? C[2] : C[1], C[3], C[0], 18); },
    front: () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.5; shot(cos(an) * 74, -8 + sin(an) * 48, 0.12 + i * 0.02, 0.15, 6); } contact(0.29, 0, -8, 14); ringOut(0.3, 0, -8, 46, C[2], 4); sparks(0.31, 0, -8, 16, 66); },
  },
};
export const purpleMageStrike = dances("purple_mage", "Fern", fern, "quick", 8441);
export const purpleMageFinish = move("purple_mage finish", {
  is: "Mười hai vòng phép xếp cung sau boss cùng bắn một loạt đạn sáng hội tụ", d: 0.85,
  back: () => { F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 12; i++) { const an = i * TAU / 12; sigil(cos(an) * 72, -12 + sin(an) * 54, 13 * so(i * 0.012, 0.18 + i * 0.012), u * 4 + i); } sigil(0, -12, 34 * so(0, 0.3), -u * 3); }); },
  front: () => { for (let i = 0; i < 12; i++) { const an = i * TAU / 12; shot(cos(an) * 72, -12 + sin(an) * 54, 0.24 + (i % 3) * 0.03, 0.17, 8); } contact(0.4, 0, -8, 21); ringOut(0.41, 0, -8, 70, C[3], 6); ringOut(0.49, 0, -8, 52, WHITE, 3); burstLines(0.41, 0, -8, 14, 20, 76, C[3], 4); sparks(0.42, 0, -8, 30, 100); roll(0.42, 0, 8, 74, C[1], C[2]); },
}, 8442);
