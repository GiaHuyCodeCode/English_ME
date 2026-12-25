// Tanjiro, Ichigo, Jinwoo and Zoro: the first-star ultimate, the finisher, and the two techniques everyone knows them by.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, W, F, move, puff, petal, cracks, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, blaze, chips, eye, gone, man, slabs, speed, spikes, stone } from "./_lead.js";

/** A plain long blade from the hand at the origin along +x. */
const katana = (len, c = X.steel, grip = X.black) => { P([[0, -3], [len - 9, -4.6], [len, 0], [len - 8, 3], [0, 3]], X.black); P([[0, -1.6], [len - 9, -3], [len - 3, -0.4], [0, 1.4]], c); L(2, -1.6, len - 9, -2.8, WHITE); B(0, -5, 0, 5, 3, X.gold); B(-2, 0, -16, 0, 4, grip); };

// ---- sun_breath: Kamado Tanjiro
const sun = (x, y, r, g) => { for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + u * 1.2, l = r * (1.36 + 0.2 * (i % 2)); P([at(x, y, an - 0.2, r * 0.9), at(x, y, an + 0.1, l * g), at(x, y, an + 0.2, r * 0.9)], i % 2 ? X.orange : X.red); } D(x, y, r, X.orange); D(x, y, r * 0.86, X.gold); D(x - r * 0.24, y - r * 0.26, r * 0.4, X.bone); };
/** The dance: one unbroken ribbon of fire, three times round the target and up. */
const ribbon = (front, from, to, w = 13) => { const f = (k) => { const an = 2.6 + k * TAU * 2.4; return [cos(an) * (62 - 16 * k), 20 - 60 * k + sin(an) * 13, sin(an)]; }; const n = 52; for (let i = 0; i < n; i++) { const k = i / n; if (k < from || k > to) continue; const [x0, y0, z0] = f(k), [x1, y1] = f(k + 1.15 / n); if ((z0 > 0) !== front) continue; const v = (front ? 0.26 : 1) * w * (0.5 + 0.5 * sin(k * 21)); if (i % 2 && !front) P([[x0 - 6, y0], [x0 - 2, y0 - v * 1.7], [x0 + 6, y0]], X.orange); B(x0, y0, x1, y1, v + (front ? 3 : 5), C[1]); B(x0, y0, x1, y1, v + 1, C[2]); B(x0, y0, x1, y1, max(1.4, v * 0.45), X.gold); } };
export const sunBreathStar1 = move("sun_breath star 1", {
  is: "Điệu múa vẽ một vòng lửa liền không đứt quanh con mồi, mặt trời mọc lên sau lưng nó", d: 0.85,
  tell: () => { const f = so(0, 0.9), path = (k) => [-84 + 110 * k, 14 - 26 * sin(k * 7) * (1 - 0.3 * k)]; F(1 - s(0.9, 1), () => { swath(path, 7, max(0, f - 0.5), f, X.orange, X.gold, C[1], 16); const [x, y] = path(f); W(x, y, 0.7, -0.5 + sin(f * 7), () => katana(40, X.gold)); blaze(x, y, 12, 0.3, [C[2], X.orange, X.gold]); }); },
  back: () => { hush(up(0, 0.08, 0.5, 0.86), 92); const g = so(HIT - 0.04, 0.42); if (g > 0.01) gone(0.68, 0.92, () => sun(0, 40 - 62 * g, 36, 0.8 + 0.2 * sin(u * 30))); gone(0.7, 0.9, () => ribbon(false, s(0.5, 0.86), so(0, 0.4))); },
  front: () => { gone(0.7, 0.9, () => ribbon(true, s(0.5, 0.86), so(0, 0.4))); contact(HIT, 0, -4, 9); chips(HIT, 14, -PI / 2, 3.2, 78, [X.orange, X.gold, C[2]], 6); for (let i = 0; i < 7; i++) { const g = s(0.4 + 0.05 * i, 0.98); if (g > 0 && g < 1) F(1 - g, () => blaze(-66 + i * 22, 24 - 30 * g, 11, sin(u * 20 + i) * 0.4, [C[2], X.orange, X.gold])); } scar(HIT, -56, 56, 4); },
}, 6111);
export const sunBreathFinish = move("sun_breath finish", {
  is: "Mười hai nhát chém nối đuôi nhau thành một chiếc nhẫn lửa, rồi nhẫn siết lại quanh con mồi: thức thứ mười ba", d: 0.8,
  back: () => { hush(up(0, 0.08, 0.6, 0.9), 88); const q = si(0.5, 0.64), r = 54 * (1 - 0.6 * q); gone(0.66, 0.84, () => { for (let i = 0; i < 12; i++) { const t = i * 0.024, f = so(t, t + 0.07), a0 = -PI / 2 + i * TAU / 12; if (f > 0.02) { const m = at(0, -6, a0 + 0.28, r); P([at(...m, a0 - PI / 2, 24 * f), at(...m, a0, 7), at(...m, a0 + PI / 2, 24 * f), at(...m, a0, -5)], C[1]); P([at(...m, a0 - PI / 2, 20 * f), at(...m, a0, 4.6), at(...m, a0 + PI / 2, 20 * f), at(...m, a0, -3)], i % 2 ? X.orange : C[2]); L(...at(...m, a0 - PI / 2, 17 * f), ...at(...m, a0 + PI / 2, 17 * f), X.gold); if (u > 0.3) W(...at(0, -6, a0 + 0.28, r + 4), 1, a0 + 0.28 + PI / 2, () => blaze(0, 0, 13 + 5 * sin(u * 40 + i * 2), 0.4, [C[2], X.orange, X.gold])); } } }); },
  front: () => { const g = so(HIT - 0.1, HIT + 0.05); if (g > 0) gone(0.34, 0.5, () => { swath((k) => [-58 + 116 * k, -40 + 66 * k - 12 * sin(k * PI)], 6, max(0, s(0.2, 0.46) - 0.1), g, X.orange, WHITE, C[1], 12); }); contact(HIT, 0, -4, 9); const q = s(0.6, 0.7); contact(0.63, 0, -6, 8); if (q > 0) { chips(0.63, 16, -PI / 2, 4.6, 82, [X.gold, X.orange, C[2]], -4); for (let i = 0; i < 5; i++) gone(0.84, 0.98, () => blaze(-34 + i * 17, 26, (i % 2 ? 24 : 15) * so(0.63, 0.7), 0.2 * sin(u * 30 + i), [C[2], X.orange, X.gold])); } scar(HIT, -44, 58, 4); },
}, 6112);
const wheel = {
  back: () => W(15, 0, 1, 0, () => { hush(up(0, 0.1, 0.5, 0.8), 74); const x = -100 + 100 * si(0, IN) + 92 * so(0.42, 0.8), r = 33, an = u * 26; gone(0.7, 0.86, () => { for (let i = 0; i < 9; i++) W(...at(x, -7, an + i * TAU / 9, r - 2), 1, an + i * TAU / 9 + PI / 2, () => blaze(0, 0, 15, -0.7, [C[2], X.orange, X.gold])); O(x, -7, r, 11, C[1]); O(x, -7, r - 1.5, 7, C[2]); O(x, -7, r - 3, 3, X.gold); for (let i = 0; i < 6; i++) B(x, -7, ...at(x, -7, an + i * PI / 3, r - 6), 3.4, i % 2 ? X.orange : C[2]); D(x, -7, 6, X.gold); }); }),
  front: () => W(15, 0, 1, 0, () => { const x = -100 + 100 * si(0, IN) + 92 * so(0.42, 0.8); if (u < 0.7) O(x, -7, 33, 1.6, X.gold); contact(IN, 0, -6, 9); if (u > IN && u < 0.52) thrown(IN, 14, PI * 0.94, 1.1, 84, (x0, y0) => L(x0, y0, x0 + 8, y0 + 2, X.gold), { y: 16, life: 0.4 }); scar(0.08, -96, min(76, x + 10), 4); for (let i = 0; i < 7; i++) { const x0 = -80 + i * 25, g = s(0.2 + i * 0.06, 0.7 + i * 0.05); if (g > 0 && g < 1 && x0 < x) F(1 - g, () => blaze(x0, 26, 15 * (1 - 0.4 * g), 0.3 * sin(u * 28 + i), [C[2], X.orange, X.gold])); } }),
};
const sky = {
  back: () => W(15, 0, 1, 0, () => { const g = so(IN, 0.46); gone(0.66, 0.9, () => { if (g > 0.01) { const H = 25 * g; P([[-104, -28], [-60, -28 - H], [60, -28 - H * 1.1], [92, -28], [60, -28 + H * 0.7], [-60, -28 + H * 0.6]], X.blue); P([[-88, -28], [-50, -28 - H * 0.72], [54, -28 - H * 0.8], [78, -28], [50, -28 + H * 0.46], [-50, -28 + H * 0.4]], X.ice); D(26, -34, 9 * g, X.gold); } const o = so(0, 0.16); F(o, () => { for (const d of [-1, 1]) for (const [c, r0] of [[X.steel, 2.4], [X.bone, 0]]) for (let i = 0; i < 8; i++) D(-84 + i * 24, -28 + d * (5 + 24 * g + 4 * (i % 2)), 11 + 3 * h(i) + r0, c); }); }); }),
  front: () => W(15, 0, 1, 0, () => { const f = si(0.08, IN); gone(0.4, 0.62, () => { swath((k) => [-98 + 184 * k, -5 - 5 * sin(k * PI)], 8, max(0, s(0.34, 0.6)), f, X.orange, WHITE, C[2], 14); }); contact(IN, 0, -9, 9); if (u > IN) { chips(IN, 12, 0, 1.3, 90, [X.orange, X.gold]); gone(0.5, 0.76, () => { L(-96, -9, 84, -9, WHITE); }); } }),
};

// ---- soul_swordsman: Kurosaki Ichigo
const ichigo = spikes(X.orange, 7, 14);
/** A thick crescent, horns to the left, opening r wide, in three flat tones. */
const moon = (x, y, r, rot, fat, cols) => W(x, y, 1, rot, () => cols.forEach(([c, g]) => { const out = [], inn = []; for (let i = 0; i <= 14; i++) { const an = -1.72 + 3.44 * i / 14; out.push([cos(an) * (r + g), sin(an) * (r + g)]); inn.unshift([cos(an) * (r - fat - g * 0.4) - fat * 0.9, sin(an) * (r + g)]); } P([...out, ...inn], c); }));
export const soulSwordsmanStar1 = move("soul_swordsman star 1", {
  is: "Kiếm giơ thẳng, năng lượng đen cuộn vào lưỡi kiếm; một trăng khuyết đen khổng lồ chém qua, bầu trời còn lại một vết hở", d: 1.2,
  tell: () => { F(1 - s(0.9, 1), () => { man(-36, 6, 1.05, "raise", C[1], X.black, false, ichigo); W(-36, -36, 1, -PI / 2, () => katana(54, X.iron)); for (let i = 0; i < 3; i++) swath((k) => { const an = u * 9 + i * TAU / 3 + k * 4; return [-36 + cos(an) * (30 * (1 - k) + 4), 24 - 106 * k + sin(an) * 6]; }, 8, max(0, so(0, 0.8) - 0.55), so(0, 0.8), X.black, X.red, C[1], 14); }); },
  back: () => {
    hush(up(0, 0.06, 0.6, 0.9), 100); const f = si(0, HIT), g = so(HIT, 0.6), x = -92 * (1 - f) + 30 * g;
    if (u > HIT) gone(0.76, 0.94, () => { const w = 26 * so(HIT, HIT + 0.08) * (1 - 0.86 * si(0.56, 0.76)); P([[-14 - w * 0.2, -100], [18 + w * 0.3, -100], [w + 5, -40], [w * 0.8 + 3, 10], [4, 34], [-w * 0.8 - 3, 6], [-w - 5, -44]], C[2]); P([[-10 - w * 0.2, -100], [14 + w * 0.2, -100], [w, -40], [w * 0.8, 8], [3, 30], [-w * 0.8, 4], [-w, -44]], X.black); });
    F(1 - s(0.42, 0.62), () => moon(x - 26, -14, 74, -0.16, 30, [[C[2], 5], [C[1], 0], [X.black, -8]]));
  },
  front: () => { const f = si(0.04, HIT); gone(0.32, 0.5, () => { swath((k) => [12 * sin(k * PI) - 2, -92 + 116 * k], 5, max(0, s(0.3, 0.46)), f, WHITE, WHITE, C[2], 12); }); contact(HIT, 4, -6, 10); if (u > HIT) { scar(HIT, -30, 70, 5); thrown(HIT, 16, -0.4, 2.8, 100, (x, y, i, g) => W(x, y, 1, g * 6 + i, () => { P([[-7, 0], [0, -4], [8, 0], [0, 4]], C[2]); P([[-5, 0], [0, -2], [5, 0], [0, 2]], X.black); }), { y: -8 }); } roll(HIT, 1, 6, 84, C[0], C[2]); if (u > 0.5) for (let i = 0; i < 9; i++) { const g = (u * 1.8 + h(i)) % 1; L(-80 + 150 * h(i + 3), -70 + 90 * g, -82 + 150 * h(i + 3), -58 + 90 * g, C[3], 0.8 * (1 - s(0.84, 0.98))); } },
}, 6113);
export const soulSwordsmanFinish = move("soul_swordsman finish", {
  is: "Trăng khuyết đen thứ nhất dựng đứng, trăng khuyết thứ hai nằm ngang; hai vệt khóa thành chữ thập rồi cùng nổ tung", d: 0.8,
  back: () => {
    hush(up(0, 0.08, 0.6, 0.9), 90); const cross = (rot, t) => { const f = si(t - 0.12, t), sw = 1 + 0.18 * si(0.46, 0.6); if (f > 0) gone(0.6, 0.76, () => W(0, -6, sw, rot, () => { for (const [c, g] of [[C[2], 5], [C[1], 0], [X.black, -6]]) { const l = 80 * f + g; const t0 = f * (13 + g), t1 = f * (7 + g); P([[-l, -4], [-l / 4, -t0], [l / 4, -t0], [l, 0], [l / 4, t1], [-l / 4, t1]], c); } L(-70 * f, -7, 60 * f, -8, C[3]); })); };
    cross(PI / 2 - 0.16, HIT); cross(-0.12, HIT + 0.12);
    const b = so(0.56, 0.66); if (b > 0.01) gone(0.72, 0.92, () => { for (let i = 0; i < 4; i++) moon(...at(0, -6, i * PI / 2 - 0.12, 30 * b), 30, i * PI / 2 - 0.12, 13, [[C[2], 3], [C[1], 0]]); });
  },
  front: () => { const f = si(0.05, HIT), g = si(HIT, HIT + 0.12); gone(0.36, 0.56, () => { swath((k) => [4 - 8 * k, -76 + 104 * k], 2.2, 0, f, WHITE, WHITE, C[2], 9); if (g > 0) swath((k) => [-84 + 160 * k, 2 - 14 * k], 4, 0, g, WHITE, WHITE, C[2], 9); }); contact(HIT, 0, -4, 7); contact(HIT + 0.12, 0, -6, 7); contact(0.56, 0, -6, 9); chips(0.57, 18, 0, 6.2, 92, [C[2], C[3], X.black], -6); scar(HIT, -40, 40, 4); },
}, 6114);
const step = {
  back: () => { [[-76, 6, 0, "dash"], [-40, -34, 0.07, "dash"], [44, 4, 0.15, "dash"]].forEach(([x, y, t, pose], i) => { const g = up(t, t + 0.03, t + (i > 1 ? 0.34 : 0.12), t + (i > 1 ? 0.6 : 0.4)); if (g > 0.02) F(g, () => { man(x, y, 1.05, pose, i > 1 ? C[1] : X.blue, i > 1 ? C[2] : C[0], false, ichigo); W(x + 20, y - 9, 1, 0.25, () => katana(34, X.black)); for (let k = 0; k < 4; k++) if (i < 2) B(x - 34, y - 26 + k * 13, x + 30, y - 26 + k * 13 - 4, 2.4, C[0]); }); }); },
  front: () => { const pts = [[-76, 0], [-40, -40], [44, -2]], f = [s(0.02, 0.08), s(0.12, IN)]; for (let i = 0; i < 2; i++) if (f[i] > 0) gone(0.3 + i * 0.1, 0.5 + i * 0.1, () => { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; swath((k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k], i ? 7 : 4, 0, f[i], i ? X.black : C[3], i ? WHITE : C[3], i ? C[2] : C[0], 8); }); contact(IN, 0, -20, 9); chips(IN, 12, 0.2, 1.4, 84, [C[2], C[3], X.black], -14); for (const [x, y, t] of [[-76, 22, 0.02], [44, 22, 0.2]]) { const g = so(t, t + 0.24); if (g > 0 && g < 1) F(1 - g, () => { puff(x - 14 * g, y, 6 * g + 2, X.iron, X.steel); }); } },
};
const mask = {
  back: () => {
    hush(up(0, 0.1, 0.6, 0.86), 80); const g = so(0, 0.18), j = up(IN - 0.06, IN + 0.03, 0.56, 0.7), sh = 2 * sin(u * 90) * j; if (g > 0.01) gone(0.68, 0.9, () => W(sh, -26, 1.08 * (0.7 + 0.3 * g), 0, () => {
      const half = (c, k) => P([[-2, -44 - k], [22 + k, -40 - k], [38 + k, -22], [40 + k, 2], [30 + k, 20], [4, 25 + k], [-6, 12], [2, -2], [-8, -16], [3, -28]], c); half(X.black, 3); half(X.bone, 0);
      P([[7, -14], [30, -20], [34, -7], [20, -2], [9, -5]], X.black); D(21, -10, 4.4, X.gold); D(21, -10, 1.8, X.red); for (const [x0, w] of [[11, 4], [20, 3.4], [29, 3]]) { P([[x0, -40], [x0 + w, -39], [x0 + w - 1, -21], [x0, -19]], X.red); P([[x0, -1], [x0 + w, -2], [x0 + w - 1, 12], [x0 + 1, 13]], X.red); }
      P([[-4, 25 + 20 * j], [6, 40 + 22 * j], [26, 34 + 20 * j], [34, 16 + 13 * j], [26, 20 + 15 * j]], X.black); P([[0, 27 + 20 * j], [7, 37 + 22 * j], [24, 31 + 20 * j], [30, 20 + 14 * j]], X.bone);
      for (let i = 0; i < 5; i++) { const x = 3 + i * 6; P([[x, 20 - i], [x + 6, 19 - i], [x + 3, 30 - i]], X.bone); L(x, 20 - i, x + 3, 30 - i, X.black); } P([[-2, -42], [-34, -44], [-20, -30], [-40, -22], [-18, -14], [-30, 2], [-7, 2], [-8, -16]], X.orange); P([[-2, -42], [-28, -40], [-14, -30], [-6, -20]], X.gold);
    })); },
  front: () => { for (let i = 0; i < 4; i++) { const t = IN - 0.03 + i * 0.08, g = so(t, t + 0.4); if (g > 0 && g < 1) F(1 - g, () => { const r = 24 + 62 * g; swath((k) => at(0, -4, 0.3 + 2.54 * k, r), 5 * (1 - g) + 1.6, 0, 1, i % 2 ? C[2] : WHITE, WHITE, C[0], 10); }); } contact(IN, 0, 2, 8); chips(0.56, 13, -PI / 2, 5, 70, [X.bone, X.red, X.bone], -26); if (u > IN) gone(0.8, 0.95, () => cracks(IN, 7, 50)); },
};

// ---- solo_monarch: Sung Jinwoo
const soldier = (x, y, k, pose, flip) => man(x, y, k, pose, C[1], C[2], flip, (hd) => { P([[hd[0] - 8, hd[1] - 3], [hd[0] - 3, hd[1] - 15], [hd[0] + 2, hd[1] - 7], [hd[0] + 8, hd[1] - 15], [hd[0] + 8, hd[1] - 2]], C[2]); B(hd[0] + 1, hd[1] - 1, hd[0] + 7, hd[1] - 1, 2.4, C[3]); });
const pool = (g, w = 86) => { if (g < 0.02) return; E(0, 26, w * g + 4, 9 * g + 2, C[2]); E(0, 26, w * g, 9 * g, X.black); };
export const soloMonarchStar1 = move("solo_monarch star 1", {
  is: "Hai mắt tím mở trong bóng tối, bóng dưới sàn loang rộng như mực; cả một hàng quân đen mắt xanh đứng dậy từ trong bóng", d: 1.15,
  tell: () => { hush(up(0, 0.2, 0.86, 1), 90, -20); const g = so(0.24, 0.5); F(1 - s(0.9, 1), () => { for (const d of [-1, 1]) W(d * 24, -26, 1, d * 0.2, () => eye(0, 0, 17, g, C[2], C[3], C[0])); for (const d of [-1, 1]) if (g > 0.8) swath((k) => [d * (36 + 34 * k), -30 - 18 * k + 4 * sin(k * 9 + u * 30)], 6, 0, s(0.44, 0.8), C[2], C[3], C[1], 8); }); },
  back: () => {
    hush(up(0, 0.05, 0.72, 0.94), 104); pool(so(0, HIT), 98); for (const d of [-1, 1]) gone(0.3, 0.5, () => W(d * 24, -58, 0.9, d * 0.2, () => eye(0, 0, 15, 1, C[2], C[3], C[0])));
    [[-74, 0.24, 1], [70, 0.28, 1], [-46, HIT, 1.25], [44, HIT + 0.02, 1.25], [0, 0.34, 1.6]].forEach(([x, t, k], i) => { const g = so(t, t + 0.2), q = si(0.74 + 0.03 * i, 0.96); if (g > 0.02 && q < 1) { const y = 25 - 19 * k + 54 * k * (1 - g) + 40 * q; F(g * (1 - q), () => soldier(x, i === 4 ? y - 12 : y, k, "stand", x > 0)); } });
  },
  front: () => {
    const g = so(HIT - 0.05, HIT + 0.05), q = si(0.5, 0.7); if (g > 0 && q < 1) for (const [x, H, d] of [[-24, 48, 1], [-13, 34, 1], [15, 38, -1], [27, 52, -1]]) { const y = 27 - H * g * (1 - q); P([[x - 6, 29], [x + d * 7, y - 3], [x + 6, 29]], C[2]); P([[x - 3.6, 29], [x + d * 7, y + 3], [x + 3.6, 29]], X.black); }
    contact(HIT, 0, 0, 9); for (let i = 0; i < 14; i++) { const t = HIT + h(i) * 0.4, k = s(t, t + 0.4); if (k > 0 && k < 1) { const x = -88 + 170 * h(i + 5) + 5 * sin(k * 9 + i); P([[x - 3, 24 - 74 * k], [x, 13 - 78 * k], [x + 3, 24 - 74 * k]], i % 3 ? C[2] : C[3], 1 - k); } }
    if (u > 0.02) gone(0.86, 0.98, () => { swath((k) => [-84 + 168 * k, 27 + 6 * sin(k * PI)], 4, 0, so(0, HIT), C[2], C[3], X.black, 12); });
  },
}, 6115);
export const soloMonarchFinish = move("solo_monarch finish", {
  is: "Lính bóng trồi từ sàn ở cả hai bên và đồng loạt đâm: sáu mũi giáo gặp nhau ở một điểm", d: 0.8,
  back: () => { hush(up(0, 0.06, 0.64, 0.9), 94); pool(so(0, 0.12) * (1 - si(0.82, 0.96)), 96); [[-70, 1], [-50, 1.25], [66, 1], [48, 1.25], [-88, 0.8], [84, 0.8]].forEach(([x, k], i) => { const g = so(0, 0.12), q = si(0.62 + 0.03 * i, 0.86); if (q < 1) F(1 - q, () => soldier(x + (x > 0 ? 9 : -9) * (1 - si(0.1, HIT)), 25 - 19 * k + 44 * (1 - g) + 44 * q, k, "punch", x > 0)); }); },
  front: () => { const f = si(0.1, HIT), q = si(0.5, 0.66); if (f > 0) gone(0.6, 0.72, () => { [[-1, -34], [-1, -8], [-1, 14], [1, -30], [1, -6], [1, 16]].forEach(([d, y], i) => { const r = 96 - 86 * f + 30 * q, y1 = -4 + (y + 4) * (r / 72); const an = Math.atan2(-4 - y1, -d * r); W(d * r, y1, 1, an, () => { B(-46, 0, 0, 0, 4.4, X.black); B(-46, 0, 0, 0, 2, C[1]); P([[-6, -5], [8, 0], [-6, 5]], C[2]); P([[-4, -2.6], [6, 0], [-4, 2.6]], i % 2 ? C[3] : WHITE); }); }); }); contact(HIT, 0, -4, 9); chips(HIT, 14, -PI / 2, 5, 72, [C[2], C[3], X.black]); if (u > HIT && u < 0.4) for (let i = 0; i < 3; i++) O(0, -4, 12 + 40 * s(HIT + i * 0.04, 0.42), 1.6, i % 2 ? C[3] : C[2], 1 - s(HIT, 0.4)); },
}, 6116);
const swap = {
  back: () => { for (const [x, g] of [[-50, up(0, 0.05, 0.16, 0.3)], [44, up(0.06, 0.14, 0.6, 0.8)]]) if (g > 0.02) { E(x, 26, 26 * g + 3, 7 * g + 1, C[2]); E(x, 26, 26 * g, 7 * g, X.black); } const q = si(0, 0.13); if (q < 1) man(-50, 6 + 44 * q, 1.05, "stand", C[1], C[2], false, spikes(X.black, 6, 13)); const g = so(0.12, IN); if (g > 0.02) gone(0.6, 0.8, () => { man(44, 6 + 40 * (1 - g), 1.08, "punch", C[1], C[3], true, spikes(X.black, 6, 13)); }); for (let i = 0; i < 5; i++) { const k = s(0.04 + i * 0.015, 0.2 + i * 0.015); if (k > 0 && k < 1) D(-50 + 94 * k, 26 + 3 * sin(k * PI), 6, X.black); } },
  front: () => { const f = so(IN - 0.05, IN + 0.05); if (f > 0) gone(0.42, 0.62, () => { for (const [d, y] of [[-1, -16], [1, 6]]) swath((k) => [34 - 72 * k, y + d * 14 * (k - 0.5) - 7 * sin(k * PI)], 5, max(0, s(0.36, 0.6)), f, C[2], WHITE, X.black, 10); }); contact(IN, 2, -5, 8); chips(IN, 13, PI, 1.6, 84, [C[2], C[3]]); if (u < 0.4) for (let i = 0; i < 4; i++) { const k = s(i * 0.03, 0.2 + i * 0.03); if (k > 0 && k < 1) P([[-58 + i * 6, 24 - 40 * k], [-55 + i * 6, 12 - 46 * k], [-52 + i * 6, 24 - 40 * k]], C[3], 1 - k); } },
};
/** A hand nobody sees: only its outline, closing over the target from above. */
const hand = (x, y, k, close, c, w) => W(x, y, k, 0, () => { B(-15, -56, -17, -22, w, c); B(15, -56, 17, -22, w, c); for (let i = 0; i < 4; i++) { const x0 = -20 + i * 13.4, l = [18, 25, 26, 20][i], b = (x0 < 0 ? 6 : -6) * close; const q0 = [x0 - 5, -10], q1 = [x0 - 5 + b * 0.4, -10 + l], q2 = [x0 + b, -10 + l + 7 - 4 * close], q3 = [x0 + 5 + b * 0.4, -10 + l], q4 = [x0 + 5, -10]; B(...q0, ...q1, w, c); B(...q1, ...q2, w, c); B(...q2, ...q3, w, c); B(...q3, ...q4, w, c); } B(-17, -22, -25, -10, w, c); B(17, -22, 26, -10, w, c); B(-19, -18, -34, -6 + 5 * close, w, c); B(-34, -6 + 5 * close, -33, 7, w, c); B(-33, 7, -25, -4, w, c); });
const authority = {
  back: () => { hush(up(0, 0.1, 0.5, 0.8), 78); const g = so(0, 0.1), lift = up(0.04, 0.14, 0.17, IN); gone(0.56, 0.78, () => F(g, () => { hand(0, -14 - 24 * lift, 1.3, s(0, 0.1), C[1], 6); hand(0, -14 - 24 * lift, 1.3, s(0, 0.1), C[2], 2.6); })); for (let i = 0; i < 8; i++) { const x = (i % 2 ? 1 : -1) * (22 + 9 * i), y = 20 - (30 + 34 * h(i)) * lift; if (u < IN + 0.02) stone(x, y, 5 + 4 * h(i + 3), u * 6 + i); } slabs(IN, 4, 38); },
  front: () => { if (u < IN) for (let i = 0; i < 5; i++) { const k = (u * 6 + i * 0.2) % 1; L(-28 + i * 14, 22 - 50 * k, -28 + i * 14, 10 - 50 * k, C[3]); } contact(IN, 0, -10, 9); if (u > IN) gone(0.8, 0.95, () => cracks(IN, 9, 64)); if (u > IN && u < 0.46) for (let i = 0; i < 5; i++) L(-36 + i * 18, -74, -36 + i * 18, -34, i % 2 ? C[2] : C[3], 1 - s(IN, 0.46)); const g = s(IN, 0.56); if (g > 0 && g < 1) F(1 - g, () => swath((k) => [cos(PI * k) * (24 + 64 * g), 25 + 8 * sin(PI * k)], 6, 0, 1, C[2], C[3], X.black, 9)); chips(IN, 12, -PI / 2, 2.8, 74, [X.steel, X.iron, C[2]], 20); },
};

// ---- three_sword: Roronoa Zoro
const zoro = ([x, y]) => { P([[x - 9, y - 2], [x - 6, y - 10], [x + 6, y - 10], [x + 9, y - 2]], X.black); B(x - 8, y - 1, x - 20, y + 4, 3, X.black); };
export const threeSwordStar1 = move("three_sword star 1", {
  is: "Buộc chặt khăn đen, ba lưỡi kiếm lần lượt lóe sáng; một nhát lướt qua, ba vệt song song mở ra sau đó mới tới tiếng gió", d: 1.1,
  tell: () => { F(1 - s(0.9, 1), () => { const g = so(0, 0.3); B(-46, -40, -46 + 60 * g, -40, 11, X.black); B(-44, -42, -46 + 58 * g, -42, 2, C[2]); if (g > 0.9) for (const d of [0, 7]) { const y = -38 + d; swath((k) => [14 + 34 * k, y + 5 * k + 5 * sin(k * 5 + u * 22)], 6, 0, s(0.26, 0.4), X.black, C[1], C[1], 7); } [-1, 0, 1].forEach((d, i) => { const t = 0.34 + i * 0.16, k = so(t, t + 0.1); if (k > 0.02) { W(-52, -14 + i * 15, 1, -0.05 + d * 0.06, () => katana(96 * k, i === 1 ? X.bone : X.steel, [C[1], WHITE, X.wine][i])); const q = s(t, t + 0.18), x = -44 + 82 * q; if (q < 1) { L(x - 7, -14 + i * 15, x + 7, -14 + i * 15, WHITE); L(x, -21 + i * 15, x, -7 + i * 15, WHITE); } } }); }); },
  back: () => {
    hush(up(0, 0.05, 0.6, 0.9), 96); const f = si(0, HIT), g = so(HIT + 0.05, 0.4), q = si(0.6, 0.76); if (u < HIT + 0.02) { speed(-100 + 150 * f, 0, 6, C[3], 50, 9); man(-100 + 158 * f, 4, 1.1, "dash", C[1], X.black, false, zoro); } else gone(0.74, 0.92, () => { man(58, 6, 1.12, "dash", C[1], X.black, false, zoro); W(74, -4, 1, 0.4, () => katana(30)); W(36, 2, 1, 2.7, () => katana(30, X.bone, WHITE)); });
    if (g > 0.01) gone(0.76, 0.9, () => { [-24, -4, 16].forEach((y, i) => { const H = (9 + 4 * (i === 1)) * g * (1 - q); for (const [c, w] of [[C[2], 4], [C[3], 1.6], [X.black, 0]]) P([[-96 - w, y + 9], [-20, y - H - w], [30, y - 3 - H - w], [78 + w, y - 9], [20, y - 2 + H * 0.6 + w], [-30, y + 3 + H * 0.6 + w]], c); }); });
  },
  front: () => { const f = so(HIT - 0.06, HIT + 0.02); if (f > 0) gone(HIT + 0.12, HIT + 0.26, () => { for (const y of [-24, -4, 16]) swath((k) => [-94 + 138 * k, y + 8 - 14 * k], 1.6, 0, f, WHITE, WHITE, C[2], 8); }); contact(HIT, 0, -4, 7); thrown(HIT + 0.05, 14, -PI / 2, 4.4, 58, (x, y, i, g) => petal(x, y, g * 8 + i, 11, 4, i % 3 ? C[2] : C[3], C[0]), { y: -4, fall: 34 }); contact(0.62, 0, -4, 6); scar(HIT, -70, 44, 4); roll(HIT, 0, 5, 60, C[1], C[2]); },
}, 6117);
export const threeSwordFinish = move("three_sword finish", {
  is: "Khí thế hiện thành bóng ba đầu sáu tay; chín lưỡi kiếm cùng dồn vào đúng một điểm", d: 0.8,
  back: () => {
    hush(up(0, 0.05, 0.64, 0.9), 100); const g = so(0, 0.12), f = si(0.06, HIT), re = so(0.34, 0.5); gone(0.62, 0.86, () => F(g, () => {
      P([[-26, 30], [-34, -18], [-20, -40], [20, -40], [34, -18], [26, 30]], C[2]); P([[-23, 30], [-30, -17], [-18, -36], [18, -36], [30, -17], [23, 30]], C[1]);
      for (const [x, y, r] of [[-24, -52, 12], [24, -52, 12], [0, -58, 15]]) { D(x, y, r + 2.4, C[2]); D(x, y, r, C[1]); for (const d of [-1, 1]) L(x + d * 2, y + 1, x + d * r * 0.62, y - r * 0.22, X.red); B(x - r * 0.8, y - r * 0.5, x + r * 0.8, y - r * 0.5, 4, X.black); }
      for (const d of [-1, 1]) [[-34, -62], [-14, -74], [8, -66]].forEach(([y0, r], i) => { const spread = 1 - f * 0.45 + re * 0.4, x1 = d * -r * spread, y1 = y0 - 14 * (1 - f) + i * 5; B(d * 26, -26 + i * 7, x1 * 0.92, y1 - 5, 10, C[2]); B(d * 26, -26 + i * 7, x1 * 0.92, y1 - 5, 6, C[1]); W(x1, y1, 1, Math.atan2(-6 - y1, -x1), () => katana(40 - 4 * i, i === 1 ? X.bone : X.steel, C[1])); });
    }));
  },
  front: () => { for (let i = 0; i < 9; i++) { const t = HIT - 0.07 + i * 0.008, f = si(t, t + 0.06), an = -PI * 0.96 + i * PI * 1.92 / 8; if (f > 0) gone(0.3, 0.46, () => { const p0 = at(0, -4, an, 92), p1 = at(0, -4, an, 92 - 86 * f); B(...p0, ...p1, 3.4, C[2]); L(...p0, ...p1, WHITE); }); } contact(HIT, 0, -4, 9); const k = s(0.36, 0.56); if (k > 0 && k < 1) F(1 - k, () => { for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + 0.2; P([at(0, -4, an - 0.06, 20 + 50 * k), at(0, -4, an, 44 + 58 * k), at(0, -4, an + 0.06, 20 + 50 * k)], i % 2 ? C[3] : C[2]); } }); chips(HIT, 14, 0, 6.2, 78, [C[2], C[3], X.steel]); },
}, 6118);
const tornado = {
  back: () => { hush(up(0, 0.1, 0.5, 0.8), 74); const g = so(0, IN), q = s(0.6, 0.86); if (g > 0.02) F(1 - q, () => { for (let i = 8; i >= 0; i--) { const y = 25 - i * 13 * g, r = (13 + i * 7.4) * g, w = 7 * sin(u * 16 - i * 0.7); E(w, y, r + 3, 9 + i * 0.4, C[1]); E(w, y, r, 7.4 + i * 0.4, i % 2 ? C[2] : C[1]); swath((k) => [w + (r - 3) * cos(PI + PI * k), y - 6 * sin(PI * k)], 3.4, 0, 1, C[3], C[3], C[2], 6); } }); },
  front: () => { const g = so(0, IN), q = s(0.6, 0.86); if (g > 0.3) F(1 - q, () => { for (let i = 0; i < 9; i += 4) { const y = 25 - i * 13 * g, r = (13 + i * 7.4) * g, w = 7 * sin(u * 16 - i * 0.7), k0 = (u * 5 + i * 0.3) % 1; swath((k) => [w + r * cos(PI * (k * 0.6 + k0 * 0.4)), y + 8 * sin(PI * (k * 0.6 + k0 * 0.4))], 4, 0, 1, C[3], WHITE, C[1], 7); } for (let i = 0; i < 13; i++) { const k = (h(i) + u * 1.4) % 1, an = u * 22 + i * 2.4, r = 18 + 62 * k, x = cos(an) * r; if (i % 4) petal(x, 22 - 100 * k + sin(an) * 7, an * 1.7, 9, 3.4, i % 2 ? C[2] : C[3], C[0]); else L(x - 9, 24 - 100 * k, x + 9, 18 - 100 * k, WHITE); } }); contact(IN, 0, -4, 8); for (let i = 0; i < 3; i++) { const t = IN + i * 0.1, f = so(t, t + 0.06); if (f > 0 && u < t + 0.16) swath((k) => [(i % 2 ? -1 : 1) * (-34 + 68 * k), 14 - 14 * i - 12 * k], 4, 0, f, WHITE, WHITE, C[2], 7); } },
};
const cannon = {
  back: () => { hush(up(0, 0.1, 0.5, 0.8), 74); const g = so(IN, 0.42); if (g > 0.01) gone(0.52, 0.8, () => { P([[4, -12], [28 + 60 * g, -36 * g - 8], [40 + 58 * g, -6], [28 + 60 * g, 26 * g - 2], [4, 4]], C[1]); P([[6, -9], [26 + 52 * g, -26 * g - 7], [34 + 50 * g, -5], [26 + 52 * g, 17 * g - 2], [6, 1]], C[2]); P([[8, -6], [60 * g + 20, -10 * g - 4], [66 * g + 26, -4], [60 * g + 20, 6 * g - 3], [8, -2]], C[3]); }); if (u < 0.6) gone(0.4, 0.6, () => man(-92, 6, 1.05, "punch", C[1], X.black, false, zoro)); },
  front: () => { const f = si(0.05, IN); [[-66, 15], [-42, 22], [-20, 30]].forEach(([x, r], i) => { const t = 0.05 + i * 0.06, g = so(t, t + 0.05); if (g > 0) gone(0.42 + i * 0.05, 0.64 + i * 0.05, () => { const R = r * (1 + 0.5 * s(IN, 0.7)); for (const [w, c] of [[6, C[1]], [3, i === 2 ? WHITE : C[3]]]) for (let k = 0; k < 14; k++) { const a0 = k * TAU / 14, a1 = (k + 1) * TAU / 14; B(x + cos(a0) * R * 0.3 * g, -4 + sin(a0) * R * g, x + cos(a1) * R * 0.3 * g, -4 + sin(a1) * R * g, w, c); } }); }); if (f > 0) gone(0.36, 0.52, () => { const x = -90 + 80 * f; swath((k) => [-90 + (x + 90) * k, -4], 13, max(0, s(0.3, 0.5)), 1, C[3], WHITE, C[2], 8); P([[x - 9, -13], [x + 7, -4], [x - 9, 5]], WHITE); }); contact(IN, 2, -4, 9); chips(IN, 14, 0, 1.4, 100, [C[2], C[3], X.steel]); },
};
/** The signature techniques, by hero. */
export default {
  sun_breath: { wheel, sky },
  soul_swordsman: { step, mask },
  solo_monarch: { swap, authority },
  three_sword: { tornado, cannon },
};
