// Juuzou, Kurapika, Hisoka and Reze: their own pictures for the blows that only wore shared effects.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, W, F, puff, cracks, star, glint, heart, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, chips, gone, chain, eye, slabs } from "./_lead.js";
import { d, fin, ult, circle, column, knife, shock, burst, fireball } from "./std-d3-kit.js";

// ---- chain_hunter: thrown quinque knives, red stitches, the big scythe
const stitch = (x0, y0, x1, y1, g, n = 8, c = X.red) => { if (g <= 0) return; const x = x0 + (x1 - x0) * g, y = y0 + (y1 - y0) * g, an = Math.atan2(y1 - y0, x1 - x0) + PI / 2; B(x0, y0, x, y, 3.4, X.black); B(x0, y0, x, y, 1.6, c); for (let i = 0; i <= n * g; i++) { const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n; B(...at(px, py, an - 0.5, 7), ...at(px, py, an + PI - 0.5, 7), 3.2, X.black); B(...at(px, py, an - 0.5, 6), ...at(px, py, an + PI - 0.5, 6), 1.4, c); } };
const scythe = (x, y, an, k) => W(x, y, k, an, () => { B(0, 34, 0, -30, 6, X.black); B(0, 34, 0, -30, 3.4, X.brown); P([[-2, -34], [18, -44], [38, -36], [50, -16], [34, -26], [18, -30], [0, -24]], X.black); P([[0, -32], [18, -40], [35, -33], [44, -22], [32, -29], [17, -33], [1, -27]], X.steel); L(2, -32, 18, -39, WHITE); L(18, -39, 34, -33, WHITE); D(0, -30, 4, X.red); for (let i = 0; i < 3; i++) L(-4, 8 + i * 8, 4, 4 + i * 8, X.red); });
const knives = d(
  () => { [-30, -16, -2, 12, 24].forEach((y, i) => { const t = i * 0.022, f = si(t, t + 0.13); if (f < 1) knife(-96 + 88 * f, y * (1 - f) - 6 * f + (i - 2) * 7, ((i - 2) * -0.08), 1.15, X.steel, X.red); else gone(0.56, 0.76, () => knife(-10 + 5 * (i % 3), -6 + (i - 2) * 9, (i - 2) * -0.14, 1.15, X.steel, X.red)); }); contact(IN, -6, -6, 10); chips(IN, 10, 0, 2.6, 70, [X.red, X.steel, WHITE]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); for (let i = 0; i < 5; i++) swath((k) => [-100 + 100 * k, (i - 2) * 16 * (1 - k) - 6], 3, max(0, s(0.18, 0.46)), so(i * 0.02, 0.12 + i * 0.02), X.wine, X.red, X.black, 12); if (u > IN) gone(0.6, 0.82, () => { for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2; P([at(0, -6, an - 0.1, 10), at(0, -6, an, 54 * so(IN, IN + 0.14)), at(0, -6, an + 0.1, 10)], X.wine); } }); },
);
const stitches = d(
  () => { stitch(-34, -34, 30, 18, so(0.04, IN), 8); stitch(30, -38, -32, 16, so(0.12, IN + 0.1), 8); contact(IN, 0, -10, 9); for (let i = 0; i < 2; i++) { const [x, y] = [[-40, -40], [38, -44]][i]; if (u < 0.6) knife(x, y, i ? 2.3 : 0.8, 1.1, X.steel, X.red); } chips(IN + 0.1, 12, -PI / 2, 5, 64, [X.red, X.wine, X.bone]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 84); gone(0.62, 0.84, () => { stitch(-72, 20, 62, -52, so(0.06, IN + 0.04), 12, X.wine); stitch(72, 20, -62, -52, so(0.14, IN + 0.12), 12, X.wine); O(0, -10, 40 * so(IN, IN + 0.2), 4, X.red); }); },
);
const scytheSweep = d(
  () => { const f = so(0.04, IN + 0.06); gone(0.36, 0.56, () => swath((k) => at(8, 2, -2.9 + 3.3 * k, 50), 9, max(0, f - 0.6), f, X.bone, WHITE, X.wine, 18)); contact(IN, 0, -8, 11); scar(IN, -40, 40, 4); chips(IN, 14, -0.3, 2.4, 86, [X.red, X.steel, WHITE]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 88); const f = so(0.02, IN + 0.1); gone(0.6, 0.82, () => scythe(-46 + 30 * f, -6, -1.3 + 2.4 * f, 1.5)); },
);
const juuzouFin = fin("chain_hunter", 6221, "Lưỡi hái 13 Jason khổng lồ quét vòng cung đỏ, dao khâu thành chữ X rồi đứt chỉ",
  () => { hush(up(0, 0.08, 0.66, 0.92), 100); const f = so(0.04, 0.34); gone(0.62, 0.82, () => { swath((k) => at(0, -6, -3.3 + 4.6 * k, 66), 15, max(0, f - 0.7), f, X.wine, X.red, X.black, 26); scythe(cos(-3.3 + 4.6 * f) * 34, -6 + sin(-3.3 + 4.6 * f) * 34, -3.3 + 4.6 * f + PI / 2, 1.5); }); },
  () => { contact(HIT, 0, -8, 12); gone(0.6, 0.8, () => { stitch(-44, -40, 40, 22, so(HIT, 0.36), 10); stitch(44, -40, -40, 22, so(0.26, 0.45), 10); }); contact(0.45, 0, -8, 12); burst(0.45, 0, -8, 66, 12, X.red); chips(0.45, 20, -PI / 2, 5.4, 96, [X.red, X.wine, X.steel, WHITE]); roll(0.45, 0, 7, 80, C[0], C[2]); for (let i = 0; i < 4; i++) { const t = 0.5 + i * 0.05, g = s(t, t + 0.34); if (g > 0 && g < 1) knife(-42 + 28 * i, -40 + 62 * g * g, PI / 2 + g * 2, 0.9, X.steel, X.red); } },
);
const juuzouStar = ult("chain_hunter", 6222, "Dao xòe thành quạt quanh tử thần nhỏ, lưỡi hái khổng lồ bổ xuống, chỉ đỏ khâu cả đấu trường",
  () => { hush(up(0, 0.2, 0.85, 1), 92, -16); F(1 - s(0.9, 1), () => { for (let i = 0; i < 11; i++) { const t = i * 0.05, g = so(t, t + 0.1), an = -PI + i * PI / 10; if (g > 0) knife(-28 + cos(an) * 46 * g, -8 + sin(an) * 46 * g + 2 * sin(u * 20 + i), an, 1.3, X.steel, X.red); } F(s(0.5, 0.64), () => { eye(-28, -10, 14, 1, X.red); }); if (u > 0.6) stitch(-64, 14, 10, 14, so(0.6, 0.85), 9); }); },
  () => { hush(up(0, 0.08, 0.72, 0.94), 108); gone(0.76, 0.94, () => { const f = si(0.06, HIT + 0.04); scythe(-52 + 26 * f, -26, -1.5 + 2.5 * f, 2.1); swath((k) => at(2, -8, -3.1 + 3.6 * k, 76), 17, max(0, s(0.3, 0.6)), so(0.06, HIT + 0.08), X.red, WHITE, X.black, 28); for (let i = 0; i < 6; i++) stitch(i % 2 ? 112 : -112, -56 + i * 14, i % 2 ? -10 : 10, -8, so(0.34 + i * 0.02, 0.5 + i * 0.02), 9, X.wine); }); },
  () => { contact(HIT, 0, -8, 13); shock(HIT, 0, -8, 70, X.red, 7); contact(0.52, 0, -8, 13); burst(0.52, 0, -8, 96, 18, X.red, 4); chips(0.52, 24, 0, 6.3, 108, [X.red, X.wine, X.steel, WHITE]); cracks(HIT, 8, 62); roll(HIT, 0, 10, 100, C[0], C[2]); for (let i = 0; i < 8; i++) { const t = 0.54 + i * 0.015, g = s(t, t + 0.3); if (g > 0 && g < 1) knife(-70 + 20 * i, -60 + 80 * g * g, PI / 2, 1, X.steel, X.red); } },
);

// ---- hunters_chain: five chains, a ring on each finger
const hand = (x, y, k) => W(x, y, k, 0, () => { B(-22, 8, -6, 2, 12, X.black); B(-22, 8, -6, 2, 8, C[2]); D(0, 0, 9, X.black); D(0, 0, 7, X.skin); for (let i = 0; i < 4; i++) { B(2, -6 + i * 4, 15, -10 + i * 6, 4.4, X.black); B(2, -6 + i * 4, 15, -10 + i * 6, 2.4, X.skin); O(8, -8 + i * 5, 2, 1.4, X.gold); } });
const spike = (x, y, an) => W(x, y, 1, an, () => { P([[14, 0], [0, -7], [-5, 0], [0, 7]], X.black); P([[11, 0], [0, -4.6], [-3, 0], [0, 4.6]], X.steel); L(0, -2, 9, 0, WHITE); });
const lash = (x0, y0, x1, y1, g, sag = 0, r = 4) => { if (g <= 0.04) return; const x = x0 + (x1 - x0) * g, y = y0 + (y1 - y0) * g; if (sag) { const mx = (x0 + x) / 2, my = (y0 + y) / 2 + sag; chain(x0, y0, mx, my, r); chain(mx, my, x, y, r); } else chain(x0, y0, x, y, r); spike(x, y, Math.atan2(y - y0 - sag, x - x0)); };
const wrap = (g, turns = 3, rx = 34, y0 = 18) => { const n = Math.round(turns * 16 * g); for (let i = 0; i < n; i++) { const an = i * TAU / 16, y = y0 - i * 0.95; if (sin(an) > -0.15) { if (i % 2) O(cos(an) * rx, y + sin(an) * 7, 3.6, 2, X.steel); else D(cos(an) * rx, y + sin(an) * 7, 2.6, X.iron); } } };
const wrapBack = (g, turns = 3, rx = 34, y0 = 18) => { const n = Math.round(turns * 16 * g); for (let i = 0; i < n; i++) { const an = i * TAU / 16; if (sin(an) <= -0.15) D(cos(an) * rx, y0 - i * 0.95 + sin(an) * 7, 2.4, X.iron); } };
const jail = d(
  () => { lash(-70, 0, -30, 14, so(0, 0.1), 16); gone(0.68, 0.88, () => wrap(so(0.04, IN + 0.12), 3, 34 - 7 * so(IN + 0.1, 0.45))); contact(IN + 0.12, 0, -8, 9); chips(IN + 0.12, 10, 0, 6.2, 60, [X.gold, X.steel, WHITE]); },
  () => { hush(up(0, 0.06, 0.62, 0.9), 86); gone(0.68, 0.88, () => { hand(-72, 0, 1.2); wrapBack(so(0.04, IN + 0.12), 3, 34); O(0, -6, 48 * so(IN, IN + 0.16), 4, X.gold); for (let i = 0; i < 10; i++) L(...at(0, -6, i * TAU / 10 + u, 52), ...at(0, -6, i * TAU / 10 + u, 64), C[3]); }); },
);
const pendulum = (x, y, an, len) => { const [bx, by] = at(x, y, PI / 2 + an, len); chain(x, y, bx, by, 3); P([[bx - 7, by], [bx, by - 8], [bx + 7, by], [bx, by + 15]], X.black); P([[bx - 5, by], [bx, by - 6], [bx + 5, by], [bx, by + 12]], X.gold); D(bx - 2, by - 2, 1.6, WHITE); return [bx, by]; };
const dowsing = d(
  () => { const an = 1.2 * cos(u * 17) * (1 - s(0.1, IN + 0.1)); gone(0.6, 0.8, () => pendulum(0, -62, an, 44)); contact(IN, 0, -4, 10); shock(IN, 0, -4, 44, X.gold); shock(IN + 0.08, 0, -4, 66, X.gold, 3); chips(IN, 10, -PI / 2, 4, 66, [X.gold, X.bone]); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 80); gone(0.68, 0.88, () => { circle(0, 24, 58 * so(0, IN), u * 3, X.gold, 6); for (let i = 0; i < 3; i++) swath((k) => at(0, -62, PI / 2 - 1.2 + 2.4 * k, 30 + i * 12), 4 - i, 0, so(0, IN), X.gold, WHITE, C[1], 10); }); },
);
const emperor = d(
  () => { contact(IN, 0, -6, 10); for (let i = 0; i < 5; i++) { const an = -PI + i * PI / 4; lash(cos(an) * 74, -8 + sin(an) * 54, cos(an) * 24, -8 + sin(an) * 18, so(i * 0.02, IN) * (1 - si(0.55, 0.75)), 0, 3.4); } chips(IN, 12, -PI / 2, 6, 68, [X.red, X.gold, WHITE]); },
  () => { hush(up(0, 0.06, 0.62, 0.9), 94); gone(0.68, 0.88, () => { eye(0, -52, 26, so(0, 0.14), X.red); if (u > IN - 0.05) for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + u * 1.4; P([at(0, -8, an - 0.09, 18), at(0, -8, an, 60 * so(IN - 0.05, IN + 0.12)), at(0, -8, an + 0.09, 18)], i % 2 ? X.wine : X.red); } }); },
);
const cage = (g, ht = 66) => { for (let i = 0; i < 7; i++) { const x = -42 + i * 14, k = so(i * 0.015 + 0.1, i * 0.015 + 0.24) * g; if (k > 0) chain(x, 26, x * (1 - 0.3 * k), 26 - ht * k, 3.6); } };
const kuraFin = fin("hunters_chain", 6223, "Năm dây xích phóng từ năm ngón, quấn chặt thành lồng xích rồi cọc xử tội đâm xuống",
  () => { hush(up(0, 0.08, 0.68, 0.92), 100); gone(0.74, 0.92, () => { hand(-78, -4, 1.4); wrapBack(so(0.2, 0.4), 4, 40); cage(0.9, 74); circle(0, 24, 60 * so(0, 0.14), u * 3, X.gold); }); },
  () => { for (let i = 0; i < 5; i++) lash(-60, -8 + i * 3, [-30, -26, -34, -22, -30][i], -46 + i * 16, so(i * 0.015, HIT) * (1 - s(0.5, 0.62)), (i - 2) * 9); gone(0.74, 0.92, () => wrap(so(0.2, 0.4), 4, 40 - 9 * so(0.42, 0.52))); contact(HIT, -20, -8, 10); const f = si(0.4, 0.52); if (u > 0.4) gone(0.7, 0.86, () => { chain(0, -96, 0, -74 + 56 * f, 4); spike(0, -66 + 56 * f, PI / 2); }); contact(0.52, 0, -10, 13); burst(0.52, 0, -10, 70, 12, X.gold); chips(0.52, 18, -PI / 2, 5.4, 92, [X.gold, X.steel, X.red]); },
);
const kuraStar = ult("hunters_chain", 6224, "Mắt đỏ rực mở, năm xích buông từ tay, xích khắp bốn phía trói mục tiêu trong lồng phán quyết",
  () => { hush(up(0, 0.2, 0.85, 1), 96, -16); F(1 - s(0.92, 1), () => { eye(10, -38, 30, so(0.3, 0.55), X.red); hand(-52, -10, 1.7); for (let i = 0; i < 5; i++) { const g = so(i * 0.06, 0.4 + i * 0.06), sw = 8 * sin(u * 9 + i) * g; chain(-40 + i * 5, -16 + i * 6, -32 + i * 16 + sw, -16 + i * 6 + 36 * g, 3); spike(-32 + i * 16 + sw, -12 + i * 6 + 36 * g, PI / 2); } }); },
  () => { hush(up(0, 0.08, 0.74, 0.95), 110); gone(0.78, 0.95, () => { eye(0, -56, 40, so(0, 0.16), X.red); for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.3; lash(cos(an) * 120, -8 + sin(an) * 70, cos(an) * 30, -8 + sin(an) * 22, so(0.02 + i * 0.012, HIT + i * 0.012), 0, 4.4); } wrapBack(so(0.28, 0.5), 4, 44); cage(so(0.24, 0.4), 70); }); },
  () => { contact(HIT, 0, -8, 12); gone(0.78, 0.94, () => wrap(so(0.28, 0.5), 4, 44 - 12 * so(0.54, 0.62))); contact(0.62, 0, -8, 14); burst(0.62, 0, -8, 96, 18, X.gold, 4); shock(0.62, 0, -8, 92, X.red, 8); chips(0.62, 22, 0, 6.3, 110, [X.gold, X.steel, X.red, WHITE]); roll(0.62, 0, 10, 100, C[0], C[2]); },
);

// ---- card_magician: cards, suits and the elastic pink aura
const suit = (x, y, r, i) => { const c = i % 2 ? X.black : X.red; if (i % 4 === 0) heart(x, y, r, c); else if (i % 4 === 2) P([[x, y - r * 1.3], [x + r, y], [x, y + r * 1.3], [x - r, y]], c); else { if (i % 4 === 1) { P([[x, y - r * 1.3], [x + r * 1.1, y + r * 0.3], [x - r * 1.1, y + r * 0.3]], c); D(x - r * 0.55, y + r * 0.3, r * 0.6, c); D(x + r * 0.55, y + r * 0.3, r * 0.6, c); } else { D(x, y - r * 0.6, r * 0.62, c); D(x - r * 0.6, y + r * 0.3, r * 0.62, c); D(x + r * 0.6, y + r * 0.3, r * 0.62, c); } B(x, y, x, y + r * 1.3, r * 0.4, c); } };
const card = (x, y, k, rot, i, flip = 1) => W(x, y, k, rot, () => { const w = 10 * Math.max(0.25, Math.abs(flip)); R(-w - 2, -16, w * 2 + 4, 32, X.black); R(-w, -14, w * 2, 28, WHITE); if (w > 5) { suit(0, 0, 5, i); D(-w + 3, -10, 1.6, i % 2 ? X.black : X.red); D(w - 3, 10, 1.6, i % 2 ? X.black : X.red); } });
const gum = (f, w, to = 1, from = 0) => swath(f, w, from, to, X.pink, WHITE, X.wine, 18);
const texture = d(
  () => { const g = so(0, IN); gone(0.62, 0.82, () => { for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + u * 4, r = 76 - 44 * g; card(cos(an) * r, -8 + sin(an) * r * 0.7, 0.85, an + PI / 2, i, cos(u * 14 + i)); } }); contact(IN, 0, -8, 11); thrown(IN, 16, 0, 6.3, 80, (x, y, i) => suit(x, y, 4, i), { y: -8 }); },
  () => { hush(up(0, 0.06, 0.55, 0.84), 88); if (u > IN - 0.06) gone(0.62, 0.84, () => { const g = so(IN - 0.06, IN + 0.1); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) R(-48 + i * 16, -48 + j * 16, 16 * g, 16 * g, C[2]); O(0, -8, 56 * g, 4, X.pink); }); },
);
const joker = d(
  () => { const g = so(0, 0.12); gone(0.56, 0.78, () => { for (let i = 0; i < 3; i++) { const t = IN + i * 0.07, f = so(t - 0.14, t); if (f > 0) card([-34, 34, 0][i] * (1 + 1.6 * (1 - f)), [-28, -16, -44][i], 1.15, [-0.5, 0.5, 0][i] + (1 - f) * 8, i * 2); } }); contact(IN, 0, -8, 9); for (let i = 0; i < 2; i++) { const t = IN + i * 0.14, k = so(t, t + 0.08); if (k > 0) gone(t + 0.14, t + 0.26, () => swath((q) => [(i ? 1 : -1) * (38 - 76 * q), -36 + 52 * q], 5, 0, k, WHITE, WHITE, X.pink, 12)); } thrown(IN, 12, -PI / 2, 5, 66, (x, y, i) => suit(x, y, 3.4, i), { y: -10 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.66, 0.86, () => { const g = so(0, IN); card(0, -10 - 8 * g, 3 * g, 0.12 * sin(u * 12), 0, 1); star(0, -58, 9 * g, u * 6, X.gold, 6); }); },
);
const snap = d(
  () => { const stretch = so(0, IN - 0.02), rel = si(IN - 0.02, IN + 0.04); gone(0.45, 0.65, () => { const x = -70 - 16 * stretch + 80 * rel; gum((k) => [x * (1 - k), -6 + 6 * sin(k * PI) * sin(u * 40) * (1 - rel)], 8 - 4 * stretch * (1 - rel)); D(x, -6, 8, X.wine); D(x, -6, 6, X.pink); }); contact(IN + 0.02, 0, -6, 12); burst(IN + 0.02, 0, -6, 56, 12, X.pink); chips(IN + 0.02, 14, 0, 2.2, 90, [X.pink, WHITE, X.wine]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); if (u > IN) gone(0.62, 0.84, () => { for (let i = 0; i < 9; i++) { const an = i * TAU / 9, r = 56 * so(IN, IN + 0.12); gum((k) => at(0, -6, an + 0.3 * sin(k * 6), 16 + r * k), 4); } }); shock(IN + 0.02, 0, -6, 66, X.pink, 7); },
);
const cardHouse = (g, fall) => { for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) { const x = (i - (3 - row) / 2) * 30, y = 14 - row * 28, k = so(row * 0.06 + i * 0.01, row * 0.06 + 0.1 + i * 0.01) * g; if (k > 0.02) card(x + x * fall * 1.4, y - 30 * (1 - k) + 40 * fall * fall, 0.9 * k, fall * (i - 1.5) * 3, row + i); } };
const hisoFin = fin("card_magician", 6225, "Tháp bài dựng quanh con mồi, kẹo cao su hồng kéo giật làm cả tháp đổ ập vào giữa",
  () => { hush(up(0, 0.08, 0.66, 0.92), 100); gone(0.7, 0.9, () => cardHouse(1, si(0.5, 0.8))); if (u > 0.3) gone(0.6, 0.78, () => { for (let i = 0; i < 7; i++) { const an = i * TAU / 7; gum((k) => [cos(an) * 90 * k, -8 + sin(an) * 56 * k], 3.4, 1 - si(0.3, 0.48), 0); } }); },
  () => { contact(HIT, 0, -8, 10); thrown(HIT, 12, 0, 6.3, 70, (x, y, i) => suit(x, y, 4, i), { y: -8 }); contact(0.5, 0, -8, 13); burst(0.5, 0, -8, 70, 14, X.pink); gone(0.72, 0.88, () => { if (u > 0.5) card(0, -62 - 10 * so(0.5, 0.6), 1.5, 0.1, 0); }); chips(0.5, 20, -PI / 2, 5.6, 96, [X.pink, WHITE, X.red]); roll(0.5, 0, 7, 82, C[0], C[2]); scar(0.5, -48, 48, 4); },
);
const hisoStar = ult("card_magician", 6226, "Một lá Joker lật giữa trời, tơ hồng bám khắp đấu trường rồi giật hàng loạt lá bài khổng lồ lao vào mục tiêu",
  () => { hush(up(0, 0.2, 0.85, 1), 92, -16); F(1 - s(0.9, 1), () => { card(-26, -14, 2.8 * so(0, 0.3), 0, 0, cos(so(0.3, 0.6) * PI)); for (let i = 0; i < 6; i++) { const g = so(0.4 + i * 0.04, 0.8), an = -PI / 2 + (i - 2.5) * 0.5; gum((k) => at(-26, -14, an, 80 * k * g), 3); D(...at(-26, -14, an, 80 * g), 4 * g, X.pink); } }); },
  () => { hush(up(0, 0.08, 0.72, 0.94), 108); gone(0.66, 0.82, () => { for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, f = si(0.12 + i * 0.022, 0.34 + i * 0.022), r = 92 * (1 - 0.75 * f); gum((k) => [cos(an) * 116 * k, -8 + sin(an) * 66 * k], 3.6, 1 - 0.75 * f); card(cos(an) * r, -8 + sin(an) * r * 0.62, 1.8, an + PI / 2 + f * 3, i); } }); gone(0.82, 0.96, () => { const g = so(0.55, 0.66); if (g > 0) for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + u; P([at(0, -10, an - 0.12, 8), at(0, -10, an, 90 * g), at(0, -10, an + 0.12, 8)], i % 2 ? X.pink : X.wine); } }); },
  () => { contact(HIT, 0, -8, 9); contact(0.55, 0, -8, 15); burst(0.55, 0, -8, 98, 18, X.pink, 4); thrown(0.55, 26, 0, 6.3, 108, (x, y, i) => (i % 3 ? suit(x, y, 4.6, i) : card(x, y, 0.6, i + u * 9, i)), { y: -10 }); shock(0.55, 0, -8, 92, X.pink, 8); roll(0.55, 0, 10, 100, C[0], C[2]); cracks(0.55, 7, 56); },
);

// ---- bomb_devil: the pin, the carpet, the jet (the blasts, never the body)
const pin = (x, y, k, rot) => W(x, y, k, rot, () => { O(0, 0, 9, 4.4, X.black); O(0, 0, 9, 2.4, X.steel); B(8, 2, 17, 6, 3.4, X.black); B(8, 2, 17, 6, 1.6, X.steel); R(15, 2, 5, 8, X.iron); });
const bombShape = (x, y, k, rot) => W(x, y, k, rot, () => { D(0, 0, 16, X.black); D(0, 0, 13, X.iron); D(-4, -5, 4, X.steel); R(-6, -21, 12, 8, X.black); R(-4, -20, 8, 6, X.steel); P([[-10, 12], [-18, 24], [0, 16], [18, 24], [10, 12]], X.red); B(0, -20, 6, -28, 2.4, X.bone); star(7, -30, 6 + 3 * sin(u * 40), u * 12, X.gold, 6); });
const smoke = (x, y, r, t0) => { const g = so(t0, t0 + 0.3); if (g > 0) F(1 - s(t0 + 0.2, t0 + 0.5), () => { for (let i = 0; i < 6; i++) puff(x + cos(i) * r * g, y + sin(i) * r * 0.6 * g - 8 * g, r * 0.5, C[1], C[2]); }); };
const boom = (x, y, r, t0, hold = 0.2) => { if (u > t0 && u < t0 + hold) fireball(x, y, r * so(t0, t0 + 0.07) * (1 - si(t0 + hold * 0.6, t0 + hold)), u * 7); smoke(x, y, r, t0 + 0.08); };
const pinPull = d(
  () => { const f = so(0, IN - 0.02); gone(0.5, 0.72, () => pin(-18 - 56 * f, -30 - 10 * f, 1.5, -f * 2)); contact(IN, 0, -6, 13); boom(0, -8, 27, IN, 0.26); chips(IN, 14, -PI / 2, 5.4, 82, [X.orange, X.gold, X.steel]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); if (u < IN) { L(-70, -38, 0, -8, X.bone); star(-70 * (1 - so(0, IN)), -38 + 30 * so(0, IN), 7, u * 20, X.gold, 6); } shock(IN, 0, -8, 60, X.gold, 7); burst(IN, 0, -8, 70, 14, X.orange); },
);
const carpet = d(
  () => { for (let i = 0; i < 5; i++) { const x = -68 + i * 34, t = 0.03 + i * 0.035; const f = si(t - 0.02, t + 0.1); if (f > 0 && f < 1) bombShape(x - 12 * (1 - f), -70 + 84 * f, 0.55, 0.4); boom(x, 14 - (i === 2 ? 14 : 0), i === 2 ? 20 : 15, t + 0.1); } contact(IN, 0, 2, 11); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 84); for (let i = 0; i < 5; i++) { const x = -68 + i * 34, t = 0.13 + i * 0.035; if (u > t) gone(t + 0.2, t + 0.4, () => column(x, 11, (i === 2 ? 66 : 42) * so(t, t + 0.1), [X.wine, X.orange, X.gold])); } scar(0.12, -80, 80, 4); },
);
const jet = d(
  () => { const f = si(0, IN); gone(0.4, 0.55, () => { const x = -96 + 92 * f; bombShape(x, -6, 0.85, PI / 2); }); contact(IN, 0, -6, 12); boom(4, -6, 20, IN, 0.22); chips(IN, 14, 0, 1.6, 96, [X.orange, X.gold, WHITE]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.46, 0.66, () => { const f = si(0, IN); swath((k) => [-108 + (112 * f) * k, -6 + 3 * sin(k * 20 - u * 40)], 13, 0, 1, X.orange, X.gold, X.wine, 18); for (let i = 0; i < 5; i++) boom(-92 + i * 22, -6 + (i % 2 ? 9 : -9), 8, i * 0.035, 0.18); }); shock(IN, 0, -6, 64, X.orange, 7); },
);
const mushroom = (g, k = 1) => { if (g <= 0.02) return; const H = 74 * g * k; for (const [c, q] of [[X.wine, 1], [X.orange, 0.74], [X.gold, 0.46], [WHITE, 0.18]]) { P([[-20 * q * k, 26], [-9 * q * k, 26 - H * 0.6], [-14 * q * k, 26 - H], [14 * q * k, 26 - H], [9 * q * k, 26 - H * 0.6], [20 * q * k, 26]], c); for (const [dx, dy, r] of [[0, -8, 26], [-24, 2, 19], [24, 2, 19], [-12, -16, 18], [13, -15, 18]]) D(dx * g * k, 26 - H + dy * g * k, r * q * g * k, c); } };
const rezeFin = fin("bomb_devil", 6227, "Chốt lựu đạn bật, quả bom lớn rơi thẳng xuống và nổ thành đám mây hình nấm",
  () => { hush(up(0, 0.08, 0.7, 0.94), 104); gone(0.72, 0.92, () => mushroom(so(0.3, 0.5))); gone(0.6, 0.76, () => E(0, 25, 90 * so(0.3, 0.5), 9, X.orange)); },
  () => { const f = si(0.02, 0.28); if (f < 1) { bombShape(0, -86 + 82 * f, 1.3, PI); pin(-22 - 26 * f, -64 - 8 * f, 1, -f * 3); } contact(0.3, 0, -8, 16); shock(0.3, 0, -8, 90, X.gold, 9); burst(0.3, 0, -8, 82, 16, X.orange, 4); chips(0.3, 22, -PI / 2, 5.6, 104, [X.orange, X.gold, X.black]); roll(0.3, 0, 10, 96, C[0], C[2]); cracks(0.3, 8, 64); },
);
const rezeStar = ult("bomb_devil", 6228, "Cô kéo chốt ở cổ tay, mưa bom trút xuống từng quả rồi một vụ nổ lớn nuốt đấu trường",
  () => { hush(up(0, 0.2, 0.85, 1), 92, -16); const f = so(0.4, 0.66); F(1 - s(0.9, 1), () => { pin(-34 - 34 * f, -24 - 14 * f, 2.6, -f * 2.4); if (u > 0.55) for (let i = 0; i < 8; i++) glint(-34 + 34 * cos(i + u * 6), -24 + 30 * sin(i * 1.7 + u * 5), 5, X.gold); }); },
  () => { hush(up(0, 0.08, 0.72, 0.94), 110); gone(0.74, 0.94, () => { mushroom(so(0.46, 0.64), 1.35); for (const x of [-78, 74]) mushroom(so(0.2 + (x > 0 ? 0.06 : 0), 0.36 + (x > 0 ? 0.06 : 0)) * (1 - s(0.5, 0.7)), 0.8); }); },
  () => { for (let i = 0; i < 9; i++) { const t = i * 0.035, f = si(t, t + 0.16), x = -84 + ((i * 0.618) % 1) * 170; if (f > 0 && f < 1) bombShape(x - 20 * (1 - f), -96 + 112 * f, 0.6, PI + 0.2); boom(x, 14, 13, t + 0.16, 0.14); } contact(0.46, 0, -10, 18); shock(0.46, 0, -10, 100, X.gold, 10); burst(0.46, 0, -10, 98, 18, X.orange, 4); chips(0.46, 26, -PI / 2, 6, 112, [X.orange, X.gold, X.black, WHITE]); roll(0.46, 0, 12, 108, C[0], X.orange); cracks(0.46, 9, 70); },
);

export const hunterPictures = {
  chain_hunter: { knives, stitches, scythe: scytheSweep },
  hunters_chain: { jail, dowsing, emperor },
  card_magician: { texture, joker, snap },
  bomb_devil: { pinPull, carpet, jet },
};
export const chainHunterFinish = juuzouFin;
export const chainHunterStar1 = juuzouStar;
export const huntersChainFinish = kuraFin;
export const huntersChainStar1 = kuraStar;
export const cardMagicianFinish = hisoFin;
export const cardMagicianStar1 = hisoStar;
export const bombDevilFinish = rezeFin;
export const bombDevilStar1 = rezeStar;
