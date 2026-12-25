// Mustang, Lucy, Mei Chang, Simon, Lloyd and Bulma: their own pictures for the blows that only wore shared effects.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, W, F, puff, cracks, star, glint, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, chips, gone, man, slabs } from "./_lead.js";
import { d, fin, ult, circle, column, knife, shock, burst, fireball } from "./std-d3-kit.js";

// ---- alchemist_flame: a white ignition glove stitched with a red array, fingers snapping
const glove = (x, y, k, snap) => W(x, y, k, 0, () => {
  B(-30, 14, -12, 6, 15, X.black); B(-30, 14, -13, 6.4, 11, C[1]); B(-16, 12, -9, 0, 4, X.gold);
  E(0, 2, 13, 11, X.black); E(0, 2, 11, 9, X.bone); O(-1, 2, 6, 1.4, X.red); B(-6, 2, 4, 2, 1.2, X.red); B(-3, 6, 2, -3, 1.2, X.red);
  B(4, -4, 18 - 6 * snap, -12 - 4 * snap, 7, X.black); B(4, -4, 18 - 6 * snap, -12 - 4 * snap, 4.6, X.bone);
  B(2, 8, 14 + 6 * snap, -4 + 12 * snap, 7.6, X.black); B(2, 8, 14 + 6 * snap, -4 + 12 * snap, 5, WHITE);
  for (let i = 0; i < 2; i++) B(6, 6 + i * 4, 13, 9 + i * 4, 4.4, X.bone);
  if (snap > 0.5) star(17, -10, 11, u * 9, X.gold, 6);
});
const oxygen = d(
  () => { const f = so(0, IN); gone(0.3, 0.45, () => glove(-70, 2, 0.9, s(0.02, 0.1))); for (let i = 0; i < 9; i++) { const x = -52 + i * 8, t = 0.04 + i * 0.016; if (u > t && u < 0.5) { glint(x, -2 + 5 * sin(i * 2.1), 5 * (1 - s(t, 0.5)) + 1, X.gold); } } contact(IN, 0, -4, 10); if (u > IN) gone(0.66, 0.88, () => { for (let i = 0; i < 3; i++) fireball([22, -24, 8][i], [-14, 6, 22][i], 15 * so(IN + i * 0.06, IN + 0.16 + i * 0.06), u * 7); }); chips(IN, 12, -PI / 2, 5, 70, [X.orange, X.gold, C[2]]); },
  () => { hush(up(0, 0.06, 0.5, 0.82), 80); swath((k) => [-58 + 60 * k, 2 - 6 * sin(k * PI)], 8, max(0, s(0.2, 0.44)), so(0, IN), X.ice, WHITE, X.blue, 14); if (u > IN) gone(0.7, 0.9, () => fireball(0, -10, 44 * so(IN, IN + 0.14), u * 4)); },
);
const ignition = d(
  () => { gone(0.3, 0.45, () => glove(-76, 14, 0.85, s(0.02, 0.1))); for (let i = 0; i < 6; i++) { const x = -52 + i * 15 + (i > 2 ? 14 : 0), t = 0.06 + i * 0.026; if (Math.abs(x) > 14) gone(0.56, 0.8, () => column(x, 9, 36 * so(t, t + 0.1))); } contact(IN, 0, 6, 10); chips(IN, 10, -PI / 2, 3, 80, [X.orange, X.gold], 14); },
  () => { hush(up(0, 0.06, 0.55, 0.84), 82); L(-70, 25, -70 + 100 * so(0, IN), 25, X.gold); if (u > IN - 0.04) gone(0.64, 0.86, () => column(4, 30, 78 * so(IN - 0.04, IN + 0.12))); scar(0.04, -70, 44, 4); },
);
const pillarUp = d(
  () => { contact(IN, 0, 12, 10); if (u > IN) gone(0.68, 0.86, () => { for (const x of [-30, 30]) column(x, 8, 54 * so(IN, IN + 0.12)); }); for (let i = 0; i < 9; i++) { const g = (u * 1.6 + h(i)) % 1; if (u > IN && u < 0.8) D(-28 + 56 * h(i + 4), 24 - 90 * g, 2.6 * (1 - g), X.gold); } shock(IN, 0, 20, 48, X.gold); },
  () => { hush(up(0, 0.06, 0.62, 0.9), 90); gone(0.72, 0.92, () => circle(0, 25, 46 * so(0, 0.14), u * 4, X.red)); if (u > IN - 0.05) gone(0.66, 0.88, () => column(0, 25, 104 * so(IN - 0.05, IN + 0.12))); },
);
const mustangFin = fin("alchemist_flame", 6201, "Găng đánh lửa búng một tiếng, ba quầng lửa nổ nối nhau quanh mục tiêu rồi thành cầu lửa lớn",
  () => { hush(up(0, 0.08, 0.66, 0.92), 100); gone(0.66, 0.86, () => fireball(0, -14, 56 * so(0.4, 0.54), u * 3)); gone(0.5, 0.66, () => circle(0, 25, 62 * so(0, 0.2), -u * 3, X.red)); },
  () => { gone(0.34, 0.48, () => glove(-62, -4, 1.35, s(0.1, 0.16))); [[34, -24, 0.18], [-30, 4, 0.28], [28, 14, 0.38]].forEach(([x, y, t]) => { contact(t, x, y, 9); if (u > t) gone(t + 0.2, t + 0.34, () => fireball(x, y, 17 * so(t, t + 0.1), u * 8)); burst(t, x, y, 34, 9, X.gold); }); shock(0.48, 0, -8, 74, X.orange, 8); chips(0.48, 18, -PI / 2, 5.6, 96, [X.orange, X.gold, C[2]]); roll(0.48, 0, 8, 80, C[0], C[2]); scar(0.48, -52, 52, 4); },
);
const mustangStar = ult("alchemist_flame", 6202, "Đại tá giơ găng, ôxy dồn thành đường sáng; một tiếng búng, cả đấu trường thành lốc lửa",
  () => { hush(up(0, 0.2, 0.85, 1), 92, -16); F(1 - s(0.9, 1), () => { glove(-44, -6, 1.6, s(0.74, 0.84)); for (let i = 0; i < 16; i++) { const g = so(0.06 * (i % 5), 0.8), an = i * 0.9 + u * 7; D(cos(an) * (64 - 56 * g) + 4, sin(an) * (36 - 30 * g) - 8, 2 + 2 * g, i % 2 ? X.gold : X.ice); } if (u > 0.3) swath((k) => [-26 + 30 * k, -14 + 6 * k], 5, 0, so(0.3, 0.76), X.ice, WHITE, X.blue, 10); }); },
  () => { hush(up(0, 0.08, 0.7, 0.94), 108); gone(0.76, 0.94, () => { const g = so(0.04, 0.3); column(-46, 16 * g, 84 * g); column(46, 16 * g, 92 * g); column(0, 34 * g, 108 * g); for (let i = 0; i < 3; i++) swath((k) => { const an = u * 11 + i * TAU / 3 + k * 3.6; return [cos(an) * (66 - 30 * k), 22 - 92 * k + sin(an) * 9]; }, 9, 0, g, X.orange, X.gold, C[1], 16); }); },
  () => { contact(HIT, 0, -8, 13); burst(HIT, 0, -8, 84, 16, X.gold, 4); shock(HIT, 0, -8, 90, X.orange, 9); gone(0.5, 0.7, () => { for (const [x, y] of [[-34, -30], [36, -36], [30, 8], [-32, 12]]) fireball(x, y, 14 * so(HIT, HIT + 0.2), u * 9); }); chips(HIT, 22, -PI / 2, 6.2, 104, [X.orange, X.gold, C[2], X.black]); roll(HIT, 0, 10, 100, C[0], X.orange); cracks(HIT, 8, 66); },
);

// ---- nano_murim: the monowire, the net, the moon
const wire = (f, c = X.pink, to = 1, w = 3.4) => swath(f, w, 0, to, c, WHITE, C[1], 22);
const hand = (x, y) => { D(x, y, 6, X.black); D(x, y, 4, X.skin); for (let i = 0; i < 3; i++) L(x + 3, y - 3 + i * 3, x + 10, y - 5 + i * 4, X.pink); };
const monowire = d(
  () => { const g = so(0, IN); gone(0.55, 0.75, () => { hand(-66, 4); for (let i = 0; i < 2; i++) wire((k) => k < 0.45 ? [-66 + 108 * k, 4 - 70 * sin(k * PI) * (i ? -0.4 : 1)] : [cos(-PI + (k - 0.45) * 12) * (32 - 12 * s(IN, 0.4)), -6 + i * 12 + sin(-PI + (k - 0.45) * 12) * 11], i ? X.ice : X.pink, g); }); contact(IN + 0.14, 0, -4, 9); burst(IN + 0.14, 0, -4, 50, 8, X.pink); chips(IN + 0.14, 12, 0, 6.2, 70, [X.pink, X.ice, WHITE]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 76); gone(0.6, 0.8, () => { for (let i = 0; i < 7; i++) L(-60 + i * 20, -52, -60 + i * 20 + 8 * sin(u * 20 + i), 24, C[2]); O(0, -6, 46 * so(IN, 0.5), 5, X.pink); }); },
);
const windows = (n, g) => { for (let i = 0; i < n; i++) { const x = [-44, 36, -30, 46, -50, 24][i], y = [-40, -46, 8, -8, -14, 14][i], t = i * 0.04, k = so(t, t + 0.08); if (k > 0.02 && u < g) { R(x - 15 * k, y - 10 * k, 30 * k, 20 * k, X.black); R(x - 13 * k, y - 8 * k, 26 * k, 4, i % 2 ? X.pink : X.ice); for (let j = 0; j < 3; j++) R(x - 11 * k, y - 1 + j * 4, (8 + 14 * h(i * 3 + j + ((u * 12) | 0))) * k, 2, i % 2 ? X.ice : X.gold); } } };
const hack = d(
  () => { contact(IN, 0, -6, 10); if (u > IN) for (let i = 0; i < 14; i++) { const y = -40 + 62 * h(i + ((u * 18) | 0)); if (u < 0.6) R(-24 + 30 * h(i * 7 + ((u * 18) | 0)), y, 8 + 14 * h(i), 3, [X.pink, X.ice, WHITE][i % 3]); } shock(IN, 0, -6, 54, X.pink); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); windows(6, 0.78); if (u > IN) for (const [x, y] of [[-44, -40], [36, -46], [46, -8]]) L(x, y, 0, -6, X.pink); },
);
function lucy([x, y]) { P([[x - 8, y + 6], [x - 9, y - 6], [x, y - 11], [x + 9, y - 5], [x + 8, y + 3], [x + 3, y - 3], [x - 3, y - 3]], X.ice); P([[x - 7, y - 7], [x, y - 11], [x + 4, y - 7]], X.pink); }
const sande = d(
  () => { const f = si(0, IN); gone(0.5, 0.72, () => man(-74 + 110 * f, 6, 0.9, "dash", X.black, X.pink, false, lucy)); contact(IN, 0, -6, 10); gone(0.4, 0.6, () => swath((k) => [-64 + 120 * k, -6 - 6 * sin(k * PI)], 6, s(0.2, 0.45), f, X.pink, WHITE, C[1])); chips(IN, 10, 0, 1.6, 80, [X.pink, X.ice]); },
  () => { hush(up(0, 0.06, 0.55, 0.8), 80); [X.blue, X.leaf, X.gold, X.pink].forEach((c, i) => { const x = -84 + i * 30; if (u > i * 0.035) F(1 - s(0.3 + i * 0.05, 0.56 + i * 0.05), () => man(x, 6, 0.9, "dash", c, X.black, false, lucy)); }); for (let i = 0; i < 8; i++) L(-100 + 60 * u, -44 + i * 9, -30 + 90 * u, -44 + i * 9, i % 2 ? X.ice : X.pink, 1 - s(0.4, 0.7)); },
);
const moonDisc = (x, y, r) => { D(x, y, r + 4, C[1]); D(x, y, r, X.bone); for (const [dx, dy, k] of [[-0.4, -0.2, 0.22], [0.3, 0.35, 0.16], [0.36, -0.36, 0.11], [-0.14, 0.45, 0.09]]) D(x + dx * r, y + dy * r, k * r, X.steel); };
const lucyStar = ult("nano_murim", 6203, "Trăng khổng lồ mọc sau lưng, cô bay lơ lửng trước trăng rồi lưới monowire siết mục tiêu",
  () => { hush(up(0, 0.2, 0.85, 1), 96, -16); const g = so(0, 0.7); F(1 - s(0.92, 1), () => { moonDisc(-30, 20 - 52 * g, 34); man(-30, 8 - 36 * g, 1, "stand", X.black, X.pink, false, lucy); for (let i = 0; i < 9; i++) glint(-90 + 180 * h(i), -60 + 70 * h(i + 2), 3 + 3 * sin(u * 16 + i), WHITE); }); },
  () => { hush(up(0, 0.08, 0.7, 0.94), 108); gone(0.74, 0.94, () => moonDisc(0, -24, 50 * (0.7 + 0.3 * so(0, 0.2)))); gone(0.7, 0.9, () => { for (let i = 0; i < 5; i++) wire((k) => [-108 + 216 * k, -52 + i * 19 + (i % 2 ? -1 : 1) * 26 * sin(k * PI + u * 7)], i % 2 ? X.ice : X.pink, so(0.02 * i, HIT)); }); },
  () => { contact(HIT, 0, -8, 12); gone(0.62, 0.84, () => { for (let i = 0; i < 4; i++) { const r = 40 - 16 * so(HIT, 0.5); wire((k) => { const an = k * TAU + i; return [cos(an) * r, -8 + (i - 1.5) * 11 + sin(an) * r * 0.24]; }, i % 2 ? X.ice : X.pink, so(HIT - 0.05 + i * 0.03, HIT + 0.1 + i * 0.03), 2.4); } }); const t = 0.52; contact(t, 0, -8, 12); burst(t, 0, -8, 92, 16, X.pink, 4); shock(t, 0, -8, 90, X.ice, 8); chips(t, 24, 0, 6.3, 108, [X.pink, X.ice, WHITE, X.black]); },
);

// ---- alchemy_princess: kunai pentagram, stone tiger, golden lance
const points = [[-46, 24], [-28, 14], [28, 14], [46, 24], [0, 29]];
const star5 = (g, c) => { for (let i = 0; i < 5; i++) { const [x0, y0] = points[i], [x1, y1] = points[(i + 2) % 5], k = s(i * 0.03 + 0.12, i * 0.03 + 0.24) * g; if (k > 0) B(x0, y0, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 3, c); } };
const kunaiFall = (t0, len = 0.14) => points.forEach(([x, y], i) => { const f = si(t0 + i * 0.012, t0 + len + i * 0.012); knife(x * (1 + 1.2 * (1 - f)), y - 76 * (1 - f) - 9, PI / 2 + 0.3 * (x < 0 ? -1 : 1) * (1 - f), 1.05, X.steel, X.red); });
const kunai = d(
  () => { gone(0.66, 0.86, () => kunaiFall(0)); contact(IN, 0, 8, 10); chips(IN, 12, -PI / 2, 3, 74, [X.gold, X.bone, C[2]], 12); },
  () => { hush(up(0, 0.06, 0.62, 0.9), 84); gone(0.7, 0.9, () => { circle(0, 24, 56 * so(IN - 0.04, IN + 0.1), u * 3, X.gold); star5(1, X.gold); }); if (u > IN) gone(0.56, 0.8, () => column(0, 30, 80 * so(IN, IN + 0.1), [C[2], X.gold, WHITE])); },
);
const tigerHead = (x, y, k) => W(x, y, k, 0, () => {
  for (const sx of [-1, 1]) { P([[sx * 10, -26], [sx * 30, -40], [sx * 28, -14]], X.black); P([[sx * 14, -26], [sx * 27, -35], [sx * 25, -18]], X.steel); }
  P([[-30, -16], [-16, -30], [16, -30], [30, -16], [26, 6], [12, 20], [-12, 20], [-26, 6]], X.black); P([[-27, -15], [-14, -27], [14, -27], [27, -15], [23, 5], [11, 17], [-11, 17], [-23, 5]], X.steel);
  for (const sx of [-1, 1]) { P([[sx * 6, -10], [sx * 20, -16], [sx * 18, -6], [sx * 8, -4]], X.gold); for (let i = 0; i < 3; i++) B(sx * 26, -10 + i * 7, sx * 16, -8 + i * 6, 2.4, X.iron); P([[sx * 5, 6], [sx * 11, 6], [sx * 8, 18]], X.bone); }
  P([[-6, -2], [6, -2], [0, 6]], X.black); B(0, -26, 0, -14, 2.4, X.iron);
});
const tiger = d(
  () => { contact(IN, 0, 4, 10); slabs(IN - 0.06, 3, 34); chips(IN, 14, -PI / 2, 4, 80, [X.steel, X.iron, X.gold], 12); roll(IN, 0, 8, 80, C[0], C[2]); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 80); gone(0.66, 0.88, () => { tigerHead(0, 44 - 60 * so(0, IN + 0.06), 1.55); circle(0, 25, 52 * so(0, 0.1), u * 3, X.gold); }); scar(IN, -50, 50, 4); },
);
const lance = d(
  () => { const f = si(0.06, IN); gone(0.55, 0.75, () => { const x = -90 + 86 * f; swath((k) => [x - 66 + 66 * k, -5], 7, 0, 1, X.gold, WHITE, C[1], 10); P([[x - 4, -15], [x + 18, -5], [x - 4, 5], [x + 2, -5]], X.gold); P([[x, -10], [x + 13, -5], [x, 0]], WHITE); }); contact(IN, 8, -5, 10); burst(IN, 6, -5, 46, 10, X.gold); chips(IN, 12, 0, 1.8, 92, [X.gold, WHITE, C[2]]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 82); gone(0.6, 0.82, () => W(-72, -5, 1, 0, () => { const r = 28 * so(0, 0.12); O(0, 0, r, 3, X.gold); for (let i = 0; i < 5; i++) B(...at(0, 0, u * 6 + i * TAU / 5, r), ...at(0, 0, u * 6 + (i + 2) * TAU / 5, r), 2, X.gold); })); if (u > IN) for (let i = 0; i < 4; i++) L(-70, -5 + (i - 1.5) * 8, 80, -5 + (i - 1.5) * 16, X.gold, 1 - s(IN, 0.6)); },
);
const goldDragon = (to, k = 1) => { const f = (t) => [sin(t * 9) * (46 - 16 * t), 24 - 82 * t * k]; swath(f, 17 * k, max(0, to - 0.72), to, X.gold, WHITE, C[1], 30); const [x, y] = f(to), [x0, y0] = f(to - 0.03); W(x, y, k, Math.atan2(y - y0, x - x0), () => { P([[-6, -12], [16, -7], [26, 0], [14, 2], [24, 10], [-6, 12]], X.black); P([[-4, -10], [15, -6], [22, -1], [11, 0], [20, 8], [-4, 10]], X.gold); D(7, -4, 2.6, X.red); B(-2, -10, -16, -20, 3, X.bone); B(-6, -6, -20, -10, 2.4, X.bone); }); };
const meiFin = fin("alchemy_princess", 6204, "Năm kunai cắm thành ngũ giác, trận sáng nối nét rồi long mạch phụt lên thành cột vàng",
  () => { hush(up(0, 0.08, 0.68, 0.92), 98); gone(0.78, 0.94, () => { circle(0, 24, 72 * so(0.1, 0.24), u * 3, X.gold); circle(0, 24, 52 * so(0.16, 0.3), -u * 4, WHITE); star5(1, X.gold); }); if (u > 0.36) gone(0.68, 0.88, () => { column(0, 34, 108 * so(0.36, 0.5), [C[2], X.gold, WHITE]); for (const x of [-46, 46]) column(x, 9, 64 * so(0.4, 0.54), [C[2], X.gold, WHITE]); }); },
  () => { gone(0.72, 0.9, () => kunaiFall(0, HIT)); contact(HIT, 0, 10, 8); contact(0.38, 0, -6, 12); shock(0.38, 0, 10, 84, X.gold, 8); burst(0.38, 0, -8, 76, 14, X.gold); chips(0.38, 20, -PI / 2, 4, 100, [X.gold, X.bone, WHITE], 8); roll(0.38, 0, 8, 90, C[0], C[2]); },
);
const meiStar = ult("alchemy_princess", 6205, "Kunai bay vòng quanh, trận liên đan mở dưới sàn, rồng long mạch vàng cuộn lên xuyên mục tiêu",
  () => { hush(up(0, 0.2, 0.85, 1), 92, -10); F(1 - s(0.9, 1), () => { circle(0, 24, 64 * so(0.1, 0.6), u * 4, X.gold); for (let i = 0; i < 5; i++) { const an = u * 7 + i * TAU / 5, r = 56 * so(0, 0.3); knife(cos(an) * r, -14 + sin(an) * r * 0.5, an + PI / 2, 1.3, X.steel, X.red); } }); },
  () => { hush(up(0, 0.08, 0.72, 0.94), 106); gone(0.78, 0.94, () => { circle(0, 24, 76, u * 3, X.gold); star5(1, WHITE); column(0, 20 * so(0, 0.2), 90 * so(0, 0.3), [C[1], C[2], X.gold]); goldDragon(so(0.02, 0.5) * 1, 1.05); }); },
  () => { contact(HIT, 0, 4, 11); shock(HIT, 0, 20, 90, X.gold, 8); chips(HIT, 16, -PI / 2, 4, 96, [X.gold, X.bone, X.iron], 12); roll(HIT, 0, 10, 100, C[0], X.gold); contact(0.5, 0, -30, 11); burst(0.5, 0, -30, 80, 14, X.gold, 4); slabs(HIT, 3, 30); },
);

// ---- mecha_pilot: drills
const drill = (x, y, an, k, spin = u * 7) => W(x, y, k, an, () => { P([[36, 0], [-14, -19], [-14, 19]], X.black); P([[33, 0], [-12, -16], [-12, 16]], C[2]); for (let i = 0; i < 6; i++) { const t = (i / 6 + spin) % 1, x0 = -12 + 42 * t, w = 15 * (1 - t); B(x0, -w, x0 + 6, w, 3.4, i % 2 ? WHITE : X.gold); } R(-22, -15, 10, 30, X.gold); R(-28, -10, 7, 20, X.iron); });
const spiralE = (x, y, r, turns, c, phase = 0, w = 4) => { for (let i = 0; i < 2; i++) swath((k) => at(x, y, phase + i * PI + k * turns, r * k), w, 0, 1, c, WHITE, C[1], 18); };
const rise = d(
  () => { const g = so(0.02, IN); gone(0.56, 0.78, () => drill(0, 56 - 40 * g, -PI / 2, 1.05)); contact(IN, 0, -14, 10); chips(IN, 16, -PI / 2, 3.4, 90, [X.brown, X.gold, X.iron], 14); cracks(IN, 7, 50); roll(IN, 0, 6, 72, C[0], C[2]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 80); gone(0.66, 0.88, () => { slabs(IN - 0.08, 3, 44); for (let i = 0; i < 5; i++) { const y = 24 - ((u * 2 + i / 5) % 1) * 84; O(0, y, 30 - i * 3, 2.6, X.leaf); } }); },
);
const missiles = d(
  () => { for (let i = 0; i < 5; i++) { const t = i * 0.03, f = si(t, t + 0.15), y0 = [-34, 18, -48, 6, -18][i]; if (f > 0 && f < 1) { const x = -96 + 92 * f, y = y0 + (-6 - y0) * f * f - 20 * sin(f * PI) * (i % 2); drill(x, y, (-6 - y0) / 110 * f, 0.4); for (let j = 1; j < 4; j++) puff(x - 14 - j * 9, y + 2, 5 - j, C[2], C[3]); } if (f >= 1) { const g = s(t + 0.15, t + 0.4); if (g < 1) F(1 - g, () => fireball([-6, 10, -10, 6, 0][i], [-20, 2, 8, -8, -10][i], 8 + 8 * g, u * 6)); } } contact(IN, 0, -6, 10); chips(0.26, 14, 0, 6.3, 74, [X.orange, X.gold, C[2]]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); for (let i = 0; i < 5; i++) swath((k) => [-100 + 96 * k, [-34, 18, -48, 6, -18][i] * (1 - k * k) - 6 * k * k - 20 * sin(k * PI) * (i % 2)], 3, max(0, s(0.2 + i * 0.03, 0.5)), so(i * 0.03, 0.16 + i * 0.03), C[2], WHITE, C[1], 14); shock(IN, 0, -6, 60, X.orange, 8); },
);
const spiralP = d(
  () => { contact(IN, 0, -6, 10); thrown(IN, 16, -PI / 2, 6.3, 70, (x, y) => star(x, y, 3.4, u * 8, X.leaf, 4), { y: -6 }); gone(0.5, 0.72, () => { for (let i = 0; i < 4; i++) glint(cos(u * 9 + i * PI / 2) * 36, -6 + sin(u * 9 + i * PI / 2) * 26, 7, WHITE); }); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 90); gone(0.68, 0.9, () => { spiralE(0, -8, 58 * so(0, IN + 0.1), 6.6, X.leaf, -u * 14, 7); spiralE(0, -8, 38 * so(0, IN + 0.1), 5, X.gold, -u * 14 + 1.6, 4); }); shock(IN, 0, -8, 66, X.leaf); },
);
const simonFin = fin("mecha_pilot", 6206, "Mũi khoan khổng lồ lao từ trái, xoắn ốc xanh cuộn theo, xuyên qua mục tiêu và để lại lỗ xoáy",
  () => { hush(up(0, 0.08, 0.66, 0.9), 96); gone(0.55, 0.72, () => { for (let i = 0; i < 3; i++) swath((k) => [-110 + 104 * k, -6 + sin(k * 11 - u * 26 + i * TAU / 3) * 30 * (1 - 0.6 * k)], 6, 0, so(0.04, 0.3), i % 2 ? X.gold : X.leaf, WHITE, C[1], 24); }); if (u > 0.36) gone(0.7, 0.9, () => { spiralE(26, -6, 46 * so(0.36, 0.52), 7, X.leaf, -u * 16, 7); }); },
  () => { const f = si(0.06, 0.34), g = so(0.36, 0.56); gone(0.5, 0.66, () => drill(-92 + 78 * f + 40 * g, -6, 0, 1.7 * (0.8 + 0.2 * f))); contact(0.3, 8, -6, 13); burst(0.3, 8, -6, 70, 14, X.gold, 4); shock(0.3, 8, -6, 70, X.leaf, 7); chips(0.32, 22, 0, 2.2, 108, [X.gold, X.leaf, X.iron, WHITE]); roll(0.32, 1, 7, 90, C[0], C[2]); scar(0.2, -96, 60, 4); },
);

// ---- estate_engineer: hard hat, shovel, coin, concrete
const coin = (x, y, r, spin) => { const k = 0.35 + 0.65 * Math.abs(cos(spin)); E(x, y, r * k + 1.6, r + 1.6, X.black); E(x, y, r * k, r, X.gold); E(x, y, r * k * 0.62, r * 0.62, X.orange); R(x - 1, y - r * 0.45, 2, r * 0.9, X.gold); };
const coins = (t0, n, v = 80, y = -6) => thrown(t0, n, -PI / 2, 4.2, v, (x, y1, i, g) => coin(x, y1, 4.4, g * 12 + i), { y, fall: 80 });
const bill = (x, y, rot) => W(x, y, 1, rot, () => { R(-11, -6, 22, 12, X.black); R(-10, -5, 20, 10, X.leaf); R(-8, -3, 16, 6, C[3]); D(0, 0, 3, X.green); });
const money = d(
  () => { for (let i = 0; i < 8; i++) { const t = i * 0.016, f = s(t, t + 0.16), y0 = -36 + 9 * (i % 7); if (f > 0 && f < 1) bill(-86 + 86 * f, y0 * (1 - f) - 6 * f - 16 * sin(f * PI), f * 9 + i); else if (f >= 1) { const g = s(t + 0.16, 0.8); F(1 - s(0.6, 0.8), () => bill(cos(i * 2.3) * 50 * so(t + 0.16, 0.6), -8 + sin(i * 2.3) * 34 * so(t + 0.16, 0.6) + 26 * g * g, i + g * 6)); } } contact(IN, 0, -6, 10); coins(IN, 16, 84); },
  () => { hush(up(0, 0.06, 0.55, 0.84), 82); if (u > IN) gone(0.62, 0.84, () => { const g = so(IN, IN + 0.14); for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + u * 2; P([at(0, -8, an - 0.14, 14), at(0, -8, an, 62 * g), at(0, -8, an + 0.14, 14)], i % 2 ? X.gold : X.orange); } coin(0, -8, 30 * g, 0); }); shock(IN, 0, -8, 60, X.gold); },
);
const bridge = d(
  () => { contact(IN, 0, 8, 10); slabs(IN, 2, 24); chips(IN, 12, -PI / 2, 4, 74, [X.steel, X.brown, X.gold], 14); roll(IN, 0, 8, 86, C[0], C[2]); },
  () => { hush(up(0, 0.06, 0.62, 0.9), 84); gone(0.7, 0.9, () => { const f = si(0, IN), y = -76 * (1 - f), sag = 5 * sin(s(IN, 0.4) * PI); for (const x of [-58, 58]) { R(x - 7, y - 52, 14, 78, X.iron); R(x - 5, y - 52, 4, 78, X.steel); R(x - 10, y - 56, 20, 6, X.red); } const cab = (k) => [-58 + 116 * k, y - 46 + 52 * sin(k * PI) + sag]; swath(cab, 4, 0, 1, X.red, X.gold, X.black, 18); for (let i = 1; i < 10; i++) L(...cab(i / 10), -58 + 11.6 * i, y + 16 + sag, X.bone); R(-72, y + 16 + sag, 144, 8, X.brown); R(-72, y + 16 + sag, 144, 3, X.gold); }); },
);
const waterway = d(
  () => { gone(0.5, 0.7, () => W(-34 + 24 * so(0, IN), 10 - 14 * so(IN, 0.34), 1.3, 1.5 - 2.3 * so(IN - 0.08, IN + 0.08), () => { B(0, 22, 0, -8, 3.6, X.brown); P([[-9, -8], [9, -8], [8, -22], [0, -28], [-8, -22]], X.black); P([[-7, -9], [7, -9], [6, -20], [0, -25], [-6, -20]], X.steel); })); contact(IN, 0, 8, 10); chips(IN, 12, -PI / 2, 2.4, 80, [X.brown, C[1], X.gold], 16); if (u > IN) for (let i = 0; i < 10; i++) { const g = s(IN + i * 0.012, IN + 0.4); if (g > 0 && g < 1) F(1 - g, () => D(-40 + 9 * i, 18 - 56 * sin(g * PI) * (0.5 + h(i)), 3.4, i % 2 ? X.ice : X.blue)); } },
  () => { hush(up(0, 0.06, 0.6, 0.88), 80); gone(0.7, 0.9, () => { const g = so(IN - 0.06, IN + 0.22), x1 = -104 + 200 * g; P([[-104, 14], [x1, 14], [x1 + 8, 29], [-104, 29]], X.blue); for (let i = 0; i < 9; i++) { const x = -100 + i * 22 + ((u * 60) % 22); if (x < x1) E(x, 16, 9, 3, X.ice); } if (u > IN) for (const x of [-30, 28]) column(x, 13, 52 * so(IN, IN + 0.12) * (1 - si(0.5, 0.75)), [X.blue, X.ice, WHITE]); }); },
);
const block = (x, w, H, wall) => { R(x - w / 2 - 2, 26 - H - 2, w + 4, H + 2, X.black); R(x - w / 2, 26 - H, w, H, wall); for (let y = 26 - H + 5; y < 20; y += 10) for (let i = 0; i < 2; i++) R(x - w / 4 - 3 + i * w / 2, y, 5, 5, X.gold); P([[x - w / 2 - 4, 26 - H], [x, 16 - H], [x + w / 2 + 4, 26 - H]], X.red); };
const town = (t0, hs, xs) => xs.forEach((x, i) => { const g = so(t0 + i * 0.025, t0 + 0.14 + i * 0.025); if (g > 0.02) block(x, 18, hs[i] * (g + 0.12 * sin(g * PI)), i % 2 ? C[2] : X.steel); });
const hardhat = (x, y, k) => W(x, y, k, 0, () => { E(0, 0, 17, 13, X.black); E(0, 0, 15, 11, X.gold); R(-20, 0, 40, 6, X.black); R(-19, 1, 38, 4, X.gold); R(-3, -13, 6, 12, X.orange); });
const lloydFin = fin("estate_engineer", 6207, "Cả dãy nhà mọc vọt khỏi mặt đất quanh mục tiêu, tiền vàng phun thành suối",
  () => { hush(up(0, 0.08, 0.68, 0.92), 100); gone(0.78, 0.94, () => { town(0, [44, 72, 92, 66, 40], [-70, -48, -26, 38, 62]); town(0.06, [100, 80, 56], [16, 66, -92]); }); },
  () => { slabs(HIT, 2, 20); contact(HIT, 0, 4, 12); shock(HIT, 0, 16, 80, X.gold, 7); coins(HIT, 24, 118, 6); roll(HIT, 0, 10, 100, C[0], C[2]); F(up(0.3, 0.36, 0.6, 0.72), () => hardhat(0, -50, 1.3)); contact(0.42, 0, -20, 10); burst(0.42, 0, -20, 60, 10, X.gold); coins(0.44, 14, 70, -34); },
);
const lloydStar = ult("estate_engineer", 6208, "Bản vẽ xanh trải giữa trời, đội nón vàng, cả thành Frontera dựng lên rồi đập vỡ nước ào xuống",
  () => { hush(up(0, 0.2, 0.85, 1), 92, -12); F(1 - s(0.92, 1), () => { const g = so(0, 0.4); R(-60 * g, -56, 120 * g, 74 * g, X.blue); for (let i = 0; i < 7; i++) L(-60 * g, -56 + i * 12 * g, 60 * g, -56 + i * 12 * g, X.ice); for (let i = 0; i < 11; i++) L(-60 * g + i * 12 * g, -56, -60 * g + i * 12 * g, -56 + 74 * g, X.ice); const k = s(0.34, 0.8); [[-42, 30], [-18, 46], [6, 58], [30, 36]].forEach(([x, H], i) => { if (k > i * 0.2) { for (const [a, b, c, e] of [[x, 12, x, 12 - H], [x, 12 - H, x + 16, 12 - H], [x + 16, 12 - H, x + 16, 12], [x - 3, 12 - H, x + 8, 2 - H], [x + 8, 2 - H, x + 19, 12 - H]]) B(a, b, c, e, 2.4, WHITE); } }); hardhat(-72, -36 + 4 * sin(u * 12), 1); }); },
  () => { hush(up(0, 0.08, 0.72, 0.94), 108); gone(0.76, 0.94, () => { R(-104, -30, 208, 56, X.iron); for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) R(-104 + i * 24 - (r % 2) * 12, -28 + r * 9, 22, 7, (r + i) % 3 ? X.steel : C[2]); town(0, [96, 108, 84, 100, 90], [-76, -48, 44, 72, -22]); if (u > 0.44) { const f = so(0.44, 0.62); for (const x of [-60, 0, 58]) { P([[x - 8, -30], [x + 8, -30], [x + 26 * f, 26], [x - 26 * f, 26]], X.blue); P([[x - 3, -30], [x + 3, -30], [x + 10 * f, 26], [x - 10 * f, 26]], X.ice); } } }); },
  () => { contact(HIT, 0, 0, 12); shock(HIT, 0, 14, 92, X.gold, 8); coins(HIT, 26, 120, 4); slabs(HIT, 3, 28); contact(0.46, 0, -10, 12); burst(0.46, 0, -10, 90, 14, X.ice, 4); chips(0.46, 22, -PI / 2, 5, 100, [X.ice, X.blue, X.steel, WHITE], 0); roll(0.5, 0, 12, 108, X.blue, X.ice); },
);

// ---- greatest_builder: capsule, radar, motorbike, gravity room, time machine
const radar = d(
  () => { contact(IN, 0, -6, 10); gone(0.6, 0.82, () => { for (const [x, y] of [[-30, -28], [34, -16], [20, 14]]) { if (u > IN) { D(x, y, 8, X.black); D(x, y, 6.4, X.orange); star(x, y, 4, 0, X.red, 5); glint(x + 3, y - 3, 6 + 3 * sin(u * 30), WHITE); } } }); shock(IN, 0, -6, 56, X.leaf); },
  () => { hush(up(0, 0.06, 0.62, 0.9), 84); gone(0.7, 0.9, () => { const g = so(0, 0.12); D(0, -8, 54 * g, X.black); D(0, -8, 50 * g, X.green); for (const r of [16, 32, 48]) O(0, -8, r * g, 2, X.leaf); L(-50 * g, -8, 50 * g, -8, X.leaf); L(0, -58 * g, 0, 42 * g, X.leaf); const an = u * 15; P([[0, -8], at(0, -8, an - 0.8, 50 * g), at(0, -8, an - 0.4, 50 * g), at(0, -8, an, 50 * g)], X.leaf); }); },
);
const bikeShape = (x, y, k) => W(x, y, k, 0, () => { for (const wx of [-18, 18]) { D(wx, 8, 11, X.black); D(wx, 8, 7, X.steel); O(wx, 8, 4, 2, X.iron); } P([[-26, -2], [-12, -12], [4, -10], [12, -18], [24, -6], [14, 4], [-14, 4]], X.black); P([[-23, -2], [-11, -10], [5, -8], [12, -15], [21, -6], [13, 2], [-13, 2]], C[2]); D(8, -3, 5, WHITE); B(12, -16, 8, -24, 3, X.iron); R(-18, -13, 14, 5, X.brown); });
const bike = d(
  () => { const f = si(0, IN), x = -96 + 80 * f, out = si(0.3, 0.6); gone(0.56, 0.7, () => bikeShape(x + 120 * out, 8 - 26 * sin(PI * out), 1.15)); contact(IN, 4, 0, 11); burst(IN, 4, 0, 44, 9, X.gold); chips(IN, 14, 0, 2.4, 84, [X.steel, X.gold, C[2]]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); for (let i = 0; i < 7; i++) L(-104, -30 + i * 9, -104 + 190 * so(0, IN + 0.06), -30 + i * 9, i % 2 ? C[3] : WHITE, 1 - s(0.3, 0.6)); if (u > 0.02) gone(0.44, 0.66, () => { for (let i = 0; i < 6; i++) puff(-90 + i * 14 + 60 * u, 20 - 3 * (i % 2), 6 + i, C[2], C[3]); }); roll(IN, 1, 6, 86, C[0], C[2]); scar(0.04, -96, 30, 4); },
);
const gravity = d(
  () => { contact(IN, 0, 6, 10); cracks(IN, 9, 56); chips(IN, 14, -PI / 2, 4.6, 56, [X.iron, C[2], C[3]], 20); shock(IN, 0, 20, 58, X.pink); for (let i = 0; i < 6; i++) { const x = -44 + i * 17, g = (u * 2.6 + h(i)) % 1; if (u < 0.75 && Math.abs(x) > 16) P([[x - 4, -44 + 58 * g], [x + 4, -44 + 58 * g], [x, -32 + 58 * g]], X.pink); } },
  () => { hush(up(0, 0.06, 0.62, 0.9), 92); gone(0.7, 0.9, () => { const g = so(0, IN); R(-62, -62 - 30 * (1 - g), 124, 10, X.iron); R(-62, -55 - 30 * (1 - g), 124, 3, X.red); for (let i = 0; i < 9; i++) B(-56 + i * 14, -52, -56 + i * 14, 24, 2.4, i % 2 ? C[2] : X.pink); for (let i = 0; i < 4; i++) E(0, -44 + ((u * 2 + i / 4) % 1) * 68, 58, 3, C[3]); E(0, 25, 62 * g, 9, X.wine); }); },
);
const machine = (x, y, k) => W(x, y, k, 0, () => { for (const sx of [-1, 1]) { B(sx * 14, 8, sx * 24, 24, 5, X.black); B(sx * 14, 8, sx * 24, 24, 3, X.steel); E(sx * 24, 24, 7, 3, X.iron); } E(0, 0, 27, 17, X.black); E(0, 0, 24, 14, X.bone); E(0, -14, 19, 16, X.black); E(0, -14, 17, 14, X.ice); E(-6, -19, 5, 4, WHITE); R(-24, -2, 48, 6, X.blue); for (let i = 0; i < 5; i++) D(-16 + i * 8, 1, 2, i === ((u * 20) | 0) % 5 ? X.gold : WHITE); B(0, -30, 0, -38, 2.4, X.iron); D(0, -39, 3, X.red); });
const clockRing = (r, rot) => { O(0, -12, r, 3.4, X.gold); for (let i = 0; i < 12; i++) B(...at(0, -12, rot + i * TAU / 12, r - 6), ...at(0, -12, rot + i * TAU / 12, r + 3), 2, i % 3 ? X.gold : WHITE); };
const bulmaStar = ult("greatest_builder", 6209, "Viên nang bung khói, cỗ máy thời gian hiện ra giữa các vòng đồng hồ rồi đáp thẳng xuống mục tiêu",
  () => { hush(up(0, 0.2, 0.85, 1), 92, -14); F(1 - s(0.9, 1), () => { const f = s(0, 0.34); if (f < 1) W(-70 + 70 * f, 8 - 60 * sin(f * PI * 0.8), 2.2, f * 10, () => { E(0, 0, 11, 6, X.black); E(-4, 0, 6, 4.6, C[2]); E(4, 0, 6, 4.6, X.bone); }); if (f >= 1) { for (let i = 0; i < 9; i++) puff(...at(0, -30, i * 0.7, 30 * so(0.34, 0.6)), 14, X.steel, X.bone); F(s(0.5, 0.7), () => machine(0, -36 + 3 * sin(u * 14), 1.3)); } }); },
  () => { hush(up(0, 0.08, 0.7, 0.94), 108); gone(0.72, 0.92, () => { const g = so(0, 0.3); clockRing(64 * g, u * 6); clockRing(44 * g, -u * 9); O(0, -12, 82 * g, 2, C[2]); for (let i = 0; i < 2; i++) B(0, -12, ...at(0, -12, u * (i ? 22 : 7), (i ? 56 : 34) * g), i ? 3 : 5, WHITE); }); },
  () => { const f = si(0.06, 0.34), back = si(0.56, 0.82); gone(0.74, 0.9, () => machine(0, -104 + 68 * f - 60 * back, 1.5)); if (u < 0.34) for (let i = 0; i < 5; i++) L(-30 + i * 15, -90 + 60 * f, -30 + i * 15, -64 + 64 * f, X.ice); contact(0.34, 0, -4, 12); shock(0.34, 0, 14, 92, X.gold, 8); burst(0.34, 0, -6, 80, 14, X.ice); chips(0.34, 18, -PI / 2, 5.4, 96, [X.gold, X.ice, X.steel], 8); roll(0.34, 0, 10, 100, C[0], C[2]); cracks(0.34, 8, 60); },
);

export const alchemyPictures = {
  alchemist_flame: { oxygen, ignition, pillar: pillarUp },
  nano_murim: { wire: monowire, hack, sande },
  alchemy_princess: { kunai, tiger, lance },
  mecha_pilot: { rise, missiles, spiral: spiralP },
  estate_engineer: { money, bridge, waterway },
  greatest_builder: { radar, bike, gravity },
};
export const alchemistFlameFinish = mustangFin;
export const alchemistFlameStar1 = mustangStar;
export const nanoMurimStar1 = lucyStar;
export const alchemyPrincessFinish = meiFin;
export const alchemyPrincessStar1 = meiStar;
export const mechaPilotFinish = simonFin;
export const estateEngineerFinish = lloydFin;
export const estateEngineerStar1 = lloydStar;
export const greatestBuilderStar1 = bulmaStar;
