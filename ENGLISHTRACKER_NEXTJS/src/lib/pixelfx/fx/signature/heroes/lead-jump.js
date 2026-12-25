// Gojo, Naruto, Goku and Luffy: the first-star ultimate, the finisher, and the two techniques everyone knows them by.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, Z, W, F, move, cracks, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, arm, blaze, chips, eye, gone, knuckles, man, orb, pop, slabs, speed, spikes, spiral, stone } from "./_lead.js";

// ---- infinity_sorcerer: Gojo Satoru
const HUNG = [[-66, -38], [-50, 2], [-78, 14], [-34, -58], [34, -54], [52, -20], [62, 10], [40, 18], [-24, 20]];
export const infinitySorcererStar1 = move("infinity_sorcerer star 1", {
  is: "Dải bịt mắt tuột xuống, đôi mắt xanh mở ra; đá treo lơ lửng giữa không trung, cầu xanh và cầu đỏ trôi vào nhau rồi nhập làm một", d: 1.2,
  tell: () => {
    const f = si(0.3, 0.7), o = so(0.5, 0.8); F(up(0, 0.1, 0.88, 1), () => { for (const d of [-1, 1]) eye(d * 21, -26, 15, o, X.ice, WHITE, C[0]); W(0, -26 + 58 * f, 1, 0.5 * f, () => { P([[-46, -9], [46, -9], [46, 9], [-46, 9]], X.black); L(-44, -6, 44, -6, C[2]); for (const d of [0, 6]) B(44, d - 3, 62, 4 + d + 4 * sin(u * 20), 4, X.black); }, 1 - s(0.7, 0.85)); });
  },
  back: () => {
    hush(up(0, 0.06, 0.62, 0.9), 96); const g = so(HIT, HIT + 0.1), q = si(0.56, 0.68), r = 54 * g * (1 - q);
    gone(0.8, 0.96, () => { for (const d of [-1, 1]) eye(d * 23, -58, 14, so(0, 0.06) * (1 - s(0.86, 0.95)), X.ice, WHITE, C[1]); });
    if (r > 1) { D(0, -6, r + 5, C[1]); D(0, -6, r, X.purple); for (let i = 0; i < 4; i++) swath((k) => at(0, -6, u * 9 + i * PI / 2 + k * 2.2, r * (0.96 - 0.62 * k)), 9, 0, 1, i % 2 ? C[3] : X.blue, i % 2 ? X.pink : X.ice, C[1], 10); D(0, -6, r * 0.34, C[0]); }
    HUNG.forEach(([x, y], i) => { const drop = si(0.68, 0.8), Y = y + (22 - y) * drop; gone(0.86, 0.98, () => { stone(x, Y, 6 + 3 * h(i), i + drop * 3); if (u < 0.68) O(x, Y, 12 + 2 * sin(u * 12 + i), 1, C[2]); }); });
  },
  front: () => {
    const f = si(0, HIT); if (f < 1) { for (const [d, c, hi] of [[-1, X.blue, X.ice], [1, C[3], X.pink]]) { const x = d * (62 * (1 - f) + 9), y = -6 + d * 12 * sin(f * PI); for (let i = 1; i < 4; i++) D(x + d * i * 9, y, 7 - i * 1.6, c, 0.7); orb(x, y, 11, c, C[0], hi); } }
    contact(HIT, 0, -6, 10); const g = so(HIT, 0.4); if (g > 0 && u < 0.62) gone(0.4, 0.62, () => { O(0, -6, 58 * g, 2, WHITE); for (let i = 0; i < 4; i++) { const an = i * PI / 2 + 0.5 + Math.floor(u * 26) * 0.7; Z(...at(0, -6, an, 26), ...at(0, -6, an, 72 * g), 10, i, 1, C[3]); } });
    if (u > 0.68) { chips(0.7, 14, -PI / 2, 2.6, 58, [X.purple, X.steel], 20); roll(0.72, 0, 6, 80, C[1], X.steel); }
  },
}, 6101);
export const infinitySorcererFinish = move("infinity_sorcerer finish", {
  is: "Quả cầu tím quét ngang sân, xóa sạch một dải: mặt đất chỉ còn một rãnh trống mép nham nhở", d: 0.8,
  back: () => {
    hush(up(0, 0.06, 0.4, 0.7)); const x = -104 + 104 * s(0, HIT) + 130 * s(HIT, 0.5), X1 = min(82, x), shut = si(0.62, 0.82);
    if (shut < 1) { const H = 27 * (1 - shut), pts = [], low = []; for (let i = 0; i <= 14; i++) { const X0 = -104 + (X1 + 104) * i / 14, j = 5 * h(i + 3) * (1 - shut); pts.push([X0, -6 - H - j]); low.unshift([X0, -6 + H + j]); } P([...pts.map(([a0, b]) => [a0, b - 3]), ...low.map(([a0, b]) => [a0, b + 3])], X.purple); P([...pts, ...low], X.black); for (let i = 0; i < 12; i++) L(-98 + i * 15, -6 + H * (h(i) - 0.5) * 1.6, -86 + i * 15, -6 + H * (h(i) - 0.5) * 1.6, i % 3 ? C[1] : C[3]); }
    if (x < 112) { D(x, -6, 36, C[1]); D(x, -6, 32, X.purple); for (let i = 0; i < 3; i++) swath((k) => at(x, -6, u * 20 + i * 2.1 + k * 2, 29 * (1 - 0.6 * k)), 7, 0, 1, i % 2 ? C[3] : X.blue, X.pink, C[1], 9); D(x, -6, 9, WHITE); }
  },
  front: () => {
    const x = -104 + 104 * s(0, HIT) + 130 * s(HIT, 0.5); contact(HIT, 0, -6, 8); if (x < 112) O(x, -6, 34, 2, x < 0 ? C[3] : WHITE);
    const X1 = min(80, x); if (X1 > -90) gone(0.82, 0.98, () => { P([[-104, 23], [X1, 22], [X1 + 6, 27], [X1 - 3, 33], [-104, 33]], X.purple); P([[-104, 25], [X1 - 5, 24], [X1, 28], [-104, 33]], X.black); });
    chips(HIT + 0.04, 14, -0.5, 2.2, 96, [X.purple, C[3], X.steel], 8);
  },
}, 6102);

// ---- nine_tails: Uzumaki Naruto
const naruto = spikes(X.gold, 6, 14), ORANGE = X.orange;
const shuriken = (x, y, r, turn) => W(x, y, 1, turn, () => { for (let i = 0; i < 4; i++) { const an = i * PI / 2; P([at(0, 0, an - 0.55, r * 0.3), at(0, 0, an - 0.16, r * 0.8), at(0, 0, an + 0.12, r), at(0, 0, an + 0.3, r * 0.42)], X.blue); P([at(0, 0, an - 0.35, r * 0.3), at(0, 0, an - 0.1, r * 0.74), at(0, 0, an + 0.1, r * 0.92), at(0, 0, an + 0.16, r * 0.4)], WHITE); } });
export const nineTailsStar1 = move("nine_tails star 1", {
  is: "Ba phân thân nhào vào từ ba phía ghìm con mồi, bản thể ấn quả cầu xoáy từ trên xuống; cầu nở thành cột gió xoáy", d: 1.15,
  tell: () => { for (let i = 0; i < 3; i++) { const t = 0.08 + i * 0.2, x = [-52, 46, -4][i], y = [6, 6, -40][i]; if (u > t + 0.06) F(1 - s(0.9, 1), () => man(x, y, 0.95, "stand", ORANGE, X.black, x > 0, naruto)); pop(x, y, t, 15); } },
  back: () => {
    hush(up(0, 0.08, 0.5, 0.86)); const f = si(0, HIT), g = so(HIT, 0.36);
    if (g > 0.01) gone(0.64, 0.9, () => { for (let i = 6; i >= 0; i--) { const y = 24 - i * 17, r = (20 + i * 8) * g, w = 5 * sin(u * 30 + i); E(w, y, r + 4, 13, X.blue); E(w, y, r, 10, i % 2 ? X.ice : WHITE); swath((k) => [w + r * cos(PI * k + u * 22 + i), y + 7 * sin(PI * k)], 5, 0, 1, X.blue, X.ice, X.blue, 7); } });
    for (const [i, x, y] of [[0, -40, 2], [1, 42, 2], [2, -2, 30]]) if (u < 0.52 && i < 2) man(x * (1 + 1.1 * (1 - f)), y - 26 * sin(f * PI), 1, "punch", ORANGE, X.black, x > 0, naruto);
    if (u < 0.6) man(-10 - 30 * (1 - f), -56 - 34 * (1 - f), 1, "dive", ORANGE, X.black, false, naruto);
  },
  front: () => {
    const f = si(0, HIT), g = s(HIT, 0.5); if (g < 1) spiral(2 - 28 * (1 - f), -24 - 44 * (1 - f), 12 - 5 * g, u * 40); contact(HIT, 0, -22, 9);
    for (const x of [-40, 42]) pop(x, 2, 0.5, 15); pop(-10, -56, 0.58, 15);
    for (let i = 0; i < 3; i++) { const q = s(HIT + i * 0.07, 0.5 + i * 0.07); if (q > 0 && q < 1) F(1 - q, () => swath((k) => [cos(PI * k) * (24 + 60 * q), 25 + sin(PI * k) * 9], 6, 0, 1, X.ice, WHITE, X.blue, 9)); }
    if (u > HIT) gone(0.8, 0.96, () => cracks(HIT, 8, 58)); chips(HIT, 14, -PI / 2, 3, 84, [X.ice, X.iron, ORANGE], 18);
  },
}, 6103);
export const nineTailsFinish = move("nine_tails finish", {
  is: "Phi tiêu gió bốn cánh rít tới, nổ thành một mái vòm trắng đan bằng hàng trăm kim gió", d: 0.8,
  back: () => {
    hush(up(0, 0.08, 0.5, 0.86)); const g = so(HIT, 0.4), q = s(0.58, 0.88); if (g <= 0.01) return;
    F(1 - q, () => { for (const [r, c] of [[72, X.blue], [67, X.ice], [54, WHITE]]) { const pts = []; for (let i = 0; i <= 18; i++) pts.push(at(0, 28, -PI + PI * i / 18, r * g * (1 + 0.03 * (i % 2)))); P(pts, c); } for (let i = 0; i < 9; i++) { const an = -PI + PI * (i + 0.5) / 9; swath((k) => at(0, 28, max(-PI + 0.12, min(-0.12, an + 0.6 * k * (an > -1.6 ? 1 : -1) + 0.1 * sin(u * 30 + i))), 66 * g * (0.25 + 0.75 * k)), 4, 0, 1, X.blue, X.ice, X.ice, 6); } });
  },
  front: () => {
    const f = s(0, HIT), x = -110 * (1 - f), g = s(HIT, 0.46); if (g < 1) { if (f < 1) for (let i = 0; i < 5; i++) L(x - 28, -4 + (i - 2) * 8, x - 60 - 8 * i, -4 + (i - 2) * 8, i % 2 ? X.ice : WHITE); F(1 - g, () => { if (f < 1) shuriken(x, -4, 34, u * 60); else for (let i = 0; i < 4; i++) { const an = u * 50 + i * PI / 2; B(...at(0, -4, an, 9), ...at(0, -4, an, 46), 2.4, WHITE); } }); spiral(x, -4, 9 * (1 - g), u * 50); }
    contact(HIT, 0, -4, 9); if (u > HIT && u < 0.72) gone(0.5, 0.72, () => { for (let i = 0; i < 14; i++) { const [x0, y0] = [(h(i * 3 + Math.floor(u * 24)) - 0.5) * 92, -30 + 48 * h(i + 9 + Math.floor(u * 24))]; L(x0 - 6, y0 + 4, x0 + 6, y0 - 4, i % 3 ? X.blue : WHITE); } }); scar(HIT + 0.04, -64, 64, 4); chips(0.5, 12, -PI / 2, 3.4, 84, [WHITE, X.ice], 0);
  },
}, 6104);
const clones = {
  back: () => {
    const g = so(IN, 0.46); if (g > 0.01) gone(0.5, 0.86, () => { for (const [dx, w] of [[-8, 13], [10, 9], [22, 6]]) swath((k) => [dx + 16 * k, 26 - 116 * k], w, 0, g, C[3], WHITE, C[2], 9); });
    for (let i = 0; i < 3; i++) { const t = 0.02 + i * 0.06, x = -36 - 5 * i, y = 6 - 31 * i; if (u > t + 0.02) gone(0.62 + i * 0.05, 0.72 + i * 0.05, () => man(x - 26 * (1 - so(t, t + 0.12)), y, 0.94, i === 1 ? "raise" : "kick", ORANGE, X.black, false, naruto)); }
  },
  front: () => { for (let i = 0; i < 3; i++) { pop(-38 - 5 * i, 6 - 31 * i, i * 0.05 - 0.05, 8); pop(-38 - 5 * i, 6 - 31 * i, 0.62 + i * 0.05, 14); } const f = so(0.1, IN); if (f > 0.05) gone(0.36, 0.6, () => swath((k) => at(-22, 2, 1.5 - 2.3 * k, 26), 9, 0, f, ORANGE, WHITE, C[0], 9)); contact(IN, 0, 6, 9); chips(IN, 12, -PI / 2, 1.3, 96, [ORANGE, X.gold, X.iron], 0); },
};
const claw = {
  back: () => {
    hush(up(0, 0.1, 0.5, 0.8), 74); const f = so(0, IN - 0.03), hx = -108 + 116 * f, k = so(IN - 0.05, IN + 0.06); gone(0.62, 0.88, () => { for (const [g0, c] of [[5, C[1]], [0, ORANGE]]) { B(-112, 26, (hx - 112) / 2, 16, 23 + g0, c); B((hx - 112) / 2, 16, hx, -4, 27 + g0, c); D(hx, -4, 30 + g0 / 2, c); for (let i = 0; i < 4; i++) { const an = -1.25 + i * 0.66, [x0, y0] = at(hx, -4, an, 27), [x1, y1] = at(x0, y0, an + 0.7 * k * (i < 2 ? 1 : -1), 28); B(hx, -4, x0, y0, 14 + g0, c); B(x0, y0, x1, y1, 11 + g0, c); if (!g0) P([at(x1, y1, an, 3), at(x1, y1, an + 1.4, 5), at(x1, y1, an + 0.8 * k * (i < 2 ? 1 : -1), 17), at(x1, y1, an - 1.4, 5)], X.gold); } } for (let i = 0; i < 5; i++) D(-90 + ((i * 24 + u * 170) % 96) * f, 14 - i * 3 + 5 * sin(u * 20 + i), 3.4, X.gold); }); },
  front: () => { const k = so(IN - 0.05, IN + 0.05), squeeze = up(IN, IN + 0.05, 0.5, 0.62); if (k > 0.02) gone(0.6, 0.8, () => { for (let i = 0; i < 3; i++) { const y = -13 + i * 13; swath((q) => [34 - 44 * q * k, y - 9 * sin(q * PI) + 3 * squeeze], 3.4, 0, 1, X.gold, WHITE, ORANGE, 7); } }); contact(IN, 6, -2, 7); chips(IN + 0.04, 12, 0, 6, 72, [ORANGE, X.gold], -4, { x: 14 }); for (let i = 0; i < 4; i++) { const g = s(IN + 0.04 * i, 0.8); if (g > 0 && g < 1) F(1 - g, () => blaze([-30, 32, -44, 44][i], 22 - 50 * g, 14, sin(u * 30 + i) * 0.3, [C[1], ORANGE, X.gold])); } },
};

// ---- sun_saiyan: Son Goku
const goku = spikes(X.gold, 7, 17);
export const sunSaiyanStar1 = move("sun_saiyan star 1", {
  is: "Năm nhịp khí dồn vào giữa hai tay, đá vụn bay ngược lên trời; quả cầu lớn hạ xuống sau lưng con mồi và ép sàn lún thành lòng chảo", d: 1.2,
  tell: () => { F(1 - s(0.9, 1), () => { man(-46, 6, 1, "raise", X.orange, X.black, false, goku); for (let i = 0; i < 5; i++) { const g = s(i * 0.16, 0.24 + i * 0.16); if (g > 0 && g < 1) O(-46, -46, 44 * (1 - g) + 6, 2.4, i % 2 ? C[3] : C[2]); } orb(-46, -46, 4 + 12 * so(0, 0.8), C[2], C[1], WHITE); for (let i = 0; i < 9; i++) { const g = (u * 1.5 + h(i)) % 1; stone(-96 + 150 * h(i + 4), 24 - 80 * g, 3 + 3 * h(i + 7), g * 4 + i); } }); },
  back: () => {
    hush(up(0, 0.06, 0.6, 0.9), 96); const f = si(0, HIT), sink = so(HIT, 0.5), r = 50 * (1 - 0.94 * si(0.56, 0.7)), y = -112 + 88 * f + 18 * sink; if (u < 0.7) { D(0, y, r + 6, C[1]); D(0, y, r, C[2]); D(-3, y - 3, r * 0.82, C[3]); for (let i = 0; i < 4; i++) swath((k) => at(0, y, i * PI / 2 + u * 6 + k * 1.6, r * 0.9), 6, 0, 1, C[2], WHITE, C[2], 7); D(-r * 0.3, y - r * 0.3, r * 0.26, WHITE); }
    slabs(HIT, 4, 46); for (let i = 0; i < 10; i++) { const g = (u * 1.3 + h(i + 2)) % 1; if (u < 0.72) stone((i % 2 ? 1 : -1) * (30 + 54 * h(i + 5)), 24 - 96 * g, 4 + 4 * h(i + 8), g * 5 + i); }
    const c = so(0.68, 0.76); if (c > 0.01) gone(0.8, 0.96, () => { B(0, 26, 0, -96, 34 * c + 6, C[2]); B(0, 26, 0, -96, 24 * c, C[3]); });
  },
  front: () => { contact(HIT, 0, -22, 10); if (u > HIT) gone(0.84, 0.98, () => { const g = so(HIT, 0.4); P([[-70 * g, 24], [-44 * g, 31], [0, 34], [44 * g, 31], [70 * g, 24], [40 * g, 27], [0, 28], [-40 * g, 27]], C[0]); L(-66 * g, 25, -40 * g, 30, C[3]); L(66 * g, 25, 40 * g, 30, C[3]); }); if (u > HIT && u < 0.62) for (let i = 0; i < 4; i++) { const d = i % 2 ? 1 : -1, k = Math.floor(u * 22) + i * 5; Z(d * 18, -40 + 50 * h(k), d * (44 + 20 * h(k + 1)), -50 + 66 * h(k + 2), 8, k, 1, C[2]); } roll(HIT, 0, 7, 86, C[1], C[3]); chips(0.68, 12, -PI / 2, 2, 96, [C[2], C[3], X.steel], 16); },
}, 6105);
export const sunSaiyanFinish = move("sun_saiyan finish", {
  is: "Luồng sáng to bằng cả thân người đâm thẳng qua con mồi, loe rộng phía sau và cày sàn thành một rãnh dài", d: 0.8,
  back: () => { hush(up(0, 0.06, 0.5, 0.8)); const f = s(0.03, HIT), g = so(HIT, 0.32), th = 1 - si(0.52, 0.72), X1 = -104 + 104 * f; if (f > 0 && th > 0.02) { for (const [w, c] of [[46, C[1]], [37, C[2]], [22, C[3]]]) { P([[-106, -4 - w * 0.36 * th], [X1, -4 - w * 0.5 * th], [X1 + 84 * g, -4 - w * (0.5 + 0.6 * g) * th], [X1 + 96 * g, -4], [X1 + 84 * g, -4 + w * (0.5 + 0.2 * g) * th], [X1, -4 + w * 0.5 * th], [-106, -4 + w * 0.36 * th]], c); } for (let i = 0; i < 4; i++) { const x = -100 + ((u * 900 + i * 48) % 190); if (x < X1 + 60 * g) O(x, -4, 0.1, 1, WHITE); } } },
  front: () => { const f = s(0.03, HIT), th = 1 - si(0.5, 0.7), X1 = -106 + 80 * f; if (f > 0 && th > 0.02) { B(-106, -4, X1, -4, 24 * th, C[3]); B(-106, -4, X1, -4, 12 * th, WHITE); orb(X1, -4, 15 * th + 1, C[3], C[2], WHITE); } contact(HIT, 0, -4, 8); if (u > HIT && u < 0.64) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) swath((k) => [12 + 56 * k, -4 + d * (12 + i * 9 + (18 + 8 * i) * k * k)], 5 - i, max(0, s(HIT + i * 0.04, 0.64) - 0.2), min(1, so(HIT, 0.3) + 0.1), i % 2 ? C[2] : C[3], WHITE, C[1], 8); scar(HIT, -20, 78, 5); chips(HIT + 0.03, 12, -0.35, 1.3, 104, [C[2], C[3], X.steel], 14, { x: 14 }); roll(HIT, 1, 6, 84, C[1], C[3]); },
}, 6106);
const vanish = {
  back: () => { [[-74, 6, 0], [-38, -40, 0.06], [48, -38, 0.12]].forEach(([x, y, t], i) => { const g = up(t, t + 0.03, t + 0.1, t + 0.42); if (g > 0.02) F(g, () => { man(x, y, 1, "stand", i % 2 ? C[1] : C[2], C[0], i > 1, spikes(C[3], 7, 17)); for (let k = 0; k < 5; k++) L(x - 18, y - 30 + k * 11, x + 18, y - 30 + k * 11, C[0]); }); }); if (u > 0.17) gone(0.6, 0.84, () => man(40 - 6 * so(0.18, IN), 6, 1.08, "punch", X.orange, X.black, true, goku)); },
  front: () => { const pts = [[-74, -4], [-38, -46], [48, -44], [40, 0]]; for (let i = 0; i < 3; i++) { const t = 0.02 + i * 0.06, g = s(t, t + 0.06); if (g > 0) gone(t + 0.12, t + 0.34, () => { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; L(x0, y0, x0 + (x1 - x0) * g, y0 + (y1 - y0) * g, WHITE); L(x0, y0 + 3, x0 + (x1 - x0) * g, y0 + 3 + (y1 - y0) * g, C[2]); }); } contact(IN, 8, -6, 10); const g = so(IN, 0.5); if (g > 0) gone(0.4, 0.66, () => { for (let i = 0; i < 3; i++) E(6 - (18 + 22 * i) * g, -6, 4 + 3 * g, (12 + 8 * i) * g, i % 2 ? C[2] : WHITE, 0.8); }); chips(IN, 14, PI, 1.5, 88); },
};
const coilAt = (k) => (k < 0.34 ? [-108 + 108 * k / 0.34 - 40 * Math.max(0, k / 0.34 - 0.62), 20 - 34 * sin(k / 0.34 * PI) * 0.6] : [-46 * cos((k - 0.34) / 0.66 * TAU * 1.3), 18 - 78 * (k - 0.34) / 0.66 + 11 * sin((k - 0.34) / 0.66 * TAU * 1.3)]);
const wyrm = (front) => { const f = so(0, 0.5), t = s(0.62, 0.92); for (let i = 0; i < 40; i++) { const k = i / 40; if (k > f || k < t) continue; const near = k < 0.34 ? 0 : sin((k - 0.34) / 0.66 * TAU * 1.3) > 0 ? 1 : 0; if (!!near !== front) continue; const [x0, y0] = coilAt(k), [x1, y1] = coilAt(min(1, k + 0.03)), w = near ? 7 : 12; B(x0, y0, x1, y1, w + 4, C[0]); B(x0, y0, x1, y1, w, X.gold); B(x0, y0 + w * 0.25, x1, y1 + w * 0.25, w * 0.35, X.bone); if (i % 2) D(x0, y0 - w * 0.5, 2.4, X.orange); } if (!front && t < 0.98) { const [x, y] = coilAt(f), d = coilAt(min(1, f + 0.02))[0] >= x ? 1 : -1; W(x, y, 1.15, 0, () => { P([[-10, 6], [-12, -8], [-4, -13], [6, -11], [22, -8], [23, -2], [8, 0], [20, 5], [17, 10], [2, 9]], C[0]); P([[-8, 4], [-10, -7], [-3, -11], [5, -9], [20, -6], [20, -3], [6, -1], [17, 6], [15, 8], [2, 7]], X.gold); P([[-6, -10], [-20, -22], [-12, -9]], X.orange); P([[0, -11], [-8, -26], [5, -10]], X.orange); D(4, -6, 2, X.red); L(18, -4, 30, -14, X.bone); L(17, 6, 28, 12, X.bone); }, 1, d < 0); } };
const dragon = { back: () => { hush(up(0, 0.1, 0.5, 0.8), 74); wyrm(false); }, front: () => { wyrm(true); const f = si(0.05, IN); gone(0.4, 0.58, () => { knuckles(-86 + 62 * f, 0, 11, X.skin, X.black, X.bone); speed(-104 + 62 * f, 0, 4, C[3], 26, 6); }); contact(IN, -6, 0, 10); chips(IN, 12, 0, 2, 76, [X.gold, X.orange, C[2]]); } };

// ---- rubber_captain: Monkey D. Luffy
const HAKI = [X.black, X.wine, X.red];
export const rubberCaptainStar1 = move("rubber_captain star 1", {
  is: "Cánh tay kéo căng ra khỏi mép màn hình, rung lên, rồi bật về như ná với nắm đấm to hơn người, trắng xóa hơi nước", d: 1.2,
  tell: () => { const f = so(0, 0.5), j = 3 * sin(u * 90) * s(0.4, 1); F(1 - s(0.94, 1), () => { man(-34, 6, 1.05, "punch", X.red, X.black, false, (hd) => { E(hd[0], hd[1] - 7, 14, 3, X.straw); D(hd[0], hd[1] - 9, 6, X.straw); L(hd[0] - 6, hd[1] - 8, hd[0] + 6, hd[1] - 8, X.red); }); arm(-36, -10, -36 - 92 * f, -22 + j, 7 - 3 * f, 15, X.skin, X.black); if (f > 0.9) for (let i = 0; i < 4; i++) L(-60 - i * 13, -28 - 6 * (i % 2), -54 - i * 13, -34 - 6 * (i % 2), WHITE); }); },
  back: () => { hush(up(0, 0.06, 0.5, 0.86), 96); const g = so(HIT, 0.4); if (g > 0.01) gone(0.64, 0.92, () => { for (const [k, c] of [[1, X.steel], [0.88, WHITE]]) for (let i = 0; i < 9; i++) { const an = -PI * 0.62 + i * PI * 1.24 / 8, [x, y] = at(6, -6, an, 62 * g); D(x, y, 17 * k * (0.7 + 0.5 * h(i)), c); } swath((k) => at(8, -6, -1.7 + 3.4 * k, 46 * g), 15, 0, 1, X.red, X.pink, X.wine, 14); }); },
  front: () => {
    const f = si(0, HIT), rec = si(0.5, 0.74), sh = 3 * sin(u * 80) * up(HIT, HIT + 0.02, HIT + 0.06, 0.45), x = -150 + 108 * f - 96 * rec + sh; if (rec < 1) { arm(-190, -12, x, -8, 24, 31, X.skin, X.black, X.bone); for (let i = 0; i < 4; i++) P([[x - 20 - i * 15, -30 - 3 * (i % 2)], [x - 40 - i * 15, -42], [x - 32 - i * 15, -26]], WHITE); if (f < 1) speed(x - 40, -8, 7, WHITE, 40, 10); }
    contact(HIT, -2, -6, 9); if (u > HIT) for (let i = 0; i < 3; i++) { const g = s(HIT + 0.05 * i, 0.44 + 0.06 * i); if (g > 0 && g < 1) F(1 - g, () => swath((k) => at(-30, -6, -0.9 + 1.8 * k, 64 + 54 * so(HIT + 0.05 * i, 0.5)), 6 * (1 - g) + 1, 0, 1, WHITE, WHITE, X.red, 9)); } chips(HIT, 16, 0, 1.9, 108, [WHITE, X.red, X.straw], 0, { x: 14 }); roll(HIT, 1, 7, 88, X.steel, WHITE);
  },
}, 6107);
export const rubberCaptainFinish = move("rubber_captain finish", {
  is: "Không ai chạm vào ai: một luồng uy áp đen viền đỏ ập qua, sàn nứt toác, không khí rách thành tia đen", d: 0.8,
  back: () => {
    hush(up(0, 0.08, 0.66, 0.92), 100); for (let i = 0; i < 4; i++) { const t = HIT - 0.1 + i * 0.09, g = so(t, t + 0.4); if (g <= 0.02 || g >= 0.99) continue; F(1 - s(t + 0.22, t + 0.42), () => { const ring = (r, c) => { const out = [], inn = []; for (let k = 0; k <= 22; k++) { const an = k / 22 * TAU, j = 1 + 0.1 * (h(k % 22 + i * 7) - 0.5) * 2; out.push(at(0, -4, an, r * j)); inn.unshift(at(0, -4, an, r * j - 5 - 9 * (1 - g))); } P([...out, ...inn], c); }; ring(18 + 76 * g + 3, X.red); ring(18 + 76 * g, X.black); }); }
    if (u > HIT) gone(0.6, 0.86, () => { for (const d of [-1, 1]) eye(d * 19, -52, 13, so(HIT - 0.04, HIT + 0.06), X.red, X.black, X.red); });
  },
  front: () => { contact(HIT, 0, -4, 8); if (u > HIT - 0.06) gone(0.56, 0.78, () => { const k = Math.floor(u * 20); for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3 + h(k + i) * 0.5, p0 = at(0, -4, an, 20), p1 = at(p0[0], p0[1], an + 0.5, 20), p2 = at(p1[0], p1[1], an - 0.4, 26); for (const [w, c] of [[5, X.red], [2.6, X.black]]) { B(...p0, ...p1, w, c); B(...p1, ...p2, w * 0.7, c); } } }); if (u > HIT) gone(0.84, 0.98, () => { const g = so(HIT, HIT + 0.14); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const x1 = d * (30 + i * 5) * g, x2 = d * (58 + i * 12) * g, y1 = 24 + i * 3; B(d * 6, 26, x1, y1 + 2, 4 - i, X.black); B(x1, y1 + 2, x2, y1 - 1 + i * 2, 3 - i * 0.7, X.black); L(d * 6, 25, x1, y1 + 1, X.red); } }); thrown(HIT, 12, -PI / 2, 2.6, 50, (x, y, i, g) => stone(x, y, 4 + 3 * h(i), g * 5 + i), { y: 20, fall: 20 }); },
}, 6108);
const wallAt = [[-58, -34], [-34, -44], [-62, -8], [-36, -20], [-56, 16], [-33, 6], [36, -40], [54, -16], [38, 8]];
const wall = {
  back: () => { const g = so(IN - 0.1, IN); if (g > 0.01) gone(0.62, 0.84, () => { for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const t = 0.06 + h(r * 6 + c) * 0.18, k = so(t, t + 0.08), j = 4 * sin(u * 60 + r * 2 + c * 3); if (k > 0.05) knuckles(-52 + c * 23 + (r % 2) * 9 + j, -56 + r * 23, 11 * k, X.skin, X.black, X.bone); } }); },
  front: () => { for (let i = 0; i < 6; i++) { const t = i * 0.035, f = si(t, t + 0.15), [x, y] = wallAt[i], j = f >= 1 ? 10 * Math.max(0, sin(u * 70 + i * 2.2)) : 0; if (f > 0) gone(0.56, 0.72, () => { const X1 = -120 + (x + 120) * f + j; B(-122, y * 0.4, X1, y, 6, X.black); B(-122, y * 0.4, X1, y, 3.6, X.skin); knuckles(X1, y, 11, X.skin, X.black, X.bone); }); } contact(IN, 0, -8, 9); for (let i = 0; i < 5; i++) { const t = IN + i * 0.07, g = s(t, t + 0.14); if (g > 0 && g < 1) F(1 - g, () => O([-8, 9, -4, 11, 0][i], [-14, 4, 14, -10, 0][i], 4 + 13 * g, 2.4, i % 2 ? C[2] : WHITE)); } chips(IN, 12, 0, 2, 84, [WHITE, C[2]]); },
};
const elephant = {
  back: () => { hush(up(0, 0.1, 0.5, 0.8), 74); slabs(IN, 4, 42); const f = si(0, IN); if (f < 1) E(0, 26, 44 * f, 6 * f, X.black); },
  front: () => { const f = si(0, IN), up0 = si(0.52, 0.76), y = -150 + 96 * f - 110 * up0 + 3 * sin(u * 80) * up(IN, IN + 0.02, 0.3, 0.42); if (up0 < 1) { B(-34, -180, 0, y - 20, 25, X.black); B(-34, -180, 0, y - 20, 21, X.skin); knuckles(0, y, 37, X.skin, X.black, X.bone, PI / 2); if (f < 1) for (let i = 0; i < 5; i++) L(-32 + i * 16, y - 50, -32 + i * 16, y - 84 - 8 * (i % 2), WHITE); } contact(IN, 0, -16, 9); if (u > IN) gone(0.78, 0.94, () => cracks(IN, 9, 66)); for (let i = 0; i < 2; i++) { const g = s(IN + i * 0.07, 0.52 + i * 0.08); if (g > 0 && g < 1) F(1 - g, () => swath((k) => [cos(PI * k) * (26 + 66 * g), 25 + 8 * sin(PI * k)], 6, 0, 1, i ? C[2] : WHITE, WHITE, C[0], 9)); } chips(IN, 14, -PI / 2, 2.8, 78, [X.iron, X.steel, C[2]], 20); },
};

const lapse = {
  back: () => { hush(up(0, 0.1, 0.6, 0.86), 80); const g = so(0, 0.2) * (1 - si(0.56, 0.72)); if (g > 0.02) { for (let i = 0; i < 5; i++) swath((k) => { const [x, y] = at(0, 0, u * 11 + i * TAU / 5 + k * 2.6, (78 - 58 * k) * g); return [x, -4 + y * 0.72]; }, 11, 0, 1, i % 2 ? C[2] : X.blue, X.ice, C[1], 13); D(0, -4, 25 * g, X.blue); D(0, -4, 20 * g, X.black); } },
  front: () => { for (let i = 0; i < 12; i++) { const t = h(i) * 0.16, k = si(t, IN + 0.02 + h(i + 5) * 0.2), an = h(i + 9) * TAU + u * 7; if (k >= 1) continue; const r = 92 * (1 - k) + 22; stone(cos(an) * r, min(23, -4 + sin(an) * r * 0.72), 4 + 5 * h(i + 3), an * 2); } contact(IN, 0, -4, 9); if (u > IN && u < 0.62) O(0, -4, 34 * (1 - s(IN, 0.62)) + 12, 2, X.ice); const b = s(0.6, 0.66); if (b > 0) { chips(0.6, 14, 0, 6.2, 66, [X.steel, X.iron, X.blue]); } },
};
const spine = [[-104, 2], [-78, -12], [-66, 3], [-44, -10], [-34, 6], [-14, -6]];
const flash = {
  back: () => { hush(up(0, 0.08, 0.5, 0.8)); if (u < IN) return; const hold = u < 0.5 ? 1 : 1 - si(0.5, 0.74), pts = (r, j) => Array.from({ length: 22 }, (_, i) => at(0, -4, i * TAU / 22, (i % 2 ? 0.44 : 0.72 + 0.34 * h(i)) * r + j)); if (hold > 0.02) { P(pts(82 * hold, 5), X.red); P(pts(82 * hold, 0), X.black); } for (const [an, l] of [[-0.5, 90], [0.35, 84], [-2.3, 74], [2.6, 70]]) { if (hold < 0.5) continue; const m = at(0, -4, an + 0.16, l * 0.55), e = at(0, -4, an - 0.06, l); B(0, -4, ...m, 8, X.red); B(...m, ...e, 5.4, X.red); B(0, -4, ...m, 4.6, X.black); B(...m, ...e, 2.4, X.black); } },
  front: () => { const f = si(0, IN); gone(0.46, 0.62, () => { const x = -92 + 66 * f; knuckles(x, -4, 12, X.skin, X.black, X.bone); if (f < 1) for (let i = 0; i < 4; i++) blaze(x - 12 - i * 11, 4, 14 - i * 2, -0.9, [X.blue, C[2], X.ice]); }); if (u > IN && u < 0.52) for (const [w, c] of [[6, X.red], [3, X.black]]) spine.slice(1).forEach(([x, y], i) => B(...spine[i], x, y, w, c)); contact(IN, 0, -4, 9); chips(0.44, 16, 0, 6.2, 84, [X.black, X.red]); },
};
/** The signature techniques, by hero. */
export default {
  infinity_sorcerer: { lapse, flash },
  nine_tails: { clones, claw },
  sun_saiyan: { vanish, dragon },
  rubber_captain: { wall, elephant },
};
