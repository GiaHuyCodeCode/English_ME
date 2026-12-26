// Mai (quantum_bunny), Marin (cosplay_queen), Ai (starlight_idol) and Chisato (lycoris_ace).
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, petal, glint, star, heart, flower, puff, W, F, firstStar, dances, sin, cos, PI, abs, min, max, TAU, clamp, WHITE } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, curve, swath } from "../heroes/_blow.js";

const sparks = (t0, n, y, c1, c2, v = 68) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, q) => B(x, Y, x + 6 * cos(i * 2.3) * (1 - q), Y + 6 * sin(i * 2.3) * (1 - q), 2.4, i % 2 ? c1 : c2), { fall: 44, y });
const waves = (t0, y, c1, c2, r = 50) => { for (let i = 0; i < 3; i++) { const g = s(t0 + i * 0.05, t0 + 0.3 + i * 0.05); if (g > 0 && g < 1) O(0, y, 10 + r * g, 4 * (1 - g) + 0.6, i % 2 ? c2 : c1, 1 - g * g); } };
const twinkle = (t0, n, y, c1, c2, v = 66) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, k) => star(x, Y, 6 * (1 - k) + 1, k * 6 + i, i % 2 ? c1 : c2, 5, 0.42), { fall: 34, y });
const beams = (al, c1, c2) => F(al, () => { for (const d of [-1, 1]) { const sway = 10 * sin(u * 9 + d); P([[d * 74, -92], [d * 4 + sway - 22, 25], [d * 4 + sway + 22, 25]], d < 0 ? c1 : c2, 0.34); D(d * 74, -92, 6, X.bone); } });

// ---- quantum_bunny
const ears = (x, y, k, c, rim) => W(x, y, k, 0, () => { for (const d of [-1, 1]) W(d * 7, 0, 1, d * 0.22, () => { P([[-6, 0], [-7, -22], [-2, -32], [4, -30], [6, -18], [5, 0]], rim); P([[-4, 0], [-5, -22], [-1, -29], [3, -27], [4, -18], [3, 0]], c); P([[-1.6, -4], [-2, -22], [1, -24], [1.6, -5]], X.pink); }); });
const card = (x, y, rot, face = 1) => W(x, y, 1, rot, () => { P([[-11, -16], [11, -16], [11, 16], [-11, 16]], X.black); P([[-9, -14], [9, -14], [9, 14], [-9, 14]], face ? X.bone : C[2]); if (face) { heart(0, 0, 6, X.red); D(-5, -10, 1.6, X.red); D(5, 10, 1.6, X.red); } else O(0, 0, 6, 2, X.bone); });
const carrot = (x, y, an) => W(x, y, 1, an, () => { P([[20, 0], [-10, -10], [-16, 0], [-10, 10]], X.black); P([[16, 0], [-9, -7.6], [-13, 0], [-9, 7.6]], X.orange); for (const d of [-4, 5]) L(d, -5 + abs(d) * 0.3, d - 3, 2, X.wine); for (const d of [-0.5, 0, 0.5]) petal(-13, 0, PI + d, 17, 4, X.leaf, X.green); });
const bunnyDances = {
  // Card in Two Places: it is thrown once and arrives twice.
  card: {
    back: () => { const g = so(0, 0.24); F(1 - s(0.62, 0.86), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) O(d * 44, -12, (12 + i * 7) * g, 1.4, i % 2 ? C[1] : C[2]); for (let i = 0; i < 8; i++) L(-40 + i * 11, -13 + 3 * sin(i + u * 20), -34 + i * 11, -13 - 3 * sin(i + u * 20), C[3]); }); },
    front: () => { const f = si(0.04, 0.28), q = s(0.36, 0.62); for (const d of [-1, 1]) F(s(0, 0.1) * (1 - q), () => { const x = d * (92 - 76 * f) + d * 14 * q; card(x, -12 - 16 * sin(PI * f) * d + 22 * q * q, d * (f * 8 + q * 2), d < 0); if (f < 1) L(x + d * 14, -12, x + d * 34, -12, C[3]); }); contact(0.28, 0, -12, 14); waves(0.29, -12, X.bone, C[2], 38); twinkle(0.3, 10, -12, X.bone, X.red, 54); },
  },
  // Carrot Rocket.
  carrot: {
    back: () => { const g = so(0, 0.3); F(g * (1 - s(0.6, 0.86)), () => { for (let i = 0; i < 8; i++) { const q = i / 8; puff(-96 + 84 * q * s(0, 0.28), 8 - 20 * q + 4 * sin(i * 3), 3 + 7 * (1 - q) + 6 * s(0.4, 0.8), X.steel, X.bone); } }); },
    front: () => { const f = si(0.02, 0.28), x = -92 + 82 * f, y = 8 - 18 * f - 10 * sin(PI * f); if (u < 0.3) { P([[x - 14, y - 6], [x - 34 - 8 * sin(u * 60), y], [x - 14, y + 6]], X.gold); carrot(x, y, -0.1); } contact(0.28, -4, -10, 15); const g = s(0.29, 0.5); if (g > 0 && g < 1) F(1 - g, () => ears(0, -16 - 20 * g, 1 + g, X.bone, X.black)); thrown(0.3, 12, -PI / 2, TAU, 62, (x1, y1, i, k) => (i % 3 ? E(x1, y1, 4 * (1 - k) + 1, 4 * (1 - k) + 1, X.orange) : petal(x1, y1, k * 7 + i, 10, 3, X.leaf, X.green)), { fall: 50, y: -10 }); roll(0.3, 0, 6, 66, C[1], X.steel); },
  },
};
export const quantumBunnyStrike = dances("quantum_bunny", "Mai", bunnyDances, "card", 6581);
const lid = (x, y, o) => { if (o < 0.05) return; P([[x - 14, y], [x - 5, y - 6 * o], [x + 6, y - 6 * o], [x + 14, y], [x + 5, y + 6 * o], [x - 5, y + 6 * o]], X.black); E(x, y, 10, 4.6 * o, X.bone); D(x, y, min(4, 4 * o), C[2]); D(x, y, min(1.8, 1.8 * o), X.black); };
const mai = firstStar("quantum_bunny", { by: "Mai" }, {
  seeds: 6590,
  tell: () => { F(up(0, 0.1, 0.86, 1), () => { [[-70, -52], [58, -62], [-28, -74], [80, -24], [-86, -12], [20, -46]].forEach(([x, y], i) => lid(x, y, so(0.08 + i * 0.09, 0.2 + i * 0.09) * (1 - up(0.72, 0.76, 0.78, 0.84)))); ears(-66, -6, 0.9 * so(0, 0.3), X.bone, X.black); }); },
  ult: {
    is: "Những con mắt quan sát mở ra, các bóng tai thỏ chồng chất quanh mục tiêu rồi cùng sập về một điểm, khung hộp vỡ", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.6, 0.86), 96); F(1 - s(0.66, 0.9), () => { [[-70, -52], [58, -62], [-28, -74], [80, -24], [-86, -12], [20, -46]].forEach(([x, y]) => lid(x, y, 1)); const b = so(HIT, HIT + 0.14), r = 36 + 40 * b; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const c = [dx * r, -12 + dy * r * 0.7]; B(...c, c[0] - dx * 16, c[1], 3.4, C[2]); B(...c, c[0], c[1] - dy * 14, 3.4, C[2]); } }); },
    front: () => { for (let i = 0; i < 6; i++) { const an = (i * TAU) / 6 + 0.3, go = si(0.08, HIT), d = (50 + 8 * sin(u * 30 + i)) * (1 - go); if (u < HIT) F(0.8 * s(0, 0.05), () => ears(...at(0, -2, an, d), 0.9, i % 2 ? C[3] : X.bone, C[1])); } contact(HIT, 0, -14, 19); waves(HIT, -14, C[3], WHITE, 58); const g = s(HIT + 0.02, 0.5); if (g < 1 && g > 0) F(1 - g * g, () => ears(0, -34 - 16 * g, 1.3, X.bone, X.black)); thrown(HIT + 0.02, 16, -PI / 2, TAU, 84, (x, y, i, k) => R(x - 3, y - 3, 6 * (1 - k) + 1, 6 * (1 - k) + 1, i % 3 ? C[3] : C[2]), { fall: 30, y: -14 }); roll(HIT, 0, 8, 80, C[1], C[2]); },
  },
  fin: {
    is: "Đồng xu khổng lồ xoay trên cao rồi rơi xuống mặt ngửa ngay đầu mục tiêu", d: 0.8,
    back: () => { const g = so(0.26, 0.38); F(1 - s(0.62, 0.88), () => { if (g > 0) for (let i = 0; i < 12; i++) { const an = (i * TAU) / 12; B(...at(0, -30, an, 26), ...at(0, -30, an, 26 + (i % 2 ? 24 : 40) * g), 3, i % 2 ? C[2] : C[3]); } }); scar(0.3, -30, 30, 2.4); },
    front: () => { const f = si(0.02, 0.27), bounce = up(0.3, 0.42, 0.42, 0.54), y = -82 + 54 * f - 24 * bounce, w = max(0.14, abs(cos(u * 30 * (1 - so(0.2, 0.3))))); F(s(0, 0.06) * (1 - s(0.66, 0.86)), () => { E(0, y, 18 * w + 2, 20, X.black); E(0, y, 18 * w, 18, X.gold); E(0, y, 13 * w, 13, X.straw); if (w > 0.6) ears(0, y + 8, 0.5 * w, X.gold, X.brown); }); contact(0.28, 0, -16, 15); waves(0.29, -28, X.gold, WHITE, 34); twinkle(0.3, 12, -24, X.gold, X.straw, 60); roll(0.3, 0, 6, 68, C[1], C[2]); },
  },
});
export const quantumBunnyStar1 = mai.star1;
export const quantumBunnyFinish = mai.finish;

// ---- cosplay_queen
const scissors = (x, y, open, rot) => W(x, y, 1, rot, () => { for (const d of [-1, 1]) W(0, 0, 1, d * open, () => { P([[-4, -2], [34, -d * 1], [-4, 4 * d]], X.black); P([[-2, -1], [29, 0], [-2, 2.4 * d]], X.steel); L(0, 0, 26, 0, WHITE); B(-3, 0, -15, d * 6, 4, X.wine); O(-19, d * 8, 6, 3, C[2]); }); D(0, 0, 3, X.gold); });
const tapeSeg = (pts, k) => { const n = (pts.length - 1) * clamp(k); for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; B(x0, y0, x1, y1, 9, X.black); B(x0, y0, x1, y1, 6, X.straw); L(x0, y0, x0, y0 - 3, X.black); } };
const camera = (x, y, k) => W(x, y, k, 0, () => { P([[-18, -10], [-8, -10], [-5, -15], [7, -15], [10, -10], [18, -10], [18, 12], [-18, 12]], X.black); R(-16, -8, 32, 18, X.iron); D(0, 1, 9, X.black); D(0, 1, 7, X.blue); D(-2, -1, 2.4, WHITE); R(9, -7, 5, 4, X.bone); });
const cosDances = {
  // Measuring Tape: round the waist, pulled tight.
  tape: {
    back: () => { const k = so(0.04, 0.26), z = 1 - 0.3 * so(0.3, 0.38); F(1 - s(0.62, 0.84), () => tapeSeg(curve((q) => [cos(PI + q * PI) * 34 * z, -6 + sin(PI + q * PI) * 9 * z], 14), k * 1.2 - 0.2)); },
    front: () => { const k = so(0.02, 0.24), z = 1 - 0.3 * so(0.3, 0.38); F(1 - s(0.62, 0.84), () => { tapeSeg(curve((q) => [-62 + 28 * q, -14 + 8 * q + 8 * sin(q * 6)], 9), k); tapeSeg(curve((q) => [cos(PI - q * PI) * 34 * z, -6 + sin(PI - q * PI) * 9 * z], 14), k); D(-62, -14, 8, X.wine); D(-62, -14, 3.6, C[2]); }); contact(0.32, 0, 2, 13); waves(0.33, -4, X.straw, C[2], 34); sparks(0.33, 10, -4, X.straw, WHITE, 52); },
  },
  // Scissors Through Satin: one long snip and the ribbon parts.
  scissors: {
    back: () => { const part = so(0.3, 0.5); F(1 - s(0.66, 0.9), () => { for (const d of [-1, 1]) swath((q) => [-60 + 120 * q, -14 + d * (part * (26 - 8 * sin(q * 7))) + 5 * sin(q * 8 + u * 8)], 12, 0, 1, C[2], C[3], C[1], 16); }); },
    front: () => { const f = so(0.02, 0.34), open = 0.5 * (0.5 + 0.5 * cos(u * 44)) * (1 - s(0.3, 0.34)); F(s(0, 0.08) * (1 - s(0.56, 0.74)), () => scissors(-78 + 72 * f, -14, open, 0)); if (u > 0.12 && u < 0.5) L(-70, -14, -70 + 120 * s(0.12, 0.3), -14, WHITE); contact(0.3, 0, -14, 14); thrown(0.31, 14, -PI / 2, TAU, 64, (x, y, i, k) => petal(x, y, k * 7 + i, 10, 4, i % 2 ? C[2] : C[3], WHITE), { fall: 46, y: -14 }); },
  },
};
export const cosplayQueenStrike = dances("cosplay_queen", "Marin", cosDances, "tape", 6601);
const STAR = Array.from({ length: 6 }, (_, i) => at(0, -12, -PI / 2 + (i * 2 % 5) * TAU / 5, 46));
const needlePt = (k) => { const n = min(4.999, k * 5), i = n | 0, t = n - i; return [STAR[i][0] + (STAR[i + 1][0] - STAR[i][0]) * t, STAR[i][1] + (STAR[i + 1][1] - STAR[i][1]) * t, Math.atan2(STAR[i + 1][1] - STAR[i][1], STAR[i + 1][0] - STAR[i][0])]; };
const needle = (x, y, an) => W(x, y, 1, an, () => { B(-26, 0, 6, 0, 5, X.black); B(-25, 0, 4, 0, 2.6, X.steel); E(-20, 0, 3, 1.4, X.black); });
const stitches = (k, z, w) => { for (let i = 0; i < 40 * k; i++) { if (i % 2) continue; const [x0, y0] = needlePt(i / 40), [x1, y1] = needlePt((i + 1.6) / 40); B(x0 * z, -12 + (y0 + 12) * z, x1 * z, -12 + (y1 + 12) * z, w + 2.4, C[0]); B(x0 * z, -12 + (y0 + 12) * z, x1 * z, -12 + (y1 + 12) * z, w, C[3]); } };
const cos1 = firstStar("cosplay_queen", { by: "Marin" }, {
  seeds: 6610,
  tell: () => { F(up(0, 0.1, 0.86, 1), () => { beams(so(0, 0.4), C[3], X.gold); const [x, y] = [-74, -40 + 4 * sin(u * 9)]; needle(x + 14, y, -0.3); for (let i = 0; i < 14; i++) L(x - 12 - i * 2.4, y + 8 + 6 * sin(i * 0.8 + u * 12), x - 14 - i * 2.4, y + 8 + 6 * sin(i * 0.8 + 0.8 + u * 12), C[3]); }); },
  ult: {
    is: "Đèn sân khấu bật, cây kim khâu lượn năm đường thành ngôi sao chỉ quanh mục tiêu rồi siết lại một nhịp, pháo vải bung", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.55, 0.84)); beams(up(0, 0.1, 0.7, 0.94), C[2], X.gold); const g = so(0.34, 0.5); if (g > 0) F(1 - s(0.74, 0.94), () => { star(0, -12, 62 * g, 0, C[1], 5, 0.45); star(0, -12, 50 * g, 0, C[2], 5, 0.45); }); },
    front: () => { const k = s(0.02, HIT - 0.01), pull = so(HIT, HIT + 0.05), loose = s(0.4, 0.6), z = 1 - 0.45 * pull * (1 - loose) + 0.3 * loose; if (loose < 1) F(1 - loose, () => stitches(k, z, 3)); if (u < HIT) needle(...needlePt(k)); contact(HIT + 0.02, 0, -12, 18); waves(HIT + 0.02, -12, C[3], WHITE, 52); thrown(HIT + 0.04, 22, -PI / 2, TAU, 82, (x, y, i, q) => W(x, y, 1, q * 9 + i, () => R(-4, -2.4, 8, 4.8, [C[2], C[3], X.gold, X.pink][i % 4])), { fall: 52, y: -12, life: 0.7 }); roll(HIT, 0, 6, 76, C[1], C[2]); },
  },
  fin: {
    is: "Máy ảnh nháy đèn một phát trắng, khung ngắm khóa lại, ảnh lấy liền bay ra rơi lả tả", d: 0.8,
    back: () => { const g = so(0, 0.24); F(1 - s(0.62, 0.86), () => { const r = 56 - 18 * g; for (const dx of [-1, 1]) for (const dy of [-1, 1]) { B(dx * r, -12 + dy * r * 0.8, dx * (r - 14), -12 + dy * r * 0.8, 3.4, C[3]); B(dx * r, -12 + dy * r * 0.8, dx * r, -12 + dy * (r * 0.8 - 13), 3.4, C[3]); } }); waves(0.28, -12, WHITE, C[2], 48); },
    front: () => { const pop = up(0.2, 0.26, 0.3, 0.44); F(s(0, 0.1) * (1 - s(0.66, 0.86)), () => camera(-38, -56, 1 + 0.2 * pop)); if (pop > 0) { glint(-30, -56, 28 * pop, WHITE); P([[-30, -56], [8, -30], [-8, -6]], WHITE, 0.6 * pop); } contact(0.28, 0, -12, 17); thrown(0.32, 5, -0.6, 2, 62, (x, y, i, q) => W(x, y, 1, sin(q * 5 + i) * 0.7, () => { R(-9, -11, 18, 22, X.bone); R(-7, -9, 14, 14, C[1]); star(0, -2, 5, 0, C[3], 5, 0.42); }), { fall: 44, x: -40, y: -30, life: 0.66 }); twinkle(0.3, 10, -12, X.gold, C[3], 60); },
  },
});
export const cosplayQueenStar1 = cos1.star1;
export const cosplayQueenFinish = cos1.finish;

// ---- starlight_idol
const ball = (x, y, rot) => W(x, y, 1, rot, () => { D(0, 0, 13, X.black); D(0, 0, 11, X.bone); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) L(d * 6, -7 + i * 4.6, d * 9, -6 + i * 4.6, X.red); for (let i = 0; i < 7; i++) L(-6 + i * 1.8, 2 * sin(i * 2.2), -4.2 + i * 1.8, 2 * sin(i * 2.2 + 2.2), C[1]); });
const stick = (x, y, an, c) => { B(x, y, x + 3 * sin(an), y + 8, 3, X.bone); B(x, y, x - 8 * sin(an), y - 13 * cos(an), 4.6, c); L(x, y, x - 7 * sin(an), y - 12 * cos(an), WHITE); };
const sticks = (al) => F(al, () => { for (let i = 0; i < 16; i++) stick((i - 7.5) * 12, 24 - 4 * abs(sin(u * 18 + i)), 0.5 * sin(u * 12 + i * 0.4), i % 3 ? C[2] : X.pink); });
const idolDances = {
  // Autograph Ball: signed, spun and served.
  autograph: {
    back: () => { const g = so(0.26, 0.4); if (g > 0) F(1 - s(0.6, 0.86), () => star(0, -12, 38 * g, u * 2, C[1], 5, 0.45)); },
    front: () => { const f = si(0.04, 0.27), q = s(0.3, 0.64), x = -88 + 78 * f - 34 * q, y = -6 - 22 * sin(PI * f) - 30 * sin(PI * q * 0.8) + 8 * f; F(1 - s(0.58, 0.74), () => { for (let i = 1; i < 4; i++) if (f < 1) star(x - i * 12, y + i * 2, 6 - i, u * 9 + i, C[3], 5, 0.42); ball(x, y, u * 22); }); contact(0.27, -4, -14, 14); waves(0.28, -12, C[3], X.pink, 36); twinkle(0.29, 10, -12, X.gold, X.pink, 56); },
  },
  // Dance Break: three quick steps, three heel marks of light.
  steps: {
    back: () => { beams(up(0, 0.1, 0.56, 0.84), C[2], X.pink); },
    front: () => { [[-18, 4, -0.5], [14, -16, 0.5], [-2, -30, 0]].forEach(([x, y, r], i) => { const t = 0.08 + i * 0.1, f = si(t - 0.08, t), q = s(t + 0.02, t + 0.2); if (f > 0 && q < 1) F(1 - q, () => { swath((k) => [x - 60 * (1 - k), y + 18 * (1 - k) * (i % 2 ? 1 : -1)], 9, q, f, i % 2 ? X.pink : C[2], WHITE, C[1], 12); heart(x - 60 * (1 - f), y, 6, X.pink); }); contact(t, x, y, 10); const g = s(t, t + 0.2); if (g > 0 && g < 1) W(x, y, 1, r, () => star(0, 0, 8 + 16 * g, 0, C[3], 5, 0.4), 1 - g); }); sparks(0.3, 10, -14, X.gold, X.pink, 52); roll(0.3, 0, 5, 58, C[1], C[2]); },
  },
};
export const starlightIdolStrike = dances("starlight_idol", "Ai Hoshino", idolDances, "steps", 6621);
const ai = firstStar("starlight_idol", { by: "Ai Hoshino" }, {
  seeds: 6630,
  tell: () => { F(up(0, 0.1, 0.86, 1), () => { sticks(so(0, 0.4)); beams(so(0.2, 0.6), C[3], X.pink); const k = up(0.45, 0.6, 0.72, 0.9); star(-40, -52, 9 * so(0.2, 0.5), u * 4, X.gold, 5, 0.42); glint(-40, -52, 20 * k, WHITE); }); },
  ult: {
    is: "Đèn rọi chụm lại, ngôi sao sáu tầng mọc sau lưng boss, chùm tim bắn thẳng một nhịp rồi que sáng vẫy khắp sân", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.55, 0.84), 96); beams(up(0, 0.1, 0.74, 0.94), C[2], X.pink); const g = so(HIT, HIT + 0.14); if (g > 0) F(1 - s(0.72, 0.92), () => { star(0, -18, 74 * g, u * 0.8, C[1], 6, 0.5); star(0, -18, 58 * g, -u, X.pink, 6, 0.5); star(0, -18, 40 * g, u, X.gold, 5, 0.42); star(0, -18, 24 * g, 0, WHITE, 5, 0.42); }); },
    front: () => { const f = si(0.05, HIT); if (f > 0 && u < HIT + 0.04) { for (let i = 1; i < 6; i++) heart(-88 + 88 * f - i * 11, -14 + 3 * sin(i * 2), 9 - i, i % 2 ? X.pink : C[2]); heart(-88 + 88 * f, -14, 13, X.red); } contact(HIT, 0, -14, 17); waves(HIT, -14, X.pink, X.gold, 58); thrown(HIT + 0.03, 14, -PI / 2, TAU, 80, (x, y, i, k) => (i % 2 ? heart(x, y, 6 * (1 - k) + 2, X.pink) : star(x, y, 7 * (1 - k) + 1, k * 6, X.gold, 5, 0.42)), { fall: 34, y: -14, life: 0.66 }); sticks(so(0.3, 0.45)); },
  },
  fin: {
    is: "Ngón tay làm tim, một trái tim bay tới nổ thành pháo sao, rừng que sáng giơ lên", d: 0.8,
    back: () => { const g = so(0.28, 0.4); F(1 - s(0.64, 0.9), () => { if (g > 0) { heart(0, -26, 34 * g, C[1]); heart(0, -26, 24 * g, C[2]); } }); sticks(so(0.2, 0.4) * (1 - s(0.82, 0.98))); },
    front: () => { const f = si(0.06, 0.27); F(s(0, 0.08) * (1 - s(0.4, 0.56)), () => { glint(-66, -30, 16 * up(0.04, 0.1, 0.16, 0.26), WHITE); heart(-66, -30, 9, X.pink); }); if (f > 0 && u < 0.29) { const x = -66 + 66 * f, y = -30 + 18 * f - 14 * sin(PI * f); heart(x, y, 12, X.red); heart(x - 3, y - 3, 5, X.pink); } contact(0.28, 0, -14, 16); waves(0.29, -14, X.pink, WHITE, 40); twinkle(0.3, 16, -14, X.gold, X.pink, 74); },
  },
});
export const starlightIdolStar1 = ai.star1;
export const starlightIdolFinish = ai.finish;

// ---- lycoris_ace
const lily = (x, y, r, t) => { if (r < 3) return; for (let i = 0; i < 9; i++) { const an = -PI / 2 + (i - 4) * 0.46; petal(x, y, an, r * 0.66, r * 0.09, X.red, X.wine); const m = at(x, y, an, r * 0.8), e = at(x, y, an - 0.25 * sin(i - 4), r); B(x, y, ...m, 1.4, X.red); B(...m, ...e, 1.4, X.red); D(...e, 1.8, X.gold); } D(x, y, r * 0.1, X.gold); };
const pellet = (x, y, an) => W(x, y, 1, an, () => { P([[-18, -2], [-3, -4], [-3, 4], [-18, 2]], X.bone); D(0, 0, 5, X.black); D(0, 0, 3.6, X.red); D(-1, -1, 1.2, WHITE); });
const tray = (x, y, rot) => W(x, y, 1, rot, () => { E(0, 0, 25, 7, X.black); E(0, -1, 23, 5.4, X.steel); E(0, -1.6, 17, 3, X.bone); });
const cup = (x, y, rot) => W(x, y, 1, rot, () => { P([[-9, -9], [9, -9], [7, 10], [-7, 10]], X.black); P([[-7, -7], [7, -7], [5.4, 8], [-5.4, 8]], X.bone); O(11, -1, 5, 2.4, X.bone); E(0, -7, 7, 2.4, X.brown); R(-6, -1, 12, 4, X.red); });
const lycoDances = {
  // Tray Launch: the silver tray comes up from under.
  tray: {
    back: () => { const g = so(0.04, 0.24); F(g * (1 - s(0.5, 0.8)), () => { for (const x of [-22, -8, 8, 22]) L(x, 26, x, 26 - (40 - abs(x)) * g, C[3]); }); },
    front: () => { const f = si(0.04, 0.27), b = so(0.27, 0.7); F(1 - s(0.66, 0.86), () => tray(-40 * (1 - f) + 30 * b, 26 - 30 * f - 42 * sin(PI * b * 0.8), 7 * b - 0.3 * (1 - f))); contact(0.27, 0, -6, 14); sparks(0.28, 12, -8, X.bone, X.steel, 58); for (let i = 0; i < 2; i++) { const q = so(0.28, 0.68); if (u > 0.28 && u < 0.68) cup((i ? 1 : -1) * (10 + 34 * q), -12 - 46 * sin(PI * q * 0.8), q * 7 * (i ? 1 : -1)); } },
  },
  // Coffee Rush: a full cup, straight down the line.
  coffee: {
    back: () => { const g = so(0.28, 0.42); if (g > 0) F(1 - s(0.58, 0.86), () => { for (let i = 0; i < 9; i++) { const an = -PI + (i * PI) / 8; B(...at(0, -8, an, 14), ...at(0, -8, an, (30 + 14 * h(i)) * g), 6, i % 2 ? X.brown : X.straw); } }); },
    front: () => { const f = si(0.02, 0.27), x = -88 + 70 * f; F(1 - s(0.5, 0.68), () => { if (f > 0) swath((k) => [-92 + (x + 92) * k + 14 * k * s(0.2, 0.28), -10 - 8 * sin(k * PI * 2)], 7, s(0.3, 0.5), 1, X.brown, X.straw, X.black, 12); cup(x, -14 - 6 * sin(PI * f), 1.3 * so(0.2, 0.3) + 4 * s(0.3, 0.55)); }); contact(0.27, -2, -10, 13); thrown(0.28, 14, -0.5, 2, 66, (x1, y1, i, k) => D(x1, y1, 3.4 * (1 - k) + 1, i % 3 ? X.brown : X.straw), { fall: 56, y: -10 }); for (let i = 0; i < 3; i++) { const q = s(0.36 + i * 0.06, 0.8 + i * 0.06); if (q > 0 && q < 1) puff(-14 + i * 14, -22 - 30 * q, 4 + 4 * q, X.steel, WHITE); } },
  },
};
export const lycorisAceStrike = dances("lycoris_ace", "Chisato", lycoDances, "tray", 6641);
const chi = firstStar("lycoris_ace", { by: "Chisato" }, {
  seeds: 6650,
  tell: () => { F(up(0, 0.1, 0.86, 1), () => { for (let i = 0; i < 3; i++) { const t = 0.12 + i * 0.2, q = s(t, t + 0.16), y = -30 + i * 14; if (q > 0 && q < 1) { L(70 - 180 * q, y, 110 - 180 * q, y, C[3]); D(70 - 180 * q, y, 2.4, WHITE); } } const k = so(0, 0.4); for (let i = 1; i < 4; i++) E(-66 - 10 * i * (1 - s(0.5, 0.7)), -12, 7 * k, 22 * k, C[1]); glint(-60, -38, 22 * up(0.62, 0.7, 0.74, 0.88), WHITE); D(-60, -38, 3, X.red); }); },
  ult: {
    is: "Vệt né đạn loé, ba viên đạn cao su bắn dồn một nhịp, hoa bỉ ngạn đỏ nở lớn sau lưng rồi cánh rơi", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.55, 0.84), 96); const g = so(HIT, HIT + 0.2); F(1 - s(0.74, 0.94), () => { lily(0, -26, 66 * g, u); lily(-54, 6, 30 * so(0.34, 0.54), u); lily(54, 8, 28 * so(0.4, 0.6), u); }); },
    front: () => { [[-30, 0], [-12, 1], [-22, 2]].forEach(([y, i]) => { const t = HIT - 0.06 + i * 0.05, f = si(t - 0.07, t + 0.02); if (f > 0 && f < 1) pellet(-92 + 92 * f, y, 0); contact(t + 0.02, -2, y, 10); const g = s(t + 0.02, t + 0.2); if (g > 0 && g < 1) O(-2, y, 6 + 22 * g, 3 * (1 - g) + 0.6, i % 2 ? X.red : WHITE, 1 - g); }); contact(0.24, 0, -16, 16); thrown(0.3, 16, -PI / 2, TAU, 62, (x, y, i, k) => petal(x, y, k * 6 + i, 12, 2.6, i % 2 ? X.red : X.wine), { fall: 54, y: -24, life: 0.7 }); sparks(0.24, 12, -16, X.bone, X.red, 76); roll(0.24, 0, 8, 70, C[1], X.wine); },
  },
  fin: {
    is: "Hộp quà giao tận nơi rơi trúng đầu mục tiêu, nơ đỏ bung, tách và hoa văng ra", d: 0.8,
    back: () => { const g = so(0.28, 0.46); F(1 - s(0.64, 0.88), () => { lily(0, -30, 46 * g, u); }); },
    front: () => { const f = si(0.02, 0.27), b = up(0.29, 0.4, 0.4, 0.52), y = -84 + 56 * f - 14 * b; F(1 - s(0.34, 0.46), () => W(0, y, 1, 0.3 * (1 - f), () => { R(-17, -13, 34, 26, X.black); R(-15, -11, 30, 22, X.straw); R(-4, -11, 8, 22, X.red); R(-15, -3, 30, 6, X.red); for (const d of [-1, 1]) petal(0, -12, -PI / 2 + d * 0.9, 13, 5, X.red, X.wine); })); contact(0.28, 0, -18, 16); waves(0.29, -20, X.red, WHITE, 36); thrown(0.34, 12, -PI / 2, 4.4, 70, (x, y1, i, k) => (i % 4 === 0 ? cup(x, y1, k * 8 + i) : W(x, y1, 1, k * 9 + i, () => R(-5, -4, 10, 8, i % 2 ? X.straw : X.red))), { fall: 58, y: -28 }); roll(0.32, 0, 6, 68, C[1], C[2]); },
  },
});
export const lycorisAceStar1 = chi.star1;
export const lycorisAceFinish = chi.finish;
