// Batch 5, part three — Garou, Todoroki, Han Sooyoung and John Doe: their own pictures for the blows that only wore shared effects.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, W, F, star, glint, fist, beast, body, puff, cracks, sin, cos, PI, min, max, abs, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, chips, gone, eye, stone, pop } from "./_lead.js";
import { d, fin, ult, circle, column, shock, burst } from "./std-d3-kit.js";

// ---- hero_hunter: flowing water, iron claws, the cosmic ring
const stream = (j, g, w, tail = 0) => swath((k) => at(0, -8, j * PI + k * 3.6 + u * 5, 74 - 62 * k), w, tail, g, j % 2 ? X.ice : X.blue, WHITE, C[0], 24);
const rockWater = d(
  () => { const f = si(0.02, IN); gone(0.55, 0.75, () => { fist(-54 + 46 * f, -8, 13, 1); for (let i = 0; i < 3; i++) swath((k) => [-96 + 90 * f * k, -8 + (i - 1) * 15 * (1 - k) + 8 * sin(k * 9 + i)], 4.6, 0, 1, X.ice, WHITE, X.blue, 14); }); contact(IN, 0, -8, 12); chips(IN, 8, 0, 2.6, 80, [X.ice, WHITE]); thrown(IN, 9, 0, 3, 92, (x, y, i, g) => stone(x, y, 5, g * 9 + i), { y: -8 }); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 86); gone(0.6, 0.82, () => { stream(0, so(0, IN + 0.1), 9, max(0, s(0.3, 0.6))); stream(1, so(0.04, IN + 0.14), 7, max(0, s(0.34, 0.64))); }); shock(IN, 0, -8, 60, X.ice, 6); },
);
const slashes = (t0, list, c, rim, w) => list.forEach(([x0, y0, x1, y1], i) => { const t = t0 + i * 0.05; if (u > t) gone(t + 0.3, t + 0.48, () => swath((k) => [x0 + (x1 - x0) * k + 12 * sin(k * PI), y0 + (y1 - y0) * k], w, 0, so(t, t + 0.09), c, WHITE, rim, 12)); });
const ironCut = d(
  () => { slashes(0.06, [[-40, -40, 20, 22], [-22, -48, 36, 14], [-6, -52, 50, 4]], X.steel, X.black, 5); contact(IN, 0, -8, 11); chips(IN + 0.05, 16, 0, 6.3, 78, [X.steel, X.gold]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 88); gone(0.62, 0.84, () => { for (let i = 0; i < 3; i++) swath((k) => at(0, -8, i * TAU / 3 + u * 9 - 2.6 * k, 58), 6, 0, so(0, IN), X.iron, X.steel, X.black, 18); }); shock(IN, 0, -8, 64, X.steel, 6); },
);
const gamma = d(
  () => { const g = so(0, IN - 0.04); gone(0.3, 0.42, () => { for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + u * 8, r = 34 * (1 - g); glint(-52 + cos(an) * r, -10 + sin(an) * r, 6, X.gold); } D(-52, -10, 9 * g, X.purple); D(-52, -10, 5 * g, WHITE); }); contact(IN, 0, -8, 13); burst(IN, 0, -8, 62, 14, X.pink); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 96); const w = up(IN - 0.04, IN + 0.02, 0.46, 0.7); if (w > 0) { B(-52, -10, 86, -6, 28 * w, X.purple, 0.85); B(-52, -10, 86, -6, 15 * w, X.pink); B(-52, -10, 86, -6, 6 * w, WHITE); O(-52, -10, 18 * w, 3, X.gold); } chips(IN, 16, 0, 2.4, 90, [X.pink, X.gold, WHITE]); },
);
const claws = (t0, k) => { for (let i = 0; i < 3; i++) { const t = t0 + i * 0.03; if (u > t) gone(t + 0.36, t + 0.52, () => { const x = (i - 1) * 17 * k; swath((q) => [x - 34 * k + 68 * k * q, -48 * k - 8 + 92 * k * q - 16 * sin(q * PI)], 7 * k, 0, so(t, t + 0.1), X.red, WHITE, X.black, 14); }); } };
const garouFin = fin("hero_hunter", 6321, "Mặt nạ quái nhân mở mắt đỏ, nước xoáy hai chiều rồi ba vuốt khổng lồ xé ngang",
  () => { hush(up(0, 0.08, 0.68, 0.94), 108); gone(0.66, 0.86, () => { stream(0, so(0, HIT + 0.1), 14, max(0, s(0.4, 0.7))); stream(1, so(0.04, HIT + 0.14), 11, max(0, s(0.4, 0.7))); for (const q of [-1, 1]) { const g = so(0, 0.2); P([[-44 + q * 6, -62], [-44 + q * 34 * g, -82 * g - 4], [-44 + q * 20, -46]], X.black); eye(-44 + q * 11, -54, 7, g, X.red, X.gold, X.black); } }); },
  () => { contact(HIT, 0, -8, 12); claws(0.3, 1.25); contact(0.42, 0, -8, 16); shock(0.42, 0, -8, 90, X.red, 9); burst(0.42, 0, -8, 86, 16, X.pink, 4); chips(0.42, 24, 0, 6.3, 106, [X.red, X.purple, X.black, WHITE]); roll(0.42, 0, 9, 92, C[0], C[2]); cracks(0.42, 8, 60); },
);
const galaxy = (x, y, r, spin) => { if (r < 4) return; for (let j = 0; j < 2; j++) swath((k) => { const an = spin + j * PI + k * 4.4; return [x + cos(an) * r * k, y + sin(an) * r * k * 0.55]; }, r * 0.17, 0, 1, X.purple, X.pink, X.black, 18); D(x, y, r * 0.24, X.gold); D(x, y, r * 0.13, WHITE); };
const garouStar = ult("hero_hunter", 6322, "Dải thiên hà xoáy trong lòng tay, nước cuốn thành lốc rồi vụ nổ tia vũ trụ và vuốt quái nhân",
  () => { hush(up(0, 0.2, 0.85, 1), 100, -16); F(1 - s(0.9, 1), () => { galaxy(-20, -28, 56 * so(0.1, 0.85), u * 7); for (let i = 0; i < 12; i++) star(-90 + ((i * 0.618) % 1) * 170, -72 + ((i * 0.381) % 1) * 80, 4 + 3 * sin(u * 14 + i), 0, i % 2 ? WHITE : X.gold, 4, 0.3); }); },
  () => { hush(up(0, 0.08, 0.74, 0.95), 114); gone(0.76, 0.94, () => { galaxy(0, -10, 100 * so(0, HIT + 0.1), -u * 6); for (let i = 0; i < 4; i++) stream(i, so(0.04 + i * 0.02, HIT + 0.14), 8, max(0, s(0.4, 0.68))); }); },
  () => { for (let i = 0; i < 4; i++) { const t = 0.08 + i * 0.05; contact(t, (i % 2 ? 1 : -1) * 10, -8 - i * 6, 8); if (u > t && u < t + 0.1) fist((i % 2 ? 1 : -1) * 16, -8 - i * 6, 10, i % 2 ? -1 : 1); } claws(0.42, 1.6); contact(0.56, 0, -8, 18); shock(0.56, 0, -8, 108, X.pink, 11); burst(0.56, 0, -8, 100, 20, X.gold, 4); chips(0.56, 28, 0, 6.3, 118, [X.pink, X.purple, X.gold, WHITE]); roll(0.56, 0, 12, 108, C[0], X.purple); cracks(0.56, 9, 70); },
);

// ---- frost_flame: ice on the right hand, fire on the left
const spike = (x, ht, w, lean = 0) => { if (ht < 2) return; P([[x - w - 2, 26], [x + lean, 23 - ht], [x + w + 2, 26]], X.blue); P([[x - w, 26], [x + lean, 26 - ht], [x + w, 26]], X.ice); P([[x - w * 0.1, 26], [x + lean, 26 - ht], [x + w * 0.55, 26]], WHITE); };
const fire = [X.wine, X.orange, X.gold];
const wall = d(
  () => { for (let i = 0; i < 5; i++) { const t = 0.04 + i * 0.045, g = so(t, t + 0.09); gone(0.66, 0.86, () => spike([-54, -36, -20, 26, 44][i], [26, 40, 54, 46, 34][i] * g, 8, 6)); } contact(IN, 0, -8, 11); chips(IN, 14, -PI / 2, 4, 76, [X.ice, WHITE, X.blue]); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 86); gone(0.68, 0.9, () => { for (let i = 0; i < 9; i++) { const x = -76 + i * 19, g = so(0.02 + i * 0.022, 0.14 + i * 0.022); spike(x, (38 + 44 * h(i + 3)) * g, 9, (i - 4) * 3); } E(0, 25, 84 * so(0, IN), 8, X.ice); for (let i = 0; i < 4; i++) column(30 + i * 17, 10, (30 + 12 * h(i)) * so(IN - 0.08 + i * 0.02, IN + 0.08 + i * 0.02), [X.red, X.orange, X.gold]); }); },
);
const flashfire = d(
  () => { const f = si(0.02, IN); gone(0.48, 0.66, () => { for (let i = 0; i < 4; i++) column(-60 + 50 * f - i * 12, (9 - i) * f, 30 - i * 4, fire); fist(-52 + 44 * f, -8, 12, 1); }); contact(IN, 0, -8, 13); burst(IN, 0, -8, 56, 12, X.gold); chips(IN, 14, 0, 2.2, 92, [X.orange, X.gold, X.red]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 82); gone(0.56, 0.78, () => swath((k) => [-106 + 106 * k, -8 + 10 * sin(k * 12 - u * 30) * (1 - k)], 17, max(0, s(0.3, 0.6)), so(0, IN), X.orange, X.gold, X.wine, 24)); shock(IN, 0, -8, 62, X.orange, 7); },
);
const glacial = d(
  () => { const f = si(0.04, IN + 0.02), g = s(IN, 0.6); if (f < 1) W(0, -84 + 66 * f, 1.5, 0.12, () => { P([[-20, -12], [-4, -20], [18, -14], [20, 8], [2, 16], [-18, 8]], X.blue); P([[-17, -10], [-4, -17], [15, -12], [17, 6], [2, 13], [-15, 6]], X.ice); P([[-12, -8], [-2, -14], [4, -6], [-6, 2]], WHITE); }); contact(IN + 0.02, 0, -12, 13); if (g > 0 && g < 1) thrown(IN, 16, -PI / 2, 5.4, 90, (x, y, i) => W(x, y, 1, g * 8 + i, () => P([[-6, 3], [1, -7], [6, 4]], i % 2 ? X.ice : WHITE)), { y: -12 }); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 86); gone(0.66, 0.88, () => { for (let i = 0; i < 8; i++) { const x = -70 + i * 20, g = so(IN + h(i) * 0.08, IN + 0.14 + h(i) * 0.08); spike(x, (24 + 30 * h(i + 5)) * g, 8, (i - 3.5) * 5); } }); cracks(IN, 7, 58); roll(IN, 0, 7, 80, X.ice, WHITE); gone(0.66, 0.88, () => { for (let i = 0; i < 4; i++) column(26 + i * 18, 9, (26 + 14 * h(i + 2)) * so(IN + i * 0.03, IN + 0.14 + i * 0.03), [X.red, X.orange, X.gold]); }); },
);
const todoStar = ult("frost_flame", 6323, "Nửa đấu trường đóng băng, nửa bùng lửa, hai luồng ép vào giữa nổ tung hơi nước",
  () => { hush(up(0, 0.2, 0.85, 1), 92, -16); F(1 - s(0.9, 1), () => { const g = so(0.05, 0.6); G(-48, -20, 40 * g, X.ice, 0.8); G(28, -20, 40 * g, X.orange, 0.8); for (let i = 0; i < 4; i++) spike(-82 + i * 16, (26 + i * 9) * g, 8, 4); column(30, 16 * g, 66 * g, fire); column(58, 11 * g, 44 * g, fire); for (let i = 0; i < 6; i++) { glint(-48 + 30 * cos(i + u * 6), -40 + 24 * sin(i + u * 6), 6, X.ice); D(28 + 20 * sin(i * 2), -((u * 2 + h(i)) % 1) * 68, 2.6, X.gold); } }); },
  () => { hush(up(0, 0.08, 0.74, 0.95), 112); gone(0.76, 0.94, () => { for (let i = 0; i < 6; i++) { const g = so(0.02 + i * 0.03, 0.14 + i * 0.03); spike(-108 + i * 20, (30 + i * 13) * g, 11, 8); column(108 - i * 20, 13 * g, (34 + i * 12) * g, fire); } E(-50, 25, 62 * so(0, 0.2), 9, X.ice); E(50, 25, 62 * so(0, 0.2), 9, X.orange); }); },
  () => { swath((k) => [-112 + 108 * k, -8], 12, max(0, s(0.3, 0.55)), so(0.08, 0.36), X.ice, WHITE, X.blue, 16); swath((k) => [112 - 108 * k, -8], 12, max(0, s(0.3, 0.55)), so(0.08, 0.36), X.orange, X.gold, X.wine, 16); contact(0.38, 0, -8, 18); shock(0.38, 0, -8, 70, X.ice, 9); shock(0.48, 0, -8, 100, X.orange, 9); burst(0.38, 0, -8, 96, 18, WHITE, 4); const g = so(0.4, 0.7); if (g > 0) F(1 - s(0.56, 0.86), () => { for (let i = 0; i < 7; i++) { const an = -PI + i * PI / 6; puff(cos(an) * 70 * g, -8 + sin(an) * 52 * g, 6 + 9 * g, X.steel, WHITE); } }); chips(0.38, 16, 0, 6.3, 114, [X.ice, X.orange, X.gold, WHITE]); cracks(0.38, 9, 68); roll(0.42, 0, 10, 100, X.steel, WHITE); },
);

// ---- constellation_writer: the quill, the stars and the book
const quill = (x, y, k, an) => W(x, y, k, an, () => { P([[0, 0], [8, -4], [30, -9], [46, -4], [30, 4], [8, 3]], X.black); P([[3, 0], [9, -2.6], [29, -7], [43, -4], [29, 2], [9, 1.6]], X.bone); L(2, 0, 40, -4, X.iron); P([[0, 0], [-7, 2], [1, 3]], X.gold); });
const script = (x, y, n, g, c = X.bone) => { for (let j = 0; j < n; j++) { const w = 40 * min(1, max(0, g * n - j)); for (let i = 0; i < w; i += 7) B(x + i, y + j * 8, x + i + 4.6, y + j * 8 + (i % 2 ? 1 : -1), 2.4, c); } };
const authority = d(
  () => { const f = so(0, IN); gone(0.55, 0.75, () => { quill(-42 + 40 * f, -34 + 26 * f, 1.3, -0.9 + 0.4 * sin(u * 20)); swath((k) => [-44 + 76 * k, 20 - 56 * k + 10 * sin(k * 9)], 5, 0, so(0.04, IN + 0.06), X.black, X.gold, X.purple, 20); }); contact(IN, 0, -8, 10); chips(IN, 14, 0, 6.3, 72, [X.black, X.purple, X.gold]); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 90); gone(0.64, 0.86, () => { script(-92, -46, 4, so(0, 0.3)); script(46, -30, 4, so(0.1, 0.4), X.gold); circle(0, 24, 56 * so(0, IN), u * 3, X.purple, 5); }); shock(IN, 0, -8, 58, X.gold, 6); },
);
const PTS = [[-58, -10], [-30, -46], [0, -18], [24, -52], [46, -14], [14, 14], [-24, 6]];
const constellation = d(
  () => { for (let i = 0; i < PTS.length; i++) { const g = so(i * 0.03, 0.08 + i * 0.03); if (g > 0) gone(0.66, 0.84, () => star(...PTS[i], 9 * g, u * 4, i % 2 ? X.gold : WHITE, 4, 0.34)); } contact(IN + 0.1, 0, -8, 11); burst(IN + 0.1, 0, -8, 56, 12, X.gold); },
  () => { hush(up(0, 0.08, 0.62, 0.9), 96); gone(0.66, 0.86, () => { const g = s(0.04, IN + 0.1); for (let i = 0; i < PTS.length; i++) { const k = min(1, max(0, g * PTS.length - i)), [x0, y0] = PTS[i], [x1, y1] = PTS[(i + 1) % PTS.length]; if (k > 0) { B(x0, y0, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 4.4, X.blue); L(x0, y0, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, X.ice); } } }); shock(IN + 0.1, 0, -8, 62, X.blue, 6); },
);
const book = (x, y, k, open) => W(x, y, k, 0, () => { for (const q of [-1, 1]) { const w = 8 + 24 * open; P([[0, 12], [q * w, 12 - 10 * open], [q * w, -20 - 8 * open], [0, -16]], X.black); P([[q, 10], [q * (w - 2), 10 - 10 * open], [q * (w - 2), -18 - 8 * open], [q, -14]], X.wine); P([[q, 7], [q * (w - 5), 7 - 9 * open], [q * (w - 5), -17 - 8 * open], [q, -13]], X.bone); for (let i = 0; i < 4; i++) L(q * 4, -9 + i * 5, q * (w - 8), -13 - 6 * open + i * 5, X.iron); } });
const chapter = d(
  () => { const shut = so(IN - 0.06, IN + 0.02); gone(0.6, 0.8, () => book(0, -52 + 30 * si(0, IN), 1.5, so(0, 0.1) * (1 - shut))); contact(IN, 0, -14, 12); thrown(IN, 12, -PI / 2, 6, 74, (x, y, i, g) => W(x, y, 1, g * 9 + i, () => { R(-5, -6, 10, 12, X.bone); L(-3, -2, 3, -2, X.iron); L(-3, 2, 3, 2, X.iron); }), { y: -14 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 88); gone(0.64, 0.86, () => { const g = so(IN, IN + 0.14); for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + 0.15; B(...at(0, -14, an, 30 * g), ...at(0, -14, an, 66 * g), 4, i % 2 ? X.gold : X.purple); } if (g > 0) script(-22, 20, 2, g, X.gold); }); shock(IN, 0, -14, 64, X.gold, 6); },
);
const inkDragon = (path, w, from, to, k) => { if (to - from < 0.03) return; const [x, y] = body(path, w, from, to, 24), [px, py] = path(max(0, to - 0.04)); W(x, y, k, Math.atan2(y - py, x - px), () => { beast(2, 0, w * 1.1, 1, 0.7, false); for (const q of [-1, 1]) B(-2, q * 7, -22, q * 18, 4, X.black); D(7, -4, 3, X.red); D(8, -4, 1.4, X.gold); }); for (let i = 0; i < 9; i++) { const t = from + (to - from) * i / 9, [bx, by] = path(t); B(bx, by, bx + 5 * sin(u * 20 + i), by - 15 - 5 * h(i), 5, X.black); B(bx, by - 2, bx + 4 * sin(u * 20 + i), by - 11 - 5 * h(i), 2, X.purple); } };
const writerStar = ult("constellation_writer", 6324, "Cuốn sách lớn mở ra, bút viết chữ, hắc long mực lao khỏi trang giấy cuộn quanh rồi nổ lửa đen",
  () => { hush(up(0, 0.2, 0.85, 1), 96, -16); F(1 - s(0.9, 1), () => { const g = so(0, 0.3); book(-16, -22, 2.3 * g, so(0.2, 0.55)); quill(-6 + 14 * sin(u * 14), -46 + 4 * cos(u * 23), 1.3, -0.9); script(-96, -60, 4, so(0.4, 0.9), X.gold); script(46, -50, 4, so(0.5, 1), X.purple); }); },
  () => { hush(up(0, 0.08, 0.74, 0.95), 114); gone(0.74, 0.93, () => { for (let i = 0; i < 6; i++) { const g = so(i * 0.02, 0.2 + i * 0.02); script(i < 3 ? -112 : 72, -70 + (i % 3) * 32, 2, g, i % 2 ? X.gold : X.bone); } inkDragon((q) => [cos(PI * 0.9 + q * 6.4) * (92 - 74 * q), -10 + sin(PI * 0.9 + q * 6.4) * (58 - 46 * q)], 17, max(0, s(0.32, 0.72)), so(0.02, HIT + 0.2), 1.3); }); },
  () => { contact(0.39, 0, -8, 17); shock(0.39, 0, -8, 100, X.purple, 10); burst(0.39, 0, -8, 96, 18, X.gold, 4); if (u > 0.39) gone(0.66, 0.88, () => { const g = so(0.39, 0.5); for (const x of [-46, 0, 46]) column(x, (x ? 12 : 22) * g, (x ? 52 : 86) * g, [X.black, X.purple, X.pink]); }); chips(0.39, 26, 0, 6.3, 112, [X.black, X.purple, X.gold, WHITE]); roll(0.39, 0, 10, 100, X.black, X.purple); cracks(0.39, 8, 62); },
);

// ---- unordinary_ace: copied fists, green pulse, the amber overload
const hexRing = (x, y, r, rot, c, w = 3) => { if (r < 4) return; for (let i = 0; i < 6; i++) B(...at(x, y, rot + i * TAU / 6, r), ...at(x, y, rot + (i + 1) * TAU / 6, r), w, c); };
const copy = d(
  () => { for (let i = 0; i < 4; i++) { const t = 0.05 + i * 0.06, f = so(t, t + 0.08), y = [-20, 0, -32, -10][i]; if (f > 0 && u < t + 0.18) { F(0.55, () => fist(-58 + 40 * f, y - 5, 11, 1)); fist(-48 + 42 * f, y, 11, 1); contact(t + 0.08, 0, y, 8); } } chips(IN + 0.1, 14, 0, 2.6, 80, [X.gold, X.leaf, WHITE]); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 86); gone(0.64, 0.86, () => { for (let i = 0; i < 4; i++) { const t = 0.05 + i * 0.06, g = so(t, t + 0.14); if (g > 0) hexRing(-60 + i * 7, -10, (14 + i * 9) * g, u * (i % 2 ? 3 : -3), i % 2 ? X.gold : X.leaf); } }); shock(IN + 0.1, 0, -10, 56, X.gold, 6); },
);
const pulse = d(
  () => { const f = si(0.02, IN); if (f < 1) { const x = -74 + 74 * f; B(x - 28, -8, x, -8, 11, X.green); B(x - 18, -8, x, -8, 5, X.leaf); D(x, -8, 12, X.leaf); D(x, -8, 6, WHITE); } contact(IN, 0, -8, 13); burst(IN, 0, -8, 54, 12, X.leaf); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 86); for (let i = 0; i < 4; i++) { const g = s(IN + i * 0.07, IN + 0.36 + i * 0.07); if (g > 0 && g < 1) hexRing(0, -8, 12 + 64 * g, i * 0.3, i % 2 ? X.green : X.leaf, 6 * (1 - g) + 1); } gone(0.3, 0.44, () => { hexRing(-70, -8, 26 * so(0, 0.16), u * 8, X.leaf, 4); }); },
);
const nova = d(
  () => { const g = so(0, IN - 0.02); gone(0.3, 0.42, () => { D(0, -54, 15 * g, X.orange); D(0, -54, 10 * g, X.gold); D(0, -54, 5 * g, WHITE); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 - u * 9; glint(cos(an) * 40 * (1 - g), -54 + sin(an) * 40 * (1 - g), 6, X.gold); } }); contact(IN + 0.04, 0, -12, 14); burst(IN + 0.04, 0, -12, 66, 16, X.gold); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 96); gone(0.62, 0.84, () => { const g = so(IN, IN + 0.14); if (g <= 0) return; for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + u; P([at(0, -12, an - 0.12, 12), at(0, -12, an, (i % 2 ? 48 : 70) * g), at(0, -12, an + 0.12, 12)], i % 2 ? X.orange : X.gold); } }); shock(IN, 0, -12, 68, X.orange, 7); },
);
const doeFin = fin("unordinary_ace", 6325, "Vòng lục giác khóa mục tiêu, bốn năng lực sao chép dồn vào nắm đấm rồi quá tải nổ tung",
  () => { hush(up(0, 0.08, 0.68, 0.94), 108); gone(0.74, 0.92, () => { const g = so(0, 0.18); hexRing(0, -8, 86 * g, u * 2, X.gold, 4); hexRing(0, -8, 64 * g, -u * 3, X.leaf, 3); for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + u * 2; hexRing(...at(0, -8, an, 86 * g), 12, -u * 4, i % 2 ? X.orange : X.leaf); } }); },
  () => { for (let i = 0; i < 4; i++) { const an = [-2.7, -0.5, 2.5, 0.6][i], t = 0.08 + i * 0.05, g = s(t, t + 0.18); if (g > 0 && g < 1) swath((k) => at(-30, -8, an, 76 * (1 - k)), 8, max(0, g * 1.6 - 0.6), min(1, g * 2), [X.leaf, X.blue, X.purple, X.orange][i], WHITE, X.black, 10); } const f = si(0.34, 0.46); if (u < 0.66) { if (f <= 0) { D(-40, -8, 12 * so(0.1, 0.32), X.gold); D(-40, -8, 6 * so(0.1, 0.32), WHITE); } else fist(-52 + 48 * f, -8, 17, 1); } contact(0.46, 0, -8, 16); shock(0.46, 0, -8, 94, X.gold, 10); burst(0.46, 0, -8, 90, 18, X.orange, 4); chips(0.46, 24, 0, 6.3, 108, [X.gold, X.leaf, X.orange, WHITE]); roll(0.46, 0, 10, 98, C[0], C[2]); cracks(0.46, 9, 66); },
);

export const scriptPictures = {
  hero_hunter: { rockWater, ironCut, gamma },
  frost_flame: { wall, flashfire, glacial },
  constellation_writer: { authority, constellation, chapter },
  unordinary_ace: { copy, pulse, nova },
};
export const heroHunterFinish = garouFin;
export const heroHunterStar1 = garouStar;
export const frostFlameStar1 = todoStar;
export const constellationWriterStar1 = writerStar;
export const unordinaryAceFinish = doeFin;
