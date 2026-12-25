// Sanemi, Uzui, Muichiro and Kokushibo: wind, sound, mist and moon pictures of their own.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, W, F, puff, cracks, star, glint, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, chips, gone, chain, eye, slabs } from "./_lead.js";
import { d, fin, ult, circle, column, knife, shock, burst } from "./std-d3-kit.js";

// ---- emerald_saber: green wind that cuts
const gust = (f, w, to, len = 0.6) => swath(f, w, max(0, to - len), to, X.leaf, WHITE, X.green, 20);
const blade = (x, y, r, an, w, k = 1) => { if (r < 4) return; const f = (q) => at(x, y, an - 1.15 * k + 2.3 * k * q, r); swath(f, w, 0, 1, X.leaf, WHITE, X.green, 14); };
const twister = (x, g, ht, w, spin = 1) => { if (g <= 0.02) return; for (let i = 0; i < 7; i++) { const y = 24 - ht * i / 7 * g, rx = w * (0.3 + 0.7 * i / 6), ph = u * 22 * spin + i * 1.1; swath((k) => [x + cos(ph + k * 4.2) * rx, y + sin(ph + k * 4.2) * rx * 0.22], 5, 0, 1, i % 2 ? X.leaf : X.green, WHITE, X.black, 10); } };
const leaves = (t0, n, v, y = -6) => thrown(t0, n, -PI / 2, 6.3, v, (x, y1, i, g) => W(x, y1, 1, g * 14 + i, () => P([[-6, 0], [0, -3.4], [6, 0], [0, 3.4]], i % 2 ? X.leaf : C[3])), { y });
const dust = d(
  () => { const f = si(0, IN); gone(0.62, 0.84, () => { const x = -84 + 84 * f; if (u < IN) twister(x, 1, 46, 18); else for (let i = 0; i < 3; i++) blade(0, -6, 30 + i * 8, u * 16 + i * TAU / 3, 6, 0.7); }); contact(IN, 0, -6, 10); leaves(IN, 14, 76); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 84); if (u > IN - 0.05) gone(0.66, 0.88, () => twister(0, so(IN - 0.05, IN + 0.14), 92, 52)); roll(IN, 0, 8, 80, C[0], C[2]); },
);
const rising = d(
  () => { contact(IN, 0, -6, 10); gone(0.6, 0.82, () => { for (let i = 0; i < 3; i++) gust((k) => [-40 + i * 34 + 10 * sin(k * 5), 26 - 84 * k], 7, so(0.06 + i * 0.05, IN + i * 0.05 + 0.08)); }); chips(IN, 12, -PI / 2, 2.6, 92, [X.leaf, X.bone, C[1]], 12); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 86); gone(0.68, 0.9, () => { const g = so(0.04, IN + 0.1); twister(-48, g, 66, 20); twister(48, g, 78, 22, -1); slabs(IN - 0.04, 2, 26); }); },
);
const gusts = d(
  () => { for (let i = 0; i < 6; i++) { const t = 0.02 + i * 0.026, y = -40 + 12 * i + (i % 2) * 6; if (u > t) gone(t + 0.16, t + 0.34, () => gust((k) => [-100 + 148 * k, y + (-6 - y) * sin(k * PI) * 0.6], 6, so(t, t + 0.14), 0.45)); } contact(IN, 0, -8, 11); leaves(IN, 12, 70); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); if (u > IN - 0.04) gone(0.6, 0.82, () => { const r = 52 * so(IN - 0.04, IN + 0.1); blade(10, -8, r, 0, 11); blade(-10, -8, r, PI, 11); }); shock(IN, 0, -8, 66, X.leaf); },
);
const sanemiFin = fin("emerald_saber", 6241, "Thức thứ chín: thân gió hóa cuồng phong cao chạm trời, vuốt gió xé chéo liên hồi quanh mục tiêu",
  () => { hush(up(0, 0.08, 0.68, 0.92), 104); gone(0.72, 0.92, () => { const g = so(0.02, 0.26); twister(0, g, 108, 66); twister(-70, g, 50, 18, -1); twister(70, g, 58, 18); }); },
  () => { for (let i = 0; i < 4; i++) { const t = 0.12 + i * 0.09, s0 = i % 2 ? -1 : 1; if (u > t) gone(t + 0.14, t + 0.3, () => gust((k) => [s0 * (-72 + 144 * k), -44 + 70 * k - 18 * sin(k * PI) + i * 3], 9, so(t, t + 0.08), 0.8)); contact(t + 0.05, 0, -8, 9); } contact(0.5, 0, -8, 13); burst(0.5, 0, -8, 80, 14, X.leaf, 4); leaves(0.5, 22, 106); roll(0.5, 0, 10, 96, C[0], C[2]); scar(0.2, -54, 54, 4); },
);
const sanemiStar = ult("emerald_saber", 6242, "Kiếm cuộn gió xanh quanh người, rồi ba vuốt gió khổng lồ bổ xuống giữa cơn lốc chạm trời",
  () => { hush(up(0, 0.2, 0.85, 1), 96, -14); F(1 - s(0.9, 1), () => { const g = so(0, 0.6); twister(-44, g, 70, 34); W(-44, -18, 1.6, -0.8 + so(0.6, 0.9) * 0.4, () => { B(-12, 0, -2, 0, 6, X.black); B(0, -7, 0, 7, 3.4, X.gold); P([[0, -3], [36, -5], [44, 0], [36, 3], [0, 3]], X.black); P([[1, -1.6], [35, -3], [40, -0.4], [1, 1.4]], X.steel); }); for (let i = 0; i < 12; i++) { const an = i * TAU / 12 - u * 9, r = 66 - 40 * g; L(...at(-44, -14, an, r), ...at(-44, -14, an + 0.4, r * 0.8), i % 2 ? X.leaf : WHITE); } }); },
  () => { hush(up(0, 0.08, 0.72, 0.94), 110); gone(0.74, 0.94, () => { const g = so(0.02, 0.3); twister(0, g, 114, 76); twister(-86, g, 62, 20, -1); twister(86, g, 70, 20); }); },
  () => { contact(HIT, 0, -8, 13); gone(0.56, 0.76, () => { for (let i = 0; i < 3; i++) gust((k) => [-70 + 120 * k + i * 16, -64 + 92 * k - 20 * sin(k * PI) - i * 4], 12, so(0.04 + i * 0.03, HIT + i * 0.04), 0.9); }); contact(0.5, 0, -8, 13); if (u > 0.46) gone(0.68, 0.86, () => { for (let i = 0; i < 3; i++) gust((k) => [70 - 120 * k - i * 16, -64 + 92 * k - 20 * sin(k * PI)], 11, so(0.46 + i * 0.02, 0.56 + i * 0.02), 0.9); }); burst(0.54, 0, -8, 96, 16, X.leaf, 4); shock(0.54, 0, -8, 96, WHITE, 8); leaves(0.54, 24, 116); roll(0.5, 0, 12, 108, C[0], C[2]); cracks(HIT, 8, 62); },
);

// ---- crimson_moon: the twin cleavers on their chain, and sound made visible
const cleaver = (x, y, an, k = 1) => W(x, y, k, an, () => { B(-6, 0, 8, 0, 6, X.brown); R(6, -7, 5, 14, X.gold); P([[10, -9], [44, -13], [52, -2], [46, 9], [10, 8]], X.black); P([[12, -7], [43, -10.6], [49, -2], [44, 7], [12, 6]], X.steel); L(14, -5, 42, -8, WHITE); D(34, 0, 3, X.black); D(24, 0, 2.4, X.black); });
const twin = (x, y, r, spin, k = 1) => { const [x0, y0] = at(x, y, spin, r), [x1, y1] = at(x, y, spin + PI, r); chain(x0, y0, x1, y1, 3); cleaver(x0, y0, spin + PI / 2, k); cleaver(x1, y1, spin - PI / 2, k); };
const note = (x, y, k, c) => W(x, y, k, 0, () => { E(-3, 5, 5.4, 4, X.black); E(-3, 5, 4, 2.8, c); B(1, 4, 1, -12, 2.6, c); B(1, -12, 8, -7, 3, c); });
const wave = (t0, x, y, n = 3, r = 56) => { for (let i = 0; i < n; i++) { const g = so(t0 + i * 0.06, t0 + 0.28 + i * 0.06); if (g > 0 && g < 1) O(x, y, 8 + r * g, 5 * (1 - g) + 1, i % 2 ? X.pink : X.gold); } };
const roar = d(
  () => { const f = si(0, IN); gone(0.56, 0.76, () => { for (const sx of [-1, 1]) cleaver(sx * (54 - 30 * f), -58 + 46 * f, sx > 0 ? PI - 0.7 + f * 0.9 : 0.7 - f * 0.9, 0.95); }); contact(IN, 0, -6, 12); wave(IN, 0, -6); chips(IN, 14, -PI / 2, 5, 84, [X.gold, X.orange, WHITE]); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 86); if (u > IN) gone(0.62, 0.84, () => { const g = so(IN, IN + 0.12); for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.3; P([at(0, -8, an - 0.2, 20 * g), at(0, -8, an, (i % 2 ? 62 : 48) * g), at(0, -8, an + 0.2, 20 * g)], i % 2 ? X.pink : X.gold); } }); scar(IN, -44, 44, 4); },
);
const string = d(
  () => { const f = si(0, IN), back = si(0.4, 0.66); gone(0.56, 0.74, () => twin(-84 + 84 * f - 60 * back, -6, 32, u * 26, 0.7)); contact(IN, 0, -6, 11); wave(IN, 0, -6, 2, 46); chips(IN, 12, 0, 6.3, 72, [X.gold, X.steel, WHITE]); },
  () => { hush(up(0, 0.06, 0.55, 0.84), 82); gone(0.6, 0.8, () => { for (let i = 0; i < 5; i++) { const f = so(0, IN), y = -30 + i * 11; swath((k) => [-104 + 190 * k, y + 7 * sin(k * 12 - u * 24)], 2.6, 0, f, i % 2 ? X.gold : X.pink, WHITE, C[1], 24); } }); },
);
const score = d(
  () => { for (let i = 0; i < 6; i++) { const t = i * 0.022, f = so(t, t + 0.16), an = i * TAU / 6 - 1; if (f > 0) gone(0.62, 0.84, () => note(cos(an) * (80 - 48 * f), -8 + sin(an) * (56 - 30 * f), 1.3, [X.gold, X.pink, X.ice][i % 3])); } contact(IN, 0, -8, 12); wave(IN, 0, -8, 3, 50); thrown(IN + 0.04, 10, -PI / 2, 5, 76, (x, y, i) => note(x, y, 0.8, i % 2 ? X.gold : X.pink), { y: -8 }); },
  () => { hush(up(0, 0.06, 0.62, 0.9), 88); gone(0.68, 0.88, () => { const g = so(0, IN); for (let i = 0; i < 5; i++) R(-70, -42 + i * 13, 140 * g, 2, X.bone); for (let i = 0; i < 9; i++) { const ht = (10 + 40 * h(i + ((u * 11) | 0))) * g; R(-68 + i * 16, 26 - ht, 9, ht, i % 2 ? X.pink : X.gold); } }); },
);
const uzuiFin = fin("crimson_moon", 6243, "Đôi đại đao xoay trên sợi xích thành vòng tròn hoa lệ, mỗi nhịp phách một vụ nổ",
  () => { hush(up(0, 0.08, 0.68, 0.92), 104); gone(0.7, 0.9, () => { for (let i = 0; i < 14; i++) { const an = i * TAU / 14 + u * 2; P([at(0, -10, an - 0.11, 10), at(0, -10, an, 100 * so(0, 0.3)), at(0, -10, an + 0.11, 10)], i % 2 ? X.pink : X.gold); } D(0, -10, 40 * so(0, 0.2), C[0]); }); },
  () => { gone(0.62, 0.82, () => { const f = so(0, HIT); twin(0, -8, 74 - 38 * f, u * 24, 1.15); O(0, -8, 74 - 38 * f, 3, X.gold); }); [[0, -8, 0.17], [-34, -28, 0.3], [34, 8, 0.42]].forEach(([x, y, t], i) => { contact(t, x, y, 10); burst(t, x, y, 40, 9, i % 2 ? X.pink : X.gold); wave(t, x, y, 2, 30); }); contact(0.54, 0, -8, 14); burst(0.54, 0, -8, 86, 16, X.gold, 4); thrown(0.54, 16, 0, 6.3, 100, (x, y, i) => note(x, y, 1, i % 2 ? X.gold : X.ice), { y: -10 }); roll(0.54, 0, 10, 96, C[0], C[2]); },
);

// ---- mist_breath: banks of mist and the cut that comes out of them
const mist = (x, y, r, i = 0) => { if (r < 2) return; for (const [c, k, dy] of [[X.steel, 1, 2], [X.bone, 0.82, 0], [WHITE, 0.4, -3]]) for (let j = 0; j < 4; j++) D(x + (j - 1.5) * r * 0.8 + 2 * sin(u * 9 + i + j), y + dy + (j % 2) * r * 0.3, r * k * (j % 3 ? 1 : 0.72), c); };
const slash = (x0, y0, x1, y1, t, w = 5) => { if (u > t) gone(t + 0.16, t + 0.32, () => swath((k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k], w, 0, so(t, t + 0.07), X.ice, WHITE, X.blue, 12)); };
const haze = d(
  () => { const f = si(0, IN); gone(0.55, 0.78, () => { if (u < 0.4) for (let i = 0; i < 3; i++) mist(-86 + 70 * f - i * 14, 16, 9 - i, i); }); slash(-88, 20, 44, -18, IN - 0.08, 7); contact(IN, 0, -4, 10); chips(IN, 12, -0.4, 2.4, 80, [X.ice, WHITE, X.steel]); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 80); gone(0.62, 0.88, () => { const g = so(0, IN + 0.1); for (let i = 0; i < 5; i++) mist(-78 + i * 39, 20, 15 * g, i); for (let i = 0; i < 3; i++) swath((k) => [-110 + 210 * k, -34 + i * 15 + 4 * sin(k * 9 + u * 14 + i)], 4, 0, g, X.ice, WHITE, X.steel, 18); }); },
);
const eight = d(
  () => { for (let i = 0; i < 8; i++) { const t = 0.02 + i * 0.022, an = i * TAU / 8 + 0.3; slash(cos(an) * 66, -8 + sin(an) * 48, cos(an) * 6, -8 + sin(an) * 6, t, 3.6); } contact(IN, 0, -8, 11); shock(IN + 0.04, 0, -8, 56, X.ice); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 84); gone(0.6, 0.84, () => { for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + u * 1.5; mist(cos(an) * 46 * so(0, IN), -8 + sin(an) * 34 * so(0, IN), 8, i); } }); },
);
const splash = d(
  () => { contact(IN, 0, 0, 11); thrown(IN, 16, -PI / 2, 4.4, 92, (x, y, i) => { D(x, y, 4.4, X.blue); D(x, y, 3, i % 2 ? X.ice : WHITE); }, { y: 2, fall: 90 }); slash(-10, 30, 20, -58, IN - 0.05, 8); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 80); if (u > IN - 0.04) gone(0.62, 0.86, () => { const g = so(IN - 0.04, IN + 0.14); for (const x of [-44, -18, 24, 48]) column(x, 11, 58 * g * (1 - si(0.5, 0.8) * 0.6), [X.steel, X.ice, WHITE]); for (let i = 0; i < 4; i++) mist(-60 + i * 40, 22, 12 * g, i); }); },
);
const muiFin = fin("mist_breath", 6244, "Màn sương khép kín, bóng kiếm lóe từ mọi phía rồi một đường ngang xé toạc biển mây",
  () => { hush(up(0, 0.08, 0.68, 0.92), 104); gone(0.74, 0.94, () => { const g = so(0, 0.2), open = so(0.52, 0.72); for (let i = 0; i < 7; i++) { const x = -84 + i * 28; mist(x, -40 - 46 * open, 17 * g, i); mist(x, 16 + 16 * open, 17 * g, i + 3); } }); },
  () => { [[-64, -36, 40, 8], [62, -44, -38, 12], [-58, 14, 44, -30], [0, -66, 4, 24], [66, 0, -48, -22]].forEach(([a, b, c, e], i) => { slash(a, b, c, e, 0.09 + i * 0.05); contact(0.14 + i * 0.05, 0, -8, 7); }); contact(0.5, 0, -8, 13); slash(-112, -8, 112, -8, 0.46, 12); burst(0.52, 0, -8, 76, 14, X.ice); chips(0.52, 20, 0, 6.3, 100, [X.ice, WHITE, X.steel]); },
);
const muiStar = ult("mist_breath", 6245, "Sương dâng che khuất người kiếm sĩ, chỉ còn bóng mờ lướt trong mây rồi trăm đường kiếm cùng hiện",
  () => { hush(up(0, 0.2, 0.85, 1), 96, -10); F(1 - s(0.9, 1), () => { const g = so(0, 0.5); for (let i = 0; i < 9; i++) mist(-96 + i * 24, 18 - 22 * g * (i % 3 === 0 ? 1.6 : 0.6), 14 * g, i); for (let i = 0; i < 3; i++) { const t = 0.35 + i * 0.15; if (u > t && u < t + 0.2) W(-60 + i * 44, -10, 1.1, 0, () => { D(0, -18, 8, X.black); P([[-9, -10], [9, -10], [14, 24], [-14, 24]], X.black); B(6, -2, 28, -14, 2.4, X.ice); }, 1 - s(t + 0.08, t + 0.2)); } }); },
  () => { hush(up(0, 0.08, 0.72, 0.94), 110); gone(0.76, 0.95, () => { const g = so(0, 0.24); O(0, -12, 70 * g, 9, X.steel); O(0, -12, 62 * g, 4, X.ice); for (let i = 0; i < 14; i++) { const an = i * TAU / 14 + u * 3; mist(cos(an) * 80 * g, -12 + sin(an) * 50 * g, 14, i); } }); },
  () => { for (let i = 0; i < 12; i++) { const an = i * 2.4, t = HIT - 0.08 + i * 0.03; slash(cos(an) * 90, -10 + sin(an) * 58, -cos(an + 0.5) * 34, -10 - sin(an + 0.5) * 24, t, 4.4); } contact(HIT, 0, -8, 11); contact(0.56, 0, -8, 15); burst(0.56, 0, -8, 98, 18, X.ice, 4); shock(0.56, 0, -8, 96, WHITE, 8); chips(0.56, 24, 0, 6.3, 112, [X.ice, WHITE, X.steel, X.blue]); roll(0.56, 0, 12, 108, X.steel, X.bone); },
);

// ---- lunar_samurai: crescents studded with smaller moons
const moonBlade = (x, y, r, rot, fat, k = 1) => W(x, y, k, rot, () => { for (const [c, g, t] of [[X.black, 4, 1], [X.purple, 1.6, 1], [X.bone, -1, 0.42]]) { const out = [], inn = []; for (let i = 0; i <= 12; i++) { const an = -1.5 + 3 * i / 12, w = fat * t * sin((i / 12) * PI); out.push([cos(an) * (r + g), sin(an) * (r + g)]); inn.unshift([cos(an) * (r - w - g), sin(an) * (r - w - g)]); } P([...out, ...inn], c); } for (let i = 0; i < 3; i++) { const an = -0.9 + i * 0.9, [px, py] = at(0, 0, an, r + 6); D(px, py, 3.4, X.purple); D(px + 1.4, py - 1, 2.6, X.black); } });
const sparksM = (t0, n, v) => thrown(t0, n, 0, 6.3, v, (x, y, i, g) => W(x, y, 1, g * 9 + i, () => moonBlade(0, 0, 6, 0, 4)), { y: -8 });
const evening = d(
  () => { const f = si(0.02, IN); gone(0.55, 0.76, () => moonBlade(-106 + 80 * f, -6, 34, 0, 16, 1.1)); contact(IN, 0, -6, 11); sparksM(IN, 10, 70); scar(IN, -36, 48, 4); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 88); if (u > IN - 0.05) gone(0.62, 0.84, () => moonBlade(-18, -8, 58 * (0.6 + 0.4 * so(IN - 0.05, IN + 0.14)), -0.15, 24)); for (let i = 0; i < 5; i++) L(-104, -30 + i * 12, -40 + 60 * so(0, IN), -30 + i * 12, X.purple, 1 - s(0.3, 0.6)); },
);
const moonChain = d(
  () => { for (let i = 0; i < 5; i++) { const t = i * 0.03, f = so(t, t + 0.14); if (f > 0) gone(0.54 + i * 0.02, 0.76 + i * 0.02, () => moonBlade(-84 + i * 24, -6 + (i % 2 ? 18 : -18) * (1 - f * 0.4), 14 + i * 1.4, i % 2 ? 0.7 : -0.7, 9, f)); } contact(IN, 0, -6, 11); sparksM(IN, 12, 76); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 84); gone(0.64, 0.86, () => { swath((k) => [-100 + 140 * k, -6 + 22 * sin(k * 11)], 6, 0, so(0, IN + 0.08), X.purple, X.bone, X.black, 26); shock(IN, 0, -6, 60, X.purple); }); },
);
const ringtail = d(
  () => { const f = so(0.02, IN + 0.08); gone(0.5, 0.72, () => swath((k) => at(0, -8, 2.9 + 5.4 * k, 56 - 26 * k), 9, max(0, f - 0.55), f, X.purple, X.bone, X.black, 24)); contact(IN, 0, -8, 11); chips(IN, 14, 0, 6.3, 74, [X.purple, X.bone, X.black]); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 90); gone(0.66, 0.88, () => { const g = so(0, IN + 0.12); for (let i = 0; i < 7; i++) if (g > i / 7) { const an = 2.9 + 5.4 * i / 7; moonBlade(...at(0, -8, an, 62), 13, an, 8); } O(0, -8, 30 * g, 3, X.purple); }); },
);
const sixEyes = (g) => { for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) if (g > i * 0.2) eye(sx * 15, -52 + i * 15, 10, 1, X.gold, X.red); };
const bigMoon = (x, y, r) => { O(x, y, r + 11, 3, X.purple, 0.6); D(x, y, r + 4, X.purple); D(x, y, r, X.bone); D(x + r * 0.42, y - r * 0.3, r * 0.84, X.black); };
const kokuStar = ult("lunar_samurai", 6246, "Sáu mắt mở trong đêm, trăng tím khổng lồ mọc lên, muôn lưỡi trăng khuyết tỏa ra chém nát đấu trường",
  () => { hush(up(0, 0.2, 0.85, 1), 100, -18); F(1 - s(0.9, 1), () => { bigMoon(-46, 14 - 52 * so(0, 0.6), 32); W(-46, 4, 1.5, 0, () => sixEyes(s(0.45, 0.8))); }); },
  () => { hush(up(0, 0.08, 0.74, 0.95), 112); gone(0.78, 0.95, () => bigMoon(0, -26, 56 * so(0, 0.22))); },
  () => { for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, f = so(0.06 + i * 0.012, 0.3 + i * 0.012), r = 26 + 56 * f; if (f > 0) gone(0.54, 0.72, () => moonBlade(...at(0, -8, an + u * 1.6, r), 24, an + u * 1.6, 13, 0.6 + 0.5 * f)); } contact(HIT, 0, -8, 12); if (u > 0.46) gone(0.74, 0.92, () => { const f = so(0.46, 0.56); moonBlade(-8, -8, 74 * f, 0.6, 26); moonBlade(8, -8, 74 * f, PI - 0.6, 26); }); contact(0.54, 0, -8, 15); burst(0.54, 0, -8, 98, 16, X.purple, 4); sparksM(0.54, 18, 110); shock(0.54, 0, -8, 94, X.bone, 8); roll(0.54, 0, 12, 104, C[0], X.purple); cracks(HIT, 8, 64); },
);

export const breathingPictures = {
  emerald_saber: { dust, rising, gusts },
  crimson_moon: { roar, string, score },
  mist_breath: { haze, eight, splash },
  lunar_samurai: { evening, moonChain, ringtail },
};
export const emeraldSaberFinish = sanemiFin;
export const emeraldSaberStar1 = sanemiStar;
export const crimsonMoonFinish = uzuiFin;
export const mistBreathFinish = muiFin;
export const mistBreathStar1 = muiStar;
export const lunarSamuraiStar1 = kokuStar;
