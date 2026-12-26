// Batch 5, part two — Netero, Ace, Sanji, Shiryu and Ikki: their own pictures for the blows that only wore shared effects.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, W, F, star, glint, puff, palm, fist, wing, body, beast, flame, heart, cracks, sin, cos, PI, min, max, abs, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, chips, gone, eye, blaze, pop } from "./_lead.js";
import { d, fin, ult, circle, column, shock, burst, fireball } from "./std-d3-kit.js";

// ---- iron_monk: the golden hands of the Bodhisattva
const hand = (x, y, k, an, al = 1) => F(al, () => { B(x - cos(an) * 58 * k, y - sin(an) * 58 * k, x - cos(an) * 10 * k, y - sin(an) * 10 * k, 12 * k, X.brown); B(x - cos(an) * 58 * k, y - sin(an) * 58 * k, x - cos(an) * 10 * k, y - sin(an) * 10 * k, 8 * k, X.gold); palm(x, y, 16 * k, an, 0); });
const halo = (x, y, r, n = 12) => { if (r < 6) return; O(x, y, r, 3.4, X.gold); O(x, y, r * 0.72, 1.6, X.bone); for (let i = 0; i < n; i++) { const an = i * TAU / n + u; B(...at(x, y, an, r + 2), ...at(x, y, an, r + 9), 2.6, X.gold); } };
const firstHand = d(
  () => { const f = si(0.02, IN); gone(0.55, 0.75, () => hand(-66 + 56 * f, -8, 1.3, 0)); contact(IN, 0, -8, 13); burst(IN, 0, -8, 60, 12, X.gold); chips(IN, 14, 0, 2.2, 86, [X.gold, X.bone, WHITE]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 84); gone(0.6, 0.82, () => { halo(-58, -12, 30 * so(0, IN)); for (let i = 1; i < 4; i++) hand(-66 + 56 * si(0.02 + i * 0.03, IN + i * 0.03), -8 + (i - 2) * 22, 0.8, (i - 2) * 0.14, 0.6); }); shock(IN, 0, -8, 62, X.gold, 6); },
);
const ninety = d(
  () => { const f = so(0.02, IN + 0.02); gone(0.6, 0.8, () => hand(-6, 46 - 50 * f, 1.3, -PI / 2)); contact(IN, 0, -10, 11); chips(IN, 14, -PI / 2, 2.6, 88, [X.gold, X.bone]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 86); gone(0.64, 0.84, () => { for (const x of [-42, 40]) { const f = so(0.08, IN + 0.1); hand(x, 34 - 56 * f, 0.9, -PI / 2 + x / 200); } column(0, 20 * up(0.1, IN, 0.45, 0.7), 92 * so(0.1, IN), [X.brown, X.gold, X.bone]); }); shock(IN, 0, -10, 60, X.gold, 6); },
);
const topDown = d(
  () => { const f = si(0.04, IN + 0.02); gone(0.6, 0.8, () => hand(0, -84 + 62 * f, 1.9, PI / 2)); contact(IN + 0.02, 0, -10, 12); chips(IN, 16, PI / 2, 4.4, 76, [X.gold, X.bone, X.brown]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.66, 0.86, () => { E(0, 25, 62 * so(IN, IN + 0.12), 11, X.brown); E(0, 25, 44 * so(IN, IN + 0.12), 7, X.gold); }); cracks(IN, 9, 62); roll(IN, 0, 8, 84, C[0], X.gold); if (u < IN + 0.1) for (const x of [-26, 26]) B(x, -108, x, -40 + 34 * si(0, IN), 4, X.gold); },
);
const zero = fin("iron_monk", 6311, "Quan Âm vàng hiện sau lưng, trăm tay khép quanh mục tiêu rồi một luồng sáng trút từ miệng tượng",
  () => { hush(up(0, 0.08, 0.7, 0.94), 108); gone(0.74, 0.92, () => { halo(-44, -36, 50 * so(0, 0.16), 16); D(-44, -44, 15, X.gold); D(-44, -46, 11, X.bone); eye(-49, -47, 3, 0.2, X.brown, X.bone, X.brown); for (let i = 0; i < 10; i++) { const an = -PI + i * TAU / 10, close = si(0.05 + i * 0.008, HIT + 0.08), r = 96 - 56 * close; hand(cos(an) * r, -8 + sin(an) * r * 0.7, 0.85, an + PI); } }); },
  () => { contact(HIT + 0.08, 0, -8, 13); const w = up(0.4, 0.47, 0.62, 0.8); if (w > 0) { B(-40, -36, 6, -4, 26 * w + 2, X.gold, 0.85); B(-40, -36, 6, -4, 14 * w, X.bone); B(-40, -36, 6, -4, 5 * w, WHITE); } contact(0.47, 0, -8, 15); shock(0.47, 0, -8, 92, X.gold, 9); burst(0.47, 0, -8, 90, 18, X.gold, 4); chips(0.47, 24, 0, 6.3, 108, [X.gold, X.bone, WHITE]); cracks(0.47, 8, 62); roll(0.47, 0, 10, 98, C[0], X.gold); },
);

// ---- flame_brawler: Ace's bullets, cross, fireflies and the small sun
const fire = [X.wine, X.orange, X.gold];
/** Ace's own things: the orange hat with its two faces, a fist that points like a gun, the red bead bracelet. */
const aceHat = (x, y, k = 1) => W(x, y, k, 0, () => { E(0, 6, 20, 5, X.black); E(0, 5, 18, 3.6, X.orange); E(0, -2, 10, 9, X.orange); R(-10, 0, 20, 4, X.wine); D(-4, 2, 2.6, X.blue); D(5, 2, 2.6, X.gold); });
const fingerGun = (x, y) => { B(x - 26, y + 3, x - 8, y + 1, 9, X.skin); for (let i = 0; i < 5; i++) D(x - 18, y - 4 + i * 2.4, 2, X.red); E(x - 2, y + 2, 7, 6, X.skin); B(x, y - 1, x + 15, y - 2, 4.4, X.skin); B(x - 4, y - 2, x - 2, y - 12, 4, X.skin); flame(x + 17, y - 2, 6, 1); };
const bullets = d(
  () => { gone(0.55, 0.75, () => { fingerGun(-80, -16); fingerGun(-86, 8); aceHat(-92, -38, 0.9); }); for (let i = 0; i < 5; i++) { const t = 0.05 + i * 0.06, f = s(t, t + 0.11), y = [-18, -2, -30, 6, -12][i]; if (f > 0 && f < 1) { const x = -84 + 82 * f; B(x - 24, y, x, y, 7, X.orange); B(x - 14, y, x, y, 3.4, X.gold); fireball(x, y, 8, u * 9); } else if (u > t + 0.1 && u < t + 0.26) { pop(2, y + 8, t + 0.11, 9); contact(t + 0.11, 0, y, 8); } } },
  () => { hush(up(0, 0.06, 0.6, 0.86), 84); gone(0.6, 0.8, () => { W(-78, -8, 1, 0, () => { flame(0, 14, 24, sin(u * 30)); fist(0, 0, 10, 1); }); }); chips(IN, 16, 0, 2.4, 92, [X.orange, X.gold, X.red]); shock(IN + 0.06, 0, -10, 54, X.orange, 6); },
);
const fireCross = d(
  () => { for (const [q, t] of [[1, 0.04], [-1, 0.1]]) { const f = so(t, t + 0.12); gone(0.55, 0.78, () => swath((k) => [q * (-44 + 88 * k), -46 + 76 * k], 9, 0, f, X.orange, X.gold, X.wine, 14)); } contact(IN, 0, -8, 13); chips(IN, 14, 0, 6.3, 76, [X.orange, X.gold, X.red]); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 86); gone(0.66, 0.86, () => { const g = so(IN - 0.02, IN + 0.14); if (g <= 0) return; column(0, 17 * g, 88 * g, fire); for (const x of [-48, 48]) column(x, 11 * g, 40 * g, fire); E(0, 25, 70 * g, 9, X.orange); }); shock(IN, 0, -8, 66, X.gold, 7); },
);
const fireflies = d(
  () => { const t = si(IN - 0.02, IN + 0.08); gone(0.62, 0.86, () => { aceHat(-68, -34, 1.2); E(-70, -4, 8, 5, X.skin); for (let i = 0; i < 3; i++) B(-68, -6 + i * 3, -58, -9 + i * 4, 3, X.skin); B(-92, 4, -74, -3, 8, X.skin); for (let i = 0; i < 6; i++) { const k = (u * 2.4 + i / 6) % 1; if (u < IN + 0.08) { D(-58 + 40 * k, -8 + 10 * sin(k * 7 + i), 3.4, X.leaf); D(-58 + 40 * k, -8 + 10 * sin(k * 7 + i), 1.6, X.gold); } } }); for (let i = 0; i < 16; i++) { const an = h(i) * TAU + u * 3, r = (26 + 36 * h(i + 8)) * (1 - 0.6 * t), x = cos(an) * r, y = -8 + sin(an) * r * 0.7; if (u < IN + 0.08 + h(i) * 0.1) { D(x, y, 5.4, X.leaf); D(x, y, 3, X.gold); D(x, y, 1.4, WHITE); } } contact(IN + 0.06, 0, -8, 12); for (let i = 0; i < 4; i++) pop([-24, 22, 4, -6][i], [-6, 2, -30, 10][i], IN + 0.06 + i * 0.05, 12); },
  () => { hush(up(0, 0.1, 0.6, 0.88), 96); gone(0.62, 0.82, () => { for (let i = 0; i < 7; i++) { const t = IN + 0.04 + i * 0.03, g = so(t, t + 0.1), an = i * TAU / 7 + 0.3; if (g > 0) fireball(cos(an) * 46, -8 + sin(an) * 30, 14 * g * (1 - si(t + 0.14, t + 0.3)), an + u * 6); } }); shock(IN + 0.06, 0, -8, 70, X.gold, 6); },
);
const sun = (x, y, r) => { if (r < 3) return; G(x, y, r * 1.7, X.orange, 0.7); for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + u * 3; P([at(x, y, an - 0.2, r * 0.9), at(x, y, an + 0.25, r * (1.3 + 0.2 * sin(u * 30 + i * 2))), at(x, y, an + 0.2, r * 0.9)], i % 2 ? X.red : X.orange); } fireball(x, y, r, u * 4); };
const aceFin = fin("flame_brawler", 6312, "Viêm Đế: mặt trời lửa lăn từ tay Ace xuống mục tiêu, cột lửa bùng hai bên",
  () => { hush(up(0, 0.08, 0.68, 0.94), 108); if (u > HIT) gone(0.7, 0.9, () => { const g = so(HIT, HIT + 0.14); column(0, 30 * g, 96 * g, fire); for (const x of [-62, 60]) column(x, 17 * g, 58 * g, fire); E(0, 25, 92 * g, 11, X.orange); }); },
  () => { const f = si(0, HIT); if (f < 1) { sun(-62 + 62 * f, -58 + 50 * f, 22 + 12 * f); } contact(HIT, 0, -8, 17); shock(HIT, 0, -8, 96, X.orange, 10); burst(HIT, 0, -8, 90, 18, X.gold, 4); chips(HIT, 26, 0, 6.3, 108, [X.orange, X.gold, X.red, WHITE]); roll(HIT, 0, 10, 100, X.wine, X.orange); cracks(HIT, 8, 62); contact(0.5, 0, -8, 10); },
);
const aceStar = ult("flame_brawler", 6313, "Ngọn lửa nhỏ phồng thành mặt trời che đầu đấu trường rồi đổ ập xuống thành biển lửa",
  () => { hush(up(0, 0.2, 0.85, 1), 94, -16); F(1 - s(0.9, 1), () => { sun(-24, -40, 8 + 34 * so(0.1, 0.9)); for (let i = 0; i < 10; i++) { const k = (u * 1.6 + h(i)) % 1, an = i * TAU / 10, r = 76 * (1 - k); glint(-24 + cos(an) * r, -40 + sin(an) * r * 0.7, 5 * k, X.gold); } }); },
  () => { hush(up(0, 0.08, 0.74, 0.95), 112); if (u > HIT + 0.06) gone(0.78, 0.95, () => { for (let i = 0; i < 9; i++) { const x = -100 + i * 25, g = so(HIT + 0.06 + abs(i - 4) * 0.025, HIT + 0.22 + abs(i - 4) * 0.025); column(x, 13 * g, (i % 2 ? 40 : 66) * g, fire); } E(0, 25, 108 * so(HIT, 0.4), 12, X.orange); }); },
  () => { const f = si(0, HIT); if (f < 1) sun(-48 + 48 * f, -64 + 56 * f, 40); const g = s(HIT, 0.5); if (g > 0 && g < 1) { sun(0, -8, 40 * (1 - g) + 6); } contact(HIT, 0, -8, 18); shock(HIT, 0, -8, 108, X.gold, 11); burst(HIT, 0, -8, 100, 20, X.orange, 5); chips(HIT, 28, 0, 6.3, 118, [X.orange, X.gold, X.red, WHITE]); cracks(HIT, 9, 70); contact(0.56, 0, -8, 13); shock(0.56, 0, -8, 80, X.orange, 7); roll(0.56, 0, 12, 108, X.wine, X.gold); },
);

// ---- dumpling_chef: kicks (black trousers and a polished shoe), fire on the heel
const leg = (x, y, an, k, hot = 0) => W(x, y, k, an, () => { if (hot) for (let i = 0; i < 6; i++) flame(-30 + i * 6, 4, 13 + 3 * sin(u * 40 + i), -1.4); B(-44, 0, -4, 0, 12, X.iron); B(-44, 0, -4, 0, 9, X.black); B(-6, 0, 4, 0, 7, X.bone); P([[2, -7], [13, -6], [17, 5], [2, 7]], X.black); E(12, 2, 8, 5, X.black); L(4, -4, 12, -3, WHITE); });
/** A plate, a fork and kitchen smoke flung out by a kick. */
const table = (t0, x, y) => { thrown(t0, 7, -PI / 2, TAU, 78, (px, py, i, k) => W(px, py, 1, k * 9 + i, () => { if (i % 2) { E(0, 0, 11, 8, X.black); E(0, 0, 9.6, 6.6, WHITE); E(0, 0, 5, 3.4, X.bone); } else { B(-11, 0, 2, 0, 3, X.steel); for (const d of [-3, 0, 3]) B(2, d, 11, d, 1.6, WHITE); B(2, -3, 2, 3, 1.6, X.steel); } }), { x, y, fall: 50 }); const g = s(t0, t0 + 0.4); if (g > 0 && g < 1) F(0.7 * (1 - g), () => { for (let i = 0; i < 4; i++) puff(x - 30 + i * 20, y - 14 - 26 * g - 5 * (i % 2), 5 + 7 * g, X.bone, WHITE); }); };
const party = d(
  () => { const f = so(0, 0.55); gone(0.6, 0.8, () => { for (let i = 0; i < 3; i++) { const an = f * 12 + i * TAU / 3; leg(cos(an) * 36, -8 + sin(an) * 22, an, 1.1, 1); } }); table(IN, 0, -10); contact(IN, 0, -8, 11); chips(IN, 14, 0, 6.3, 78, [X.bone, X.gold, X.steel]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 86); gone(0.62, 0.84, () => { for (let i = 0; i < 3; i++) swath((k) => at(0, -8, i * TAU / 3 + so(0, 0.55) * 12 - 2 * k, 54), 8, 0, 1, X.iron, X.bone, X.black, 16); O(0, 24, 58 * so(0, IN), 3, X.gold); }); },
);
const collier = d(
  () => { const f = so(0.02, IN); gone(0.52, 0.72, () => leg(-28 + 24 * f, -46 + 30 * f, -0.3 + 0.9 * f, 1.5, 1)); table(IN, 0, -18); contact(IN, 0, -18, 12); burst(IN, 0, -18, 56, 12, X.gold); chips(IN, 12, 0.5, 2, 84, [X.gold, WHITE]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.58, 0.8, () => swath((k) => at(-20, -4, -2.6 + 2.5 * k, 46), 12, max(0, s(0.3, 0.6)), so(0.02, IN), X.iron, WHITE, X.black, 18)); shock(IN, 0, -18, 54, X.bone, 6); },
);
const manner = d(
  () => { const f = so(0.02, IN); gone(0.55, 0.75, () => leg(-14 + 12 * f, 32 - 44 * f - 18 * s(IN, 0.5), -1.3, 1.5, 1)); table(IN, 0, -12); contact(IN, 0, -12, 12); chips(IN, 14, -PI / 2, 2.4, 92, [X.gold, X.bone, X.steel]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.6, 0.82, () => { swath((k) => [-30 + 36 * k - 22 * sin(k * PI), 30 - 98 * k], 13, max(0, s(0.3, 0.62)), so(0.02, IN + 0.06), X.blue, X.ice, C[0], 18); }); roll(IN, 0, 6, 68); shock(IN, 0, -12, 58, X.ice, 6); },
);
const sanjiStar = ult("dumpling_chef", 6314, "Chân quỷ bén lửa sau cú xoay người, lao xuống liên hồi từ ba phía rồi cú đá kết nổ lửa",
  () => { hush(up(0, 0.2, 0.85, 1), 92, -16); F(1 - s(0.9, 1), () => { const spin = so(0.05, 0.55), g = so(0.45, 0.8); for (let i = 0; i < 2; i++) swath((k) => at(-32, -10, spin * 16 + i * PI - 2.4 * k, 40), 7, 0, 1, X.orange, X.gold, X.wine, 16); leg(-20 + 10 * g, -14 - 8 * g, -0.5, 1.9, g > 0.3 ? 1 : 0); G(-24, -14, 46 * g, X.orange, 0.7); }); },
  () => { hush(up(0, 0.08, 0.74, 0.95), 112); gone(0.78, 0.95, () => { for (let i = 0; i < 6; i++) { const an = -PI + 0.3 + i * 0.5, t = 0.06 + i * 0.065, g = s(t, t + 0.3); if (g > 0 && g < 1) swath((k) => at(0, -8, an, 118 * (1 - k)), 10, max(0, g * 1.6 - 0.6), min(1, g * 2.6), X.orange, X.gold, X.wine, 12); } if (u > 0.55) for (const x of [-58, 56]) column(x, 14 * up(0.55, 0.64, 0.74, 0.9), 62, [X.wine, X.orange, X.gold]); }); },
  () => { for (let i = 0; i < 6; i++) { const an = -PI + 0.3 + i * 0.5, t = 0.06 + i * 0.065, f = so(t, t + 0.08); if (f > 0 && u < t + 0.13) { leg(...at(0, -8, an, 62 - 48 * f), an + PI, 1.3, 1); contact(t + 0.08, 0, -8, 9); burst(t + 0.08, 0, -8, 40, 8, X.orange); } } const f = si(0.48, 0.58); if (f > 0 && u < 0.76) leg(-56 + 54 * f, -48 + 40 * f, 0.62, 2.4, 1); contact(0.58, 0, -8, 18); shock(0.58, 0, -8, 100, X.orange, 10); burst(0.58, 0, -8, 96, 18, X.gold, 4); chips(0.58, 26, 0, 6.3, 112, [X.orange, X.gold, X.black, WHITE]); roll(0.58, 0, 10, 100, X.wine, X.orange); cracks(0.58, 8, 62); },
);

// ---- dragon_emperor: Excalibur arm, the dragon shield, claws and dragons of water
const dragon = (path, w, from, to, k = 1) => { if (to - from < 0.03) return; const [x, y] = body(path, w, from, to, 22), [px, py] = path(max(0, to - 0.04)), an = Math.atan2(y - py, x - px); W(x, y, k, an, () => { beast(4, 0, w * 1.05, 1, 0.55, false); for (const q of [-1, 1]) { B(0, q * 6, -18, q * 16, 3, X.gold); B(8, q * 5, 0, q * 20, 1.4, X.bone); } D(8, -4, 2.4, X.red); }); };
const excalibur = d(
  () => { const f = so(0.04, IN); gone(0.46, 0.68, () => swath((k) => at(-24, 4, -2.3 + 2.6 * k, 46), 10, max(0, f - 0.7), f, X.gold, WHITE, X.green, 18)); contact(IN, 0, -8, 12); chips(IN, 10, -1.2, 2, 62, [X.gold, X.leaf, WHITE]); },
  () => { hush(up(0, 0.06, 0.55, 0.84), 66); gone(0.6, 0.82, () => { const g = so(IN - 0.04, IN + 0.06); if (g > 0) { P([[-56, -74], [-18, -12], [6, 26], [-26, -6]], X.gold); B(-70, -88 * g, 6 * g, 30 * g, 5, WHITE); B(-78, -80, 0, 36, 2.4, X.leaf); } }); scar(IN, -54, 22, 5); },
);
const shield = (x, y, k) => W(x, y, k, 0, () => { E(0, 0, 17, 23, X.black); E(0, 0, 15, 21, X.green); E(0, 0, 11, 16, X.leaf); O(0, 0, 8, 2.4, X.gold); body((q) => [sin(q * 6) * 8, 11 - q * 22], 4); D(2, -12, 3.4, X.gold); });
const dshield = d(
  () => { const f = so(0.02, IN), back = s(IN, 0.55); gone(0.6, 0.8, () => shield(-48 + 36 * f - 22 * back, -8, 1.5)); contact(IN, 0, -8, 11); chips(IN, 14, 0, 2.4, 80, [X.leaf, X.gold, X.ice]); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 86); for (let i = 0; i < 3; i++) { const g = s(IN + i * 0.07, IN + 0.36 + i * 0.07); if (g > 0 && g < 1) swath((k) => at(-18, -8, -1.3 + 2.6 * k, 16 + 66 * g), 7 * (1 - g) + 1, 0, 1, X.leaf, X.ice, X.green, 16); } },
);
const claw = d(
  () => { for (let i = 0; i < 4; i++) { const t = 0.08 + i * 0.03; gone(0.5 + i * 0.03, 0.7 + i * 0.03, () => swath((k) => [-32 + 14 * i + 34 * k, -48 + 72 * k - 14 * sin(k * PI)], 5, 0, so(t, t + 0.1), X.ice, WHITE, X.blue, 12)); } contact(IN, 0, -8, 10); chips(IN, 14, 0.8, 2.6, 80, [X.ice, X.blue]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.56, 0.78, () => dragon((q) => [-104 + 82 * q, -30 + sin(q * 7) * 17 * (1 - q * 0.4)], 11, max(0, s(0.3, 0.62)), so(0, IN), 0.9)); shock(IN, 0, -8, 60, X.ice, 6); },
);
const falls = (g) => { for (let i = 0; i < 7; i++) { const x = -88 + i * 29; B(x, 26, x + 4, 26 - (70 + 30 * h(i)) * g, 11, X.blue, 0.8); L(x + 2, 26, x + 6, 26 - (60 + 30 * h(i)) * g, X.ice); D(x + 2 + 2 * sin(u * 30 + i), 26 - (68 + 30 * h(i)) * g, 5 * g, WHITE); } };
const shiryuFin = fin("dragon_emperor", 6315, "Trăm rồng nước lao ra từ thác Lư Sơn, cắn dồn vào mục tiêu từ nhiều phía",
  () => { hush(up(0, 0.08, 0.68, 0.94), 108); gone(0.66, 0.86, () => falls(so(0, 0.3))); },
  () => { for (let i = 0; i < 5; i++) { const q = i % 2 ? 1 : -1, y0 = [-58, -40, -4, 22, -76][i], x0 = q * [100, 92, 104, 82, 30][i], t = i * 0.05; gone(0.62 + i * 0.02, 0.8, () => dragon((k) => [x0 * (1 - k) + q * 18 * sin(k * PI), y0 + (-8 - y0) * k + sin(k * 9) * 10 * (1 - k)], 9, max(0, s(t + 0.12, t + 0.46)), so(t, t + HIT + 0.04), 0.85)); contact(t + HIT + 0.04, q * 4, -8, 9); } contact(0.46, 0, -8, 15); shock(0.46, 0, -8, 90, X.ice, 9); burst(0.46, 0, -8, 84, 16, X.ice, 4); chips(0.46, 24, -PI / 2, 5.6, 104, [X.ice, X.blue, WHITE]); roll(0.46, 0, 10, 96, X.blue, X.ice); },
);
const shiryuStar = ult("dragon_emperor", 6316, "Thác nước chảy ngược, rồng ngọc bích cuộn mình vút lên rồi bổ thẳng xuống mục tiêu",
  () => { hush(up(0, 0.2, 0.85, 1), 94, -16); F(1 - s(0.9, 1), () => { falls(so(0.2, 0.8) * 0.8); const g = so(0, 0.9); O(0, 24, 66 * g, 3, X.ice); for (let i = 0; i < 8; i++) glint(-64 + i * 18, 20 - ((u * 2 + h(i)) % 1) * 70, 5, X.ice); }); },
  () => { hush(up(0, 0.08, 0.74, 0.95), 112); gone(0.74, 0.92, () => { falls(1 - 0.5 * si(0.5, 0.9)); dragon((q) => [-90 + 90 * q + sin(q * 10) * 46 * (1 - q * 0.6), 24 - 128 * sin(q * PI * 0.72) + 4 * q], 17, max(0, s(0.3, 0.72)), so(0, HIT + 0.22), 1.5); }); },
  () => { contact(0.41, 0, -8, 18); shock(0.41, 0, -8, 102, X.ice, 10); burst(0.41, 0, -8, 96, 18, X.ice, 4); chips(0.41, 18, -PI / 2, 6, 114, [X.ice, X.blue, X.green, WHITE]); roll(0.41, 0, 12, 108, X.blue, X.ice); cracks(0.41, 9, 70); column(0, 24 * up(0.4, 0.47, 0.58, 0.78), 96, [X.blue, X.ice, WHITE]); },
);

// ---- phoenix_saint: wings of fire, the illusion fist, the dive
const ember = [X.wine, X.orange, X.gold];
const feathers = (t, n, v) => thrown(t, n, 0, 6.3, v, (x, y, i, g) => W(x, y, 1, g * 8 + i, () => { P([[-9, 0], [-2, -4], [9, 0], [-2, 4]], i % 2 ? X.orange : X.red); L(-9, 0, 7, 0, X.gold); }), { y: -8 });
const phoenix = (x, y, k, open) => W(x, y, k, 0, () => { for (const q of [-1, 1]) for (const [c, r] of [[X.red, 1], [X.orange, 0.72], [X.gold, 0.44]]) for (let i = 0; i < 5; i++) { const an = q < 0 ? PI + 0.9 - i * 0.34 - open * 0.3 : -0.9 + i * 0.34 + open * 0.3; P([[q * 3, -3], at(q * 3, -3, an - 0.14, 40 * r - i * 3), at(q * 3, -3, an, 52 * r - i * 3), [q * 3, 5]], c); } E(0, 4, 6, 13, X.orange); D(0, -11, 6, X.gold); P([[-2, -12], [0, -3], [2, -12]], X.wine); for (let i = -2; i <= 2; i++) swath((q) => [i * 3 + i * 9 * q + 3 * sin(q * 6 + u * 14 + i), 14 + 34 * q], 3.4, 0, 1, X.orange, X.gold, X.wine, 8); });
const phWing = d(
  () => { const f = so(0.02, IN + 0.04); gone(0.55, 0.76, () => { swath((k) => at(-30, -4, -2.4 + 3 * k, 46), 9, max(0, f - 0.6), f, X.orange, X.gold, X.wine, 18); }); contact(IN, 0, -8, 12); feathers(IN, 16, 82); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 86); gone(0.6, 0.82, () => W(-42, -16, 1, 0, () => { const g = so(0, IN); for (let i = 0; i < 6; i++) { const an = PI + 1.2 - i * 0.42 - 1.2 * si(IN - 0.04, IN + 0.08); swath((k) => at(0, 0, an, 60 * g * k), 7, 0, 1, X.red, X.gold, X.wine, 8); } })); shock(IN, 0, -8, 56, X.orange, 6); },
);
const illusion = d(
  () => { const f = si(0.02, IN); gone(0.45, 0.65, () => { fist(-56 + 48 * f, -16, 12, 1); B(-90 + 48 * f, -16, -68 + 48 * f, -16, 8, X.iron); }); contact(IN, 0, -18, 8); gone(0.66, 0.84, () => { if (u > IN) for (let i = 0; i < 3; i++) { const an = i * TAU / 3 + u * 7; star(cos(an) * 24, -38 + sin(an) * 7, 6, an, X.pink, 4); } }); },
  () => { hush(up(0, 0.06, 0.62, 0.9), 96); gone(0.68, 0.88, () => { eye(0, -54, 30, so(0.1, IN + 0.06), X.red); for (let i = 0; i < 4; i++) { const g = s(IN + i * 0.08, IN + 0.4 + i * 0.08); if (g > 0 && g < 1) O(0, -10, 8 + 62 * g, 4 * (1 - g) + 1, i % 2 ? X.purple : X.pink); } }); },
);
const dive = d(
  () => { const f = si(0.02, IN + 0.02); if (f < 1) phoenix(-60 + 60 * f, -76 + 66 * f, 0.8, 1 - f); contact(IN + 0.02, 0, -8, 13); feathers(IN + 0.02, 18, 90); pop(-20, 16, IN + 0.06, 13); pop(22, 16, IN + 0.1, 13); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.3, 0.46, () => swath((k) => [-66 + 66 * k, -84 + 76 * k], 13, max(0, s(0.1, 0.4)), so(0, IN), X.orange, X.gold, X.wine, 14)); gone(0.62, 0.84, () => { if (u > IN) for (const x of [-40, 0, 40]) column(x, 11 * so(IN, IN + 0.1), (x ? 40 : 70) * so(IN, IN + 0.1), ember); }); cracks(IN, 6, 46); },
);
const ikkiFin = fin("phoenix_saint", 6317, "Phượng hoàng lửa dang cánh sau lưng rồi lao xuyên mục tiêu, lông lửa rơi như mưa",
  () => { hush(up(0, 0.08, 0.68, 0.94), 110); gone(0.5, 0.7, () => phoenix(-6, -26, 1.9 * so(0, 0.18), so(0.1, 0.4))); if (u > 0.45) gone(0.72, 0.92, () => { for (const x of [-58, 0, 58]) column(x, (x ? 13 : 22) * so(0.45, 0.58), (x ? 56 : 92) * so(0.45, 0.58), ember); E(0, 25, 84 * so(0.45, 0.6), 10, X.orange); }); },
  () => { contact(HIT, 0, -8, 10); const f = si(0.34, 0.48); if (f > 0 && u < 0.66) phoenix(-48 + 62 * f, -52 + 48 * f, 1.1, 0); contact(0.48, 0, -8, 16); shock(0.48, 0, -8, 94, X.orange, 9); burst(0.48, 0, -8, 90, 18, X.gold, 4); feathers(0.48, 26, 108); roll(0.48, 0, 10, 98, X.wine, X.orange); },
);

export const cosmoPictures = {
  iron_monk: { firstHand, ninety, topDown },
  flame_brawler: { bullets, fireCross, fireflies },
  dumpling_chef: { party, collier, manner },
  dragon_emperor: { excalibur, dshield, claw },
  phoenix_saint: { phWing, illusion, dive },
};
export const ironMonkFinish = zero;
export const flameBrawlerFinish = aceFin;
export const flameBrawlerStar1 = aceStar;
export const dumplingChefStar1 = sanjiStar;
export const dragonEmperorFinish = shiryuFin;
export const dragonEmperorStar1 = shiryuStar;
export const phoenixSaintFinish = ikkiFin;
