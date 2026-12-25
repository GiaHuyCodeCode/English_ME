// Batch 5, part one — Cu Chulainn, Rak, Motoyasu, Ippo and Thorkell: their own pictures for the blows that only wore shared effects.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, W, F, star, glint, beast, fist, cracks, sin, cos, PI, min, max, abs, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, chips, gone } from "./_lead.js";
import { d, fin, ult, circle, column, shock, burst } from "./std-d3-kit.js";

/** A polearm ending at (x, y), pointing along an. */
const lance = (x, y, an, k, head, shaft, barbs = 0) => W(x, y, k, an, () => {
  B(-62, 0, -14, 0, 6.4, X.black); B(-62, 0, -14, 0, 3.6, shaft);
  P([[2, 0], [-12, -9], [-22, 0], [-12, 9]], X.black); P([[0, 0], [-12, -6.5], [-19, 0], [-12, 6.5]], head); L(-17, -1, -3, -1, WHITE);
  for (let i = 0; i < barbs; i++) for (const q of [-1, 1]) P([[-16 - i * 9, q * 2], [-28 - i * 9, q * 11], [-22 - i * 9, q * 1]], head);
});
/** Hooked spikes blooming outwards from the wound. */
const thornBurst = (t0, n, r, c, rim, rot = 0) => { const g = so(t0, t0 + 0.14); if (g <= 0) return; for (let i = 0; i < n; i++) { const an = rot + i * TAU / n, R1 = r * g * (0.65 + 0.35 * h(i + 4)); P([at(0, -6, an - 0.16, 8), at(0, -6, an + 0.05, R1), at(0, -6, an + 0.16, 8)], rim); B(...at(0, -6, an, 10), ...at(0, -6, an + 0.05, R1 * 0.92), 2, c); B(...at(0, -6, an + 0.04, R1 * 0.62), ...at(0, -6, an + 0.34, R1 * 0.78), 2.6, c); } };

// ---- tower_climber: the red spear and the runes
const sweep = d(
  () => { const f = so(0.02, IN + 0.08); gone(0.55, 0.75, () => lance(cos(-3 + 3.6 * f) * 52, -6 + sin(-3 + 3.6 * f) * 34, -3 + 3.6 * f, 1.1, X.red, X.wine)); contact(IN, 0, -8, 11); chips(IN, 14, 0, 2.6, 82, [X.red, X.blue, WHITE]); },
  () => { hush(up(0, 0.06, 0.56, 0.84), 84); gone(0.6, 0.82, () => { swath((k) => [cos(-3.3 + 4.4 * k) * 68, -6 + sin(-3.3 + 4.4 * k) * 42], 11, max(0, s(0.2, 0.55)), so(0.02, IN + 0.08), X.red, WHITE, X.wine, 24); swath((k) => [cos(-0.1 + 4 * k) * 52, -2 + sin(-0.1 + 4 * k) * 30], 6, max(0, s(0.3, 0.64)), so(0.14, 0.44), X.blue, X.ice, C[0], 20); }); },
);
const rune = (x, y, k, i) => W(x, y, k, 0, () => { P([[-9, -11], [8, -13], [11, 9], [-8, 12]], X.black); P([[-7, -9], [6, -11], [9, 7], [-6, 10]], X.iron); const g = [[[-3, -6, -3, 7], [-3, -6, 4, -2], [-3, -1, 4, 3]], [[0, -7, 0, 7], [0, -7, 5, -3], [0, 0, -5, 4]], [[-4, -6, 4, 6], [4, -6, -4, 6], [0, -8, 0, 8]]][i % 3]; for (const q of g) { B(...q, 2.6, X.ice); L(...q, WHITE); } });
const runes = d(
  () => { for (let i = 0; i < 3; i++) { const t = IN - 0.06 + i * 0.06, f = si(t - 0.14, t), x = [-40, 42, 0][i], y = [4, -2, -44][i]; if (f > 0) gone(0.68, 0.84, () => rune(x * (1 + 0.4 * (1 - f)), y - 56 * (1 - f), 1.5, i)); } contact(IN + 0.06, 0, -8, 10); burst(IN + 0.06, 0, -8, 56, 10, X.ice); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 84); gone(0.66, 0.86, () => { circle(0, 24, 60 * so(0, IN), u * 4, X.blue, 6); if (u > IN) for (const [a0, a1] of [[[-40, 4], [42, -2]], [[42, -2], [0, -44]], [[0, -44], [-40, 4]]]) { B(...a0, ...a1, 5 * (1 - s(IN, 0.7)) + 1, X.blue); L(...a0, ...a1, X.ice); } }); },
);
const hound = d(
  () => { const snap = so(0.05, IN + 0.02); gone(0.5, 0.72, () => { W(-4, -30 + 8 * snap, 1, 0.5 * snap, () => beast(-26, -4, 17, 1, 1 - snap, true)); for (let i = 0; i < 5; i++) { const x = -20 + i * 10; P([[x - 4, -30 + 22 * snap], [x, -18 + 22 * snap], [x + 4, -30 + 22 * snap]], X.bone); P([[x - 4, 14 - 14 * snap], [x, 2 - 14 * snap], [x + 4, 14 - 14 * snap]], X.bone); } }); contact(IN, 0, -8, 12); chips(IN, 14, -PI / 2, 5, 74, [X.blue, X.ice, X.red]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 88); gone(0.6, 0.82, () => { const g = so(0, IN); W(-48, -14 - 6 * g, 1.9 * g, 0, () => beast(0, 0, 20, 1, 0.6 * (1 - si(IN, IN + 0.1)), true)); if (u > IN) for (let i = 0; i < 3; i++) swath((k) => [-30 + 62 * k + i * 6, -40 + i * 12 + 50 * k], 4.6, 0, so(IN + i * 0.03, IN + 0.1 + i * 0.03), X.blue, WHITE, C[0], 12); }); },
);
const pierce = d(
  () => { for (let i = 0; i < 4; i++) { const t = 0.08 + i * 0.09, f = so(t, t + 0.07), y = [-22, 4, -34, -8][i]; if (f > 0 && u < t + 0.2) { lance(-58 + 70 * f, y * (1 - 0.6 * f), -y / 200, 1, X.red, X.wine); contact(t + 0.07, 8, y * 0.4, 7); } } chips(IN + 0.14, 14, 0, 1.6, 88, [X.red, WHITE]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 84); for (let i = 0; i < 4; i++) { const t = 0.08 + i * 0.09, g = s(t, t + 0.3), y = [-30, -2, -46, -14][i]; if (g > 0 && g < 1) swath((k) => [-96 + 176 * k, y + 8 * k], 4.6, max(0, g * 1.6 - 0.6), min(1, g * 2), X.wine, X.red, C[0], 10); } thornBurst(IN + 0.16, 8, 46, X.red, X.wine); },
);
const climbFin = fin("tower_climber", 6301, "Cây thương đỏ xuyên tới, gai móc nở bung từ vết đâm và chỉ đỏ đan khắp bốn phía",
  () => { hush(up(0, 0.08, 0.68, 0.94), 106); gone(0.72, 0.92, () => { circle(0, 24, 64 * so(0, HIT), -u * 4, X.wine, 5); thornBurst(HIT + 0.08, 14, 80, X.red, X.wine, 0.2); }); },
  () => { const f = si(0.02, HIT); gone(0.6, 0.8, () => lance(-70 + 92 * f, -30 + 26 * f, 0.34, 2, X.red, X.wine, 2)); contact(HIT, 0, -8, 14); burst(HIT, 0, -8, 74, 14, X.red, 4); shock(HIT + 0.04, 0, -8, 76, X.red, 7); chips(HIT, 22, 0, 6.3, 104, [X.red, X.wine, X.black, WHITE]); roll(HIT, 0, 9, 90, C[0], C[2]); cracks(HIT, 8, 60); },
);
const climbStar = ult("tower_climber", 6302, "Vòng rune cháy dưới chân, cây thương đỏ tụ ma lực rồi lao từ trời xuống, vỡ thành mưa gai",
  () => { hush(up(0, 0.2, 0.85, 1), 92, -16); F(1 - s(0.9, 1), () => { const g = so(0, 0.3); G(-20, -24, 40 * g, X.red, 0.7); lance(14, -46 + 16 * (1 - g), -0.5, 2.3 * g, X.red, X.wine, 1); for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + u * 5, r = 60 * (1 - 0.6 * so(0.3, 0.9)); rune(-22 + cos(an) * r, -22 + sin(an) * r * 0.6, 0.8, i); } }); },
  () => { hush(up(0, 0.08, 0.72, 0.94), 112); gone(0.76, 0.94, () => { circle(0, 24, 90 * so(0, 0.14), u * 3, X.red, 6); thornBurst(HIT + 0.2, 18, 100, X.red, X.wine); for (let i = 0; i < 9; i++) { const t = 0.3 + i * 0.03, f = si(t, t + 0.14), x = -90 + ((i * 0.618) % 1) * 180; if (f > 0) lance(x + 8 * f, -90 + 112 * f, PI / 2 - 0.12, 0.8, X.red, X.wine); } }); },
  () => { const f = si(0.04, HIT); gone(0.5, 0.68, () => { swath((k) => [-86 + 86 * k * f, -104 + 98 * k * f], 17, 0, 1, X.red, WHITE, X.wine, 18); lance(-86 + 92 * f, -104 + 100 * f, 0.85, 2.3, X.red, X.wine, 2); }); contact(HIT, 0, -8, 16); shock(HIT, 0, -8, 96, X.red, 9); burst(HIT, 0, -8, 94, 18, X.gold, 4); chips(HIT, 26, -PI / 2, 6, 112, [X.red, X.wine, X.gold, WHITE]); roll(HIT, 0, 12, 108, C[0], C[2]); cracks(HIT, 9, 70); contact(0.56, 0, -8, 11); shock(0.56, 0, -8, 70, X.red, 6); },
);

// ---- tower_rak: the black spear and the hunter's jaws
const rakSpear = (x, y, an, k) => lance(x, y, an, k, X.black, X.green, 1);
const jaws = (x, y, k, open) => W(x, y, k, 0, () => { for (const q of [-1, 1]) { const o = q * (4 + 20 * open); P([[-30, o + q * 4], [22, o + q * 2], [32, o + q * 8], [-30, o + q * 16]], X.black); P([[-28, o + q * 5], [21, o + q * 4], [28, o + q * 8], [-28, o + q * 13]], X.green); for (let i = 0; i < 6; i++) P([[-22 + i * 8, o + q * 3], [-18 + i * 8, o - q * 7], [-14 + i * 8, o + q * 3]], X.bone); D(-22, o + q * 12, 3, X.gold); } });
const black = d(
  () => { const f = si(0.02, IN); gone(0.5, 0.72, () => rakSpear(-78 + 96 * f, -8, 0, 1.6)); contact(IN, 0, -8, 12); burst(IN, 0, -8, 58, 12, X.leaf); chips(IN, 14, 0, 2, 92, [X.green, X.gold, WHITE]); },
  () => { hush(up(0, 0.06, 0.56, 0.84), 84); if (u < 0.6) gone(0.34, 0.6, () => swath((k) => [-112 + 190 * k * so(0, IN + 0.06), -8], 13, 0, 1, X.green, X.leaf, X.black, 18)); shock(IN, 0, -8, 62, X.leaf, 6); scar(IN, -30, 62, 4); },
);
const shell = (x, y, k) => W(x, y, k, 0, () => { E(0, 0, 23, 17, X.black); E(0, -1, 20, 14, X.green); for (const [dx, dy] of [[0, -2], [-11, -1], [11, -1], [-5, -9], [6, -9], [-5, 7], [6, 7]]) { E(dx, dy, 5, 4, X.leaf); E(dx, dy, 3, 2.4, X.green); } });
const turtle = d(
  () => { const f = si(0.02, IN), g = s(IN, 0.7); gone(0.56, 0.76, () => shell(-6 - 40 * g, -74 + 52 * f - 8 * sin(g * PI), 1.5)); contact(IN, 0, -22, 11); chips(IN, 14, -PI / 2, 5.6, 82, [X.leaf, X.green, X.bone]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 84); gone(0.68, 0.88, () => { const g = so(IN, IN + 0.16); if (g > 0) { E(0, 25, 66 * g, 11 * g, X.brown); E(0, 25, 48 * g, 7 * g, C[1]); } }); if (u < IN) for (const x of [-18, 0, 18]) L(x, -108, x, -72 + 50 * si(0, IN), X.leaf); cracks(IN, 9, 62); roll(IN, 0, 8, 82, C[0], C[2]); },
);
const gator = d(
  () => { const f = so(0.02, IN + 0.14); gone(0.6, 0.8, () => { rakSpear(cos(f * 7) * 46, -8 + sin(f * 7) * 30, f * 7, 1.1); rakSpear(cos(f * 7 + PI) * 46, -8 + sin(f * 7 + PI) * 30, f * 7 + PI, 1.1); }); contact(IN, 0, -8, 10); chips(IN, 12, 0, 6.2, 70, [X.green, X.gold]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 86); gone(0.62, 0.84, () => { for (let i = 0; i < 2; i++) swath((k) => at(0, -8, i * PI + so(0.02, IN + 0.14) * 7 - 3 * k, 56), 9, 0, 1, X.green, X.leaf, X.black, 18); O(0, -8, 62 * so(IN, IN + 0.18), 4, X.gold); }); },
);
const prey = d(
  () => { const shut = so(0.04, IN); gone(0.52, 0.72, () => jaws(0, -8, 1.2, 1 - shut)); contact(IN, 0, -8, 11); chips(IN, 12, 0, 6.3, 72, [X.bone, X.leaf]); },
  () => { hush(up(0, 0.06, 0.56, 0.84), 84); shock(IN, 0, -8, 56, X.leaf, 6); gone(0.6, 0.8, () => { if (u > IN) for (let i = 0; i < 7; i++) { const x = -54 + i * 18, g = so(IN + h(i) * 0.08, IN + 0.14 + h(i) * 0.08); P([[x - 7, 26], [x + 2, 26 - (30 + 22 * h(i + 3)) * g], [x + 7, 26]], i % 2 ? X.green : X.brown); } }); },
);
const rakFin = fin("tower_rak", 6303, "Hàm cá sấu khổng lồ ngoạm lại, thương đen phóng từ trời ghim xuống đất, đá văng tứ phía",
  () => { hush(up(0, 0.08, 0.68, 0.94), 106); gone(0.6, 0.8, () => jaws(0, -8, 2.6, 1 - so(0, HIT))); gone(0.74, 0.92, () => { if (u > 0.4) for (let i = 0; i < 9; i++) { const x = -72 + i * 18, g = so(0.42 + h(i) * 0.08, 0.54 + h(i) * 0.08); P([[x - 8, 26], [x + 3, 26 - (34 + 30 * h(i + 5)) * g], [x + 9, 26]], i % 2 ? X.green : X.brown); } }); },
  () => { contact(HIT, 0, -8, 11); const f = si(0.26, 0.42); if (f > 0) gone(0.76, 0.92, () => rakSpear(-30 + 34 * f, -100 + 122 * f, 1.3, 2.1)); contact(0.43, 0, -6, 16); shock(0.43, 0, -6, 88, X.leaf, 9); burst(0.43, 0, -6, 80, 16, X.gold, 4); chips(0.43, 22, -PI / 2, 5, 104, [X.green, X.brown, X.gold, WHITE]); cracks(0.43, 9, 68); roll(0.43, 0, 10, 98, C[0], C[2]); },
);

// ---- spear_hero: spirals, javelins of light, and the great bird Filo
const spiral = d(
  () => { const f = si(0.02, IN); gone(0.55, 0.75, () => { lance(-60 + 80 * f, -8, 0, 1.4, X.gold, X.red); for (let i = 0; i < 9; i++) { const k = i / 9, x = -70 + 76 * f * k + 4, an = u * 34 + i * 1.4; D(x, -8 + sin(an) * 20 * (1 - k * 0.6), 3, i % 2 ? X.gold : WHITE); } }); contact(IN, 0, -8, 11); chips(IN, 12, 0, 2.4, 84, [X.gold, X.red, WHITE]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 86); gone(0.62, 0.84, () => { for (let j = 0; j < 2; j++) swath((k) => [-96 + 130 * k, -8 + sin(k * 14 - u * 26 + j * PI) * 34 * (1 - k * 0.55)], 6, 0, so(0, IN + 0.08), j ? X.red : X.gold, WHITE, C[0], 30); }); shock(IN, 0, -8, 58, X.gold, 6); },
);
const javelin = d(
  () => { for (let i = 0; i < 3; i++) { const t = 0.08 + i * 0.08, f = si(t, t + 0.13), x = [-30, 8, -8][i], y = [-6, -18, 4][i]; if (f > 0 && u < t + 0.46) { lance(x - 56 * (1 - f) + 10, y - 62 * (1 - f), 0.82, 1, X.ice, X.blue); contact(t + 0.13, x + 4, y, 8); } } chips(IN + 0.1, 12, -PI / 2, 5, 70, [X.ice, X.blue, WHITE]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); for (let i = 0; i < 3; i++) { const t = 0.08 + i * 0.08, g = s(t, t + 0.34), x = [-30, 8, -8][i], y = [-6, -18, 4][i]; if (g > 0 && g < 1) swath((k) => [x - 76 * (1 - k), y - 84 * (1 - k)], 7, max(0, g * 1.5 - 0.5), min(1, g * 2.6), X.blue, X.ice, C[0], 10); shock(t + 0.13, x, y, 34, X.ice, 4); } },
);
const brionac = d(
  () => { const g = so(0, IN - 0.04); gone(0.52, 0.7, () => { lance(-30 + 14 * si(IN - 0.04, IN), -8, 0, 1.5 * g, X.ice, X.gold, 1); star(-34, -8, 16 * g, u * 8, X.gold, 4, 0.3); }); contact(IN, 0, -8, 14); burst(IN, 0, -8, 72, 16, X.gold, 4); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 90); const w = up(IN - 0.04, IN + 0.02, 0.45, 0.68); if (w > 0) { B(-112, -8, 80, -8, 30 * w + 2, X.gold, 0.8); B(-112, -8, 80, -8, 17 * w, X.ice); B(-112, -8, 80, -8, 7 * w, WHITE); } chips(IN, 14, 0, 6.3, 80, [X.gold, X.ice]); },
);
const bird = (x, y, k, flap) => W(x, y, k, 0, () => { for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const an = q < 0 ? PI + 0.2 + i * 0.3 - flap * 0.5 : -0.2 - i * 0.3 + flap * 0.5; B(q * 8, -4, ...at(q * 8, -4, an, 34 - i * 5), 8, X.black); B(q * 8, -4, ...at(q * 8, -4, an, 31 - i * 5), 5.4, i % 2 ? X.pink : WHITE); } E(0, 2, 14, 17, X.black); E(0, 2, 12, 15, WHITE); D(0, -18, 10, X.black); D(0, -18, 8, WHITE); P([[5, -20], [20, -16], [5, -13]], X.orange); D(3, -20, 2, X.blue); for (let i = -1; i <= 1; i++) { B(0, -26, i * 7, -35, 3.4, X.pink); B(i * 6, 17, i * 9, 26, 3, X.orange); } });
const filoFin = fin("spear_hero", 6304, "Filo lao vào tung cú đá, ba ngọn thương sao băng cắm xuống, lông trắng bay tung",
  () => { hush(up(0, 0.08, 0.68, 0.94), 106); if (u > 0.36) gone(0.72, 0.92, () => { circle(0, 24, 66 * so(0.38, 0.5), u * 3, X.gold, 6); for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + u, r = 70 * so(0.42, 0.56); star(cos(an) * r, -8 + sin(an) * r * 0.66, 7, an, i % 2 ? X.pink : X.gold, 5); } }); },
  () => { const f = si(0, HIT), g = s(HIT, 0.7); gone(0.5, 0.68, () => bird(-78 + 60 * f - 30 * g, -30 + 20 * f - 34 * g, 1.3, sin(u * 40))); contact(HIT, 0, -8, 13); chips(HIT, 16, 0, 2.6, 92, [WHITE, X.pink]); for (let i = 0; i < 3; i++) { const t = 0.3 + i * 0.05, q = si(t, t + 0.14), x = [-38, 40, 2][i]; if (q > 0) gone(0.72, 0.9, () => lance(x * (1 + 0.8 * (1 - q)) + 4, -90 + 104 * q + (i === 2 ? -10 : 8), PI / 2 - x / 160, 1.3, X.gold, X.red)); } contact(0.5, 0, -8, 15); burst(0.5, 0, -8, 82, 16, X.gold, 4); shock(0.5, 0, -8, 84, X.pink, 8); roll(0.5, 0, 9, 94, C[0], C[2]); },
);

// ---- boxer_ghost: gloves, the weave and the roll
const glove = (x, y, k, an = 0, al = 1) => F(al, () => W(x, y, k, an, () => { R(-22, -7, 9, 14, X.black); R(-20, -5, 6, 10, X.bone); D(-3, 0, 12.5, X.black); D(-3, 0, 10.5, X.red); D(7, 1, 8.5, X.black); D(7, 1, 6.5, X.red); B(-5, -10, 6, -9, 5.4, X.black); B(-5, -9, 6, -8, 3, X.wine); D(-6, -5, 2.6, WHITE); }));
const gazelle = d(
  () => { const f = si(0.02, IN); gone(0.5, 0.7, () => { for (let i = 2; i >= 0; i--) glove(-58 + 54 * f - i * 13, 24 - 34 * f + i * 8, 1.35 - i * 0.12, -0.55, 1 - i * 0.3); }); contact(IN, 0, -10, 12); chips(IN, 14, -0.7, 1.8, 90, [X.red, X.gold, WHITE]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.58, 0.8, () => swath((k) => [-72 + 72 * k, 26 - 36 * k + 22 * sin(k * PI)], 11, max(0, s(0.3, 0.6)), so(0, IN), X.red, X.gold, X.black, 18)); shock(IN, 0, -10, 58, X.gold, 6); roll(0.04, -1, 5, 70); },
);
const liver = d(
  () => { const f = so(0.02, IN), back = s(IN + 0.14, 0.7); gone(0.56, 0.76, () => glove(-52 + 44 * f - 26 * back, 6 - 4 * f, 1.5, -0.12)); contact(IN, -2, 2, 11); chips(IN, 12, PI, 2.2, 72, [X.red, WHITE]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 84); for (let i = 0; i < 3; i++) { const g = s(IN + i * 0.07, IN + 0.34 + i * 0.07); if (g > 0 && g < 1) O(6, 2, 10 + 52 * g, 5 * (1 - g) + 1, i % 2 ? X.gold : X.red); } gone(0.62, 0.82, () => { if (u > IN) for (let i = 0; i < 6; i++) B(...at(8, 2, -0.9 + i * 0.36, 24), ...at(8, 2, -0.9 + i * 0.36, 24 + 40 * so(IN, IN + 0.14)), 3.6, i % 2 ? X.gold : WHITE); }); },
);
const weave = d(
  () => { const t = u * 22; gone(0.56, 0.76, () => { glove(-44 + 8 * sin(t), -14 + 12 * cos(t), 1.15, -0.2); glove(-30 - 8 * sin(t), -2 - 12 * cos(t), 1.15, -0.4); }); contact(IN + 0.14, 0, -10, 9); chips(IN + 0.14, 10, 0, 2.6, 66, [X.gold, WHITE]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 86); gone(0.62, 0.84, () => { swath((k) => { const t = k * TAU + u * 9; return [-36 + 40 * sin(t), -8 + 24 * sin(t * 2)]; }, 6, 0, 1, X.blue, X.ice, C[0], 30); }); shock(IN + 0.14, 0, -10, 48, X.ice, 5); },
);
const smash = d(
  () => { const f = so(0.04, IN); gone(0.52, 0.72, () => glove(-34 + 34 * f, 28 - 40 * f - 22 * s(IN, 0.5), 1.6, -1.35)); contact(IN, 0, -12, 13); burst(IN, 0, -12, 60, 12, X.gold); chips(IN, 14, -PI / 2, 2.2, 90, [X.red, X.gold, X.black]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.6, 0.82, () => swath((k) => [-44 + 58 * k - 20 * sin(k * PI), 30 - 100 * k], 15, max(0, s(0.3, 0.62)), so(0.04, IN + 0.06), X.gold, WHITE, X.wine, 20)); cracks(IN, 6, 44); roll(IN, 0, 6, 66, C[0], C[2]); },
);
const boxFin = fin("boxer_ghost", 6305, "Cú Dempsey Roll vẽ số tám, găng nện liên hồi hai bên rồi cú móc cuối làm chuông vang",
  () => { hush(up(0, 0.08, 0.68, 0.94), 104); gone(0.66, 0.86, () => { swath((k) => { const t = k * TAU + u * 12; return [56 * sin(t), -10 + 34 * sin(t * 2)]; }, 9, 0, 1, C[2], C[3], C[0], 36); }); if (u > 0.55) gone(0.76, 0.94, () => { for (let i = 0; i < 12; i++) { const an = i * TAU / 12, r = 82 * so(0.55, 0.68); B(...at(0, -10, an, r * 0.5), ...at(0, -10, an, r), 4, i % 2 ? X.gold : X.red); } }); },
  () => { for (let i = 0; i < 6; i++) { const t = 0.06 + i * 0.07, f = so(t, t + 0.07), q = i % 2 ? 1 : -1, y = [-18, -4, -26, 4, -14, -8][i]; if (f > 0 && u < t + 0.13) { glove(q * (58 - 46 * f), y, 1.35, q > 0 ? PI : 0); contact(t + 0.07, q * 8, y, 8); } } const f = so(0.46, 0.55); if (f > 0) gone(0.72, 0.88, () => glove(-56 + 52 * f, 20 - 34 * f, 2, -0.5)); contact(0.55, 0, -12, 16); shock(0.55, 0, -12, 88, X.gold, 9); burst(0.55, 0, -12, 84, 16, X.red, 4); chips(0.55, 22, 0, 6.3, 104, [X.red, X.gold, WHITE]); roll(0.55, 0, 9, 92, C[0], C[2]); },
);

// ---- barbarian_survivor: the two axes and the bridge
const axe = (x, y, k, rot, flip = 1) => W(x, y, k, rot, () => { B(0, 26, 0, -18, 7, X.black); B(0, 26, 0, -18, 4, X.brown); P([[2, -22], [20, -30], [26, -12], [18, 4], [2, -6]].map(([a, b]) => [a * flip, b]), X.black); P([[3, -20], [18, -26], [22, -12], [16, 0], [3, -8]].map(([a, b]) => [a * flip, b]), X.steel); L(18 * flip, -26, 22 * flip, -12, WHITE); L(22 * flip, -12, 16 * flip, 0, WHITE); });
const whirl = d(
  () => { const f = so(0, 0.55); gone(0.62, 0.82, () => { for (const q of [0, PI]) { const an = f * 11 + q; axe(cos(an) * 46, -8 + sin(an) * 27, 1.1, an + PI / 2); } }); contact(IN, 0, -8, 11); chips(IN, 14, 0, 6.3, 80, [X.steel, X.gold, X.red]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 86); gone(0.62, 0.84, () => { for (let i = 0; i < 4; i++) swath((k) => at(0, -8, i * PI / 2 + so(0, 0.55) * 11 - 2.2 * k, 66 - i * 6), 7, 0, 1, i % 2 ? X.steel : C[2], WHITE, C[0], 14); }); },
);
const bridge = d(
  () => { const f = so(0.04, IN); gone(0.5, 0.72, () => axe(-20 + 14 * f, -48 + 52 * f, 1.8, -1.4 + 2.2 * f)); contact(IN, 0, -2, 13); chips(IN, 16, -PI / 2, 2.6, 92, [X.brown, X.bone, X.steel]); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 84); gone(0.68, 0.88, () => { const g = so(IN, IN + 0.14); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const x = q * (8 + i * 17), y = 20 - g * (30 - i * 6) * (1 - 0.6 * si(0.45, 0.8)); P([[x - 8, y - 5 * q * g], [x + 8, y + 5 * q * g], [x + 8, y + 7 + 5 * q * g], [x - 8, y + 7 - 5 * q * g]], X.black); B(x - 7, y + 1 - 4 * q * g, x + 7, y + 1 + 4 * q * g, 4, X.brown); } }); cracks(IN, 8, 58); },
);
const trunk = (x, y, k, rot) => W(x, y, k, rot, () => { B(-28, 0, 24, 0, 19, X.black); B(-27, 0, 23, 0, 15, X.brown); L(-22, -4, 16, -4, X.bone); L(-14, 3, 18, 3, X.black); E(24, 0, 6, 9, X.black); E(24, 0, 4.4, 7, X.bone); O(24, 0, 3, 1, X.brown); });
const log = d(
  () => { const f = si(0, IN), g = s(IN, 0.66); gone(0.56, 0.74, () => trunk(-84 + 70 * f - 34 * g, -18 + 10 * f - 40 * g + 60 * g * g, 1.3, f * 5 + g * 4)); contact(IN, 0, -8, 13); chips(IN, 18, 0, 3, 96, [X.brown, X.bone, X.leaf]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.44, 0.62, () => swath((k) => [-100 + 90 * k, -18 - 26 * sin(k * PI) + 10 * k], 8, max(0, s(0.1, 0.4)), so(0, IN), X.brown, X.bone, C[0], 18)); shock(IN, 0, -8, 62, X.bone, 6); roll(IN, 0, 6, 70); },
);
const barbStar = ult("barbarian_survivor", 6306, "Người khổng lồ cười ngạo nâng hai rìu bắt chéo, bổ xuống làm đất nứt toác và đá tảng dựng ngược",
  () => { hush(up(0, 0.2, 0.85, 1), 92, -16); F(1 - s(0.9, 1), () => { const g = so(0, 0.35), lift = so(0.4, 0.9); G(-12, -40, 44 * g, C[2], 0.6); axe(-34 - 6 * lift, -26 - 16 * lift, 2.3 * g, -0.75); axe(12 + 6 * lift, -26 - 16 * lift, 2.3 * g, 0.75, -1); glint(-12, -54 - 14 * lift, 12 * s(0.6, 0.8), X.gold); }); },
  () => { hush(up(0, 0.08, 0.72, 0.94), 112); gone(0.76, 0.94, () => { const g = so(HIT, HIT + 0.2); if (g > 0) for (let i = 0; i < 10; i++) { const x = -96 + i * 21.5, ht = (24 + 46 * h(i + 2)) * g * (1 - 0.5 * si(0.6, 0.92)); P([[x - 10, 26], [x - 5, 26 - ht * 0.8], [x + 3, 26 - ht], [x + 10, 26]], C[0]); P([[x - 6, 26], [x - 2, 26 - ht * 0.7], [x + 3, 26 - ht * 0.86], [x + 6, 26]], i % 2 ? X.brown : C[1]); } }); },
  () => { const f = si(0.04, HIT); gone(0.56, 0.74, () => { for (const q of [-1, 1]) { swath((k) => [q * (78 - 90 * k * f), -86 + 84 * k * f], 16, 0, 1, C[2], WHITE, C[0], 14); axe(q * (64 - 58 * f), -70 + 68 * f, 2.3, q * (0.8 - 2 * f), q); } }); contact(HIT, 0, -8, 17); shock(HIT, 0, -8, 100, X.gold, 10); burst(HIT, 0, -8, 96, 18, C[3], 4); chips(HIT, 26, -PI / 2, 5.6, 114, [X.brown, X.steel, X.gold, WHITE]); roll(HIT, 0, 12, 108, C[0], C[2]); cracks(HIT, 10, 76); contact(0.55, 0, -8, 12); column(0, 22 * up(0.52, 0.58, 0.66, 0.82), 90, [C[1], C[2], C[3]]); },
);

export const towerPictures = {
  tower_climber: { sweep, runes, hound, pierce },
  tower_rak: { black, turtle, gator, prey },
  spear_hero: { spiral, javelin, brionac },
  boxer_ghost: { gazelle, liver, weave, smash },
  barbarian_survivor: { whirl, bridge, log },
};
export const towerClimberFinish = climbFin;
export const towerClimberStar1 = climbStar;
export const towerRakFinish = rakFin;
export const spearHeroFinish = filoFin;
export const boxerGhostFinish = boxFin;
export const barbarianSurvivorStar1 = barbStar;
