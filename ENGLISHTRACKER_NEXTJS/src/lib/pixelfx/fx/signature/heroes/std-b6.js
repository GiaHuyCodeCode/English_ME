// Batch 6 (heroes 76-90): pictures for the blows and higher-star ultimates that did not yet name their hero.
// Everything is drawn around the point of contact; the hero's hand is at about x = -80 and the floor is y = 25.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, W, F, move, pictures, glint, star, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, gone } from "./_lead.js";
import { d, circle, column, shock, burst } from "./std-d3-kit.js";

const fade = (fn, x = 0.82, y = 0.96) => F(1 - s(x, y), fn);
const ringOf = (n, r, fn, rot = 0, flat = 1) => { for (let i = 0; i < n; i++) { const an = rot + (i * TAU) / n; fn(cos(an) * r, sin(an) * r * flat, i, an); } };

// ---- Rudeus: the Aqua Heartia staff with its great blue stone, and what he casts with it
const staff = (x, y, k, rot = 0.6) => W(x, y, k, rot, () => {
  B(0, 26, 0, -20, 6.4, X.black); B(0, 26, 0, -20, 4, X.brown);
  for (const q of [-1, 1]) { B(0, -18, q * 10, -28, 4.4, X.black); B(q * 10, -28, q * 6, -38, 4, X.black); B(0, -18, q * 10, -28, 2.4, X.gold); B(q * 10, -28, q * 6, -38, 2, X.gold); }
  D(0, -30, 9, X.black); D(0, -30, 7, X.blue); D(-2, -32, 2.6, WHITE); G(0, -30, 18, X.ice, 0.7);
});
const rock = (x, y, r, turn) => { swath((k) => [x - r * 2.6 + k * r * 2.2, y + sin(k * 9 + turn) * r * 0.8], r * 0.4, 0, 1, C[2], WHITE, C[1], 10); W(x, y, r / 10, 0, () => { P([[-13, 0], [-6, -10], [9, -9], [16, 0], [9, 9], [-6, 10]], X.black); P([[-11, 0], [-5, -8], [8, -7], [13, 0], [8, 7], [-5, 8]], X.brown); for (let i = 0; i < 4; i++) { const x0 = -8 + ((i * 6 + turn * 3) % 20); L(x0, -7, x0 - 4, 7, X.bone); } }); };
const fly = (t0, t1, x0, y0, x1, y1) => { const f = si(t0, t1); return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, f]; };
const water = d(
  () => { fade(() => staff(-78, 4, 1), 0.5, 0.7); const [x, y, f] = fly(0.08, IN, -70, -26, 0, -8); if (f < 1) { const r = 6 + 9 * so(0, 0.1); D(x, y, r + 2, X.blue); D(x, y, r, X.ice); for (let i = 0; i < 3; i++) O(x, y, r * (0.3 + 0.2 * i), 1.4, WHITE, 0.8); } contact(IN, 0, -8, 11); thrown(IN, 16, -PI / 2, 5.4, 70, (X0, Y0, i, k) => D(X0, Y0, 4 * (1 - k) + 0.6, i % 2 ? X.ice : X.blue), { fall: 70, y: -8 }); },
  () => { hush(up(0, 0.06, 0.55, 0.8), 76); const g = so(IN, IN + 0.2); fade(() => { if (g > 0) { E(0, 25, 50 * g, 8 * g, X.blue); E(0, 24, 34 * g, 4 * g, X.ice); } }, 0.6, 0.86); },
);
const cannon = d(
  () => { fade(() => staff(-80, 6, 1, 0.9), 0.5, 0.7); const [x, y, f] = fly(0.1, IN, -62, -14, 2, -8); fade(() => rock(x, y, 13 + 4 * f, u * 60), 0.34, 0.5); contact(IN, 0, -8, 13); thrown(IN, 14, 0.1, 2.4, 92, (X0, Y0, i, k) => W(X0, Y0, 1 - k * 0.6, i + k * 8, () => P([[-5, 3], [0, -5], [6, 2]], i % 2 ? X.brown : X.black)), { fall: 60, y: -8 }); },
  () => { hush(up(0, 0.06, 0.55, 0.8), 76); shock(IN, 0, -8, 56, X.bone, 5); roll(IN, 1, 6, 80); },
);
const iceLance = d(
  () => { fade(() => staff(-80, 4, 1), 0.5, 0.7); [-30, -10, 10, -46].forEach((y0, i) => { const [x, y, f] = fly(0.06 + i * 0.03, IN + i * 0.04, -72, y0, 8, -8 + (y0 + 10) * 0.3); if (f > 0) fade(() => W(x, y, 1, Math.atan2(-8 - y0, 80) * 0.6, () => { P([[14, 0], [-16, -6], [-26, 0], [-16, 6]], X.blue); P([[12, 0], [-14, -4], [-20, 0], [-14, 4]], X.ice); L(-16, -1, 8, -1, WHITE); }), 0.5, 0.7); contact(IN + i * 0.04, 4, -8, 7); }); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 76); const g = so(IN, IN + 0.12); fade(() => { if (g > 0) for (const [x, ht, w] of [[-28, 30, 9], [-12, 44, 7], [20, 40, 8], [36, 24, 9]]) { P([[x - w, 25], [x + (x < 0 ? -8 : 8), 25 - ht * g], [x + w, 25]], X.ice); L(x, 24, x + (x < 0 ? -6 : 6), 26 - ht * g, WHITE); } }, 0.66, 0.88); },
);
const quagmire = d(
  () => { fade(() => staff(-78, 10, 1, 1.2), 0.56, 0.76); const g = so(0.04, IN); fade(() => { if (g > 0) { E(-2, 24, 52 * g, 8 * g, X.brown); for (let i = 0; i < 7; i++) { const k = (u * 2.6 + h(i)) % 1; O(-34 + 11 * i, 24 - 10 * k, 2 + 5 * k, 1.6, i % 2 ? X.bone : X.brown, 1 - k); } } const r = so(IN - 0.04, IN + 0.12); if (r > 0) for (const q of [-1, 1]) swath((k) => [q * (40 - 34 * k * k), 24 - 34 * sin(k * PI * 0.62) * r], 11, 0, r, X.brown, X.bone, X.black, 12); }, 0.74, 0.92); contact(IN + 0.06, 0, 12, 10); thrown(IN, 12, -PI / 2, 2.6, 56, (X0, Y0, i, k) => D(X0, Y0, 4.4 * (1 - k) + 0.6, X.brown), { fall: 70, y: 20 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 80); const g = so(0, IN); fade(() => { E(0, 25, 64 * g, 11 * g, X.black); E(0, 25, 58 * g, 9 * g, X.brown); }, 0.74, 0.94); },
);
const electric = d(
  () => { fade(() => staff(-74, 0, 1.1, 0.5), 0.55, 0.75); const g = so(0.1, IN); fade(() => { if (g > 0) for (let i = 0; i < 3; i++) { const x = -60 + 62 * g; Z(-60, -30, x, -8 + (i - 1) * 10 * (1 - g), 12, i + 3 + ((u * 20) | 0), X.gold); } }, 0.42, 0.62); contact(IN, 0, -8, 12); if (u > IN) fade(() => ringOf(5, 28, (x, y, i) => Z(0, -8, x, -8 + y, 9, i + ((u * 18) | 0), X.gold), u * 3), 0.55, 0.76); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); G(-58, -30, 30 * up(0, 0.1, 0.2, 0.4), X.gold, 0.8); shock(IN, 0, -8, 52, X.gold, 4); scar(IN, -30, 30, 3); },
);
function Z(x0, y0, x1, y1, amp, seed, c) { let px = x0, py = y0; for (let i = 1; i <= 6; i++) { const k = i / 6, j = i < 6 ? (h(seed * 7 + i) - 0.5) * amp : 0, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + j; B(px, py, x, y, 4.4, c); L(px, py, x, y, WHITE); px = x; py = y; } }
const thunderhead = (g, y) => { for (const [dx, dy, r] of [[-30, 4, 13], [-12, -4, 18], [12, -8, 20], [32, 2, 14], [0, 8, 15], [6, -24, 14], [-4, -36, 9]]) { D(dx * g, y + dy, r * g + 2, X.black); } for (const [dx, dy, r] of [[-30, 4, 13], [-12, -4, 18], [12, -8, 20], [32, 2, 14], [0, 8, 15], [6, -24, 14], [-4, -36, 9]]) { D(dx * g, y + dy, r * g, C[1]); D(dx * g - 3, y + dy - 4, r * g * 0.55, C[3]); } };
const cumulus = d(
  () => { fade(() => staff(-80, 6, 1, 0.2), 0.6, 0.8); const g = so(0, IN); fade(() => thunderhead(g, -50), 0.7, 0.92); if (u > IN && u < 0.55) { Z(2, -40, 0, 22, 26, 5 + ((u * 16) | 0), X.gold); Z(2, -40, -22, 22, 20, 9, C[2]); } contact(IN, 0, -8, 12); if (u > IN) for (let i = 0; i < 14; i++) { const k = (u * 3 + h(i)) % 1, x = -40 + 6 * i; fade(() => L(x, -30 + 50 * k, x - 3, -20 + 50 * k, X.ice), 0.66, 0.9); } },
  () => { hush(up(0, 0.06, 0.62, 0.9), 90); shock(IN, 0, 18, 58, X.ice, 4); scar(IN, -36, 36, 4); },
);
// ★3: a volley of spinning stone shells out of the staff
const stoneVolley = d(
  () => { fade(() => staff(-84, 4, 1.3, 0.8), 0.8, 0.95); for (let i = 0; i < 7; i++) { const t = 0.12 + i * 0.07, [x, y, f] = fly(t, t + 0.16, -66, -30 + (i % 3) * 14 - 12, -2 + (i % 2) * 8, -18 + (i % 4) * 9); if (f > 0 && f < 1) rock(x, y, 11, u * 60 + i); contact(t + 0.16, 4, -10, 8); thrown(t + 0.16, 5, 0.1, 2.6, 60, (X0, Y0, j, k) => D(X0, Y0, 3.4 * (1 - k) + 0.6, X.brown), { y: y || -8, fall: 40 }); } },
  () => { hush(up(0, 0.1, 0.75, 0.95), 90); roll(0.3, 1, 8, 90); fade(() => circle(-78, 25, 30 * so(0, 0.2), u * 4, X.ice)); },
);

// ---- Khun: the hovering lighthouses, the ice blade and the blue lightning spear
const cube = (x, y, k, glow = 1) => W(x, y, k, 0, () => {
  P([[0, -13], [13, -6], [0, 1], [-13, -6]], X.black); P([[-13, -6], [0, 1], [0, 15], [-13, 8]], X.black); P([[13, -6], [0, 1], [0, 15], [13, 8]], X.black);
  P([[0, -11], [10.6, -6], [0, -0.6], [-10.6, -6]], X.ice); P([[-11, -4], [-1.4, 1.6], [-1.4, 12.6], [-11, 7]], X.blue); P([[11, -4], [1.4, 1.6], [1.4, 12.6], [11, 7]], C[1]);
  D(6, 4, 3.4, X.black); D(6, 4, 2.2, WHITE); if (glow) G(6, 4, 9, X.ice, 0.8 * glow);
});
const iceKnife = (x, y, an, k = 1) => W(x, y, k, an, () => { P([[16, 0], [-6, -6], [-10, 0], [-6, 5]], X.blue); P([[14, -0.4], [-5, -4], [-8, 0], [-5, 2]], X.ice); L(-4, -1, 11, -0.6, WHITE); B(-10, 0, -19, 0, 4, X.black); L(-9, -5, -9, 5, X.gold); });
const thunderLance = (x, y, an, k = 1) => W(x, y, k, an, () => { B(-70, 0, 4, 0, 7, X.blue); B(-70, 0, 4, 0, 3, WHITE); P([[22, 0], [0, -10], [6, 0], [0, 10]], X.blue); P([[18, 0], [3, -6], [8, 0], [3, 6]], WHITE); for (let i = 0; i < 4; i++) { const x0 = -66 + i * 17; L(x0, 0, x0 + 6, -9 + 3 * (i % 2), X.gold); L(x0 + 6, -9 + 3 * (i % 2), x0 + 12, 0, X.gold); } });
const bloom = (g, r = 46) => { if (g > 0) ringOf(7, r * g, (x, y, i, an) => { Z(0, -8, x, -8 + y, 10, i + 2, X.blue); P([at(x, -8 + y, an, 10), at(x, -8 + y, an + 1.9, 6), at(x, -8 + y, an - 1.9, 6)], X.ice); }, -PI / 2); };
const spear = d(
  () => { fade(() => cube(-78, -16, 1.3, up(0, 0.1, 0.3, 0.5)), 0.6, 0.8); const [x, y, f] = fly(0.08, IN, -54, -16, -8, -8); if (f > 0) fade(() => thunderLance(x, y, 0.1, 1.05), 0.46, 0.66); contact(IN, 0, -8, 12); thrown(IN, 12, 0, 3, 80, (X0, Y0, i, k) => Z(X0, Y0, X0 + 9, Y0 - 4, 8, i, X.gold), { y: -8 }); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 78); shock(IN, 0, -8, 54, X.ice, 4); scar(IN, -30, 34, 3); },
);
const flower = d(
  () => { fade(() => cube(-78, -30, 1.1), 0.5, 0.7); const [x, y, f] = fly(0.08, IN, -62, -34, -4, -10); if (f > 0 && f < 1) thunderLance(x, y, 0.36, 0.8); contact(IN, 0, -8, 11); fade(() => { bloom(so(IN, IN + 0.14), 44); D(0, -8, 8 * s(IN, IN + 0.05), WHITE); }, 0.6, 0.84); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 84); shock(IN + 0.05, 0, -8, 64, X.blue, 4); },
);
const icefan = d(
  () => { fade(() => cube(-74, -8, 1.2), 0.56, 0.76); for (let i = 0; i < 5; i++) { const an = -0.9 + i * 0.45, f = so(0.04, 0.14), k = si(0.16 + i * 0.015, IN + i * 0.015); const x0 = -74 + cos(an) * 26 * f, y0 = -8 + sin(an) * 30 * f; fade(() => iceKnife(x0 + (-4 - x0) * k, y0 + (-8 + (i - 2) * 6 - y0) * k, an * (1 - k), 1.1), 0.48, 0.68); } contact(IN, 0, -8, 12); thrown(IN, 12, 0, 2.2, 74, (X0, Y0, i, k) => P([[X0 - 3, Y0], [X0, Y0 - 5 * (1 - k)], [X0 + 3, Y0], [X0, Y0 + 3]], i % 2 ? X.ice : WHITE), { y: -8, fall: 50 }); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 76); shock(IN, 0, -8, 50, X.ice, 3); },
);
const beacon = d(
  () => { const t = [[-46, -38], [0, -54], [-44, 12]]; t.forEach(([x, y], i) => { const f = so(i * 0.03, 0.14 + i * 0.03); fade(() => cube(-80 + (x + 80) * f, -10 + (y + 10) * f, 0.95), 0.66, 0.86); if (u > IN - 0.04 && u < 0.6) { B(x, y, 0, -8, 4, X.blue); L(x, y, 0, -8, WHITE); } }); contact(IN, 0, -8, 13); thrown(IN, 10, -PI / 2, 5, 66, (X0, Y0, i) => star(X0, Y0, 4, i, X.ice, 4, 0.3), { y: -8 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 84); fade(() => { if (u > 0.16) { L(-46, -38, 0, -54, C[2]); L(0, -54, -44, 12, C[2]); L(-44, 12, -46, -38, C[2]); } }, 0.6, 0.84); shock(IN, 0, -8, 58, X.blue, 4); },
);

// ---- Subaru: the whip, and the hand of shadow that follows it
const lash = (t0, t1, x0, y0, sag) => { const f = so(t0, t1); if (f <= 0) return; const tip = (k) => { const x = x0 + (8 - x0) * k; return [x, y0 + (-8 - y0) * k - sag * sin(k * PI) * (1 - 0.4 * f) + 9 * sin(k * 9 - f * 7) * (1 - f)]; }; let q = tip(0); for (let i = 1; i <= 20; i++) { const n = tip((i / 20) * f); B(...q, ...n, 6.4 - i * 0.2, X.black); L(...q, ...n, X.brown); q = n; } B(x0 - 14, y0 + 6, x0, y0, 7, X.black); B(x0 - 13, y0 + 5.4, x0 - 2, y0 + 1, 4, X.gold); };
const whip = d(
  () => { fade(() => lash(0.02, IN, -82, 4, 44), 0.46, 0.66); contact(IN, 8, -8, 11); if (u > IN && u < 0.55) { const g = s(IN, 0.5); star(10, -8, 22 * (1 - g) + 6, u * 6, WHITE, 4, 0.2); } fade(() => lash(0.3, 0.42, -82, -24, -36), 0.6, 0.78); contact(0.42, 8, -8, 10); thrown(IN, 10, 0.2, 2.4, 70, (X0, Y0, i, k) => D(X0, Y0, 3.4 * (1 - k) + 0.6, i % 2 ? X.purple : X.black), { y: -8 }); },
  () => { hush(up(0, 0.06, 0.62, 0.88), 80); shock(IN, 0, -8, 50, X.purple, 4); shock(0.42, 0, -8, 62, X.purple, 3); const g = so(0.3, 0.5); fade(() => { if (g > 0) for (let i = 0; i < 5; i++) swath((k) => [-30 + i * 14 + 8 * sin(k * 3 + i), 25 - 30 * g * k], 6, 0, 1, X.black, X.purple, X.purple, 8); }, 0.7, 0.92); },
);

// ---- Mustang: the ignition glove and the fire salamander stitched on it
const glove = (x, y, k, snap) => W(x, y, k, 0, () => {
  B(-32, 14, -12, 6, 16, X.black); B(-32, 14, -13, 6.4, 12, X.blue); B(-17, 12, -10, 0, 4, X.gold);
  E(0, 2, 13, 11, X.black); E(0, 2, 11, 9, X.bone); O(-1, 2, 6, 1.6, X.red); B(-6, 2, 4, 2, 1.4, X.red); B(-3, 6, 2, -3, 1.4, X.red);
  B(4, -4, 18 - 6 * snap, -13 - 3 * snap, 7.4, X.black); B(4, -4, 18 - 6 * snap, -13 - 3 * snap, 4.8, X.bone);
  B(2, 8, 14 + 6 * snap, -4 + 12 * snap, 8, X.black); B(2, 8, 14 + 6 * snap, -4 + 12 * snap, 5.4, WHITE);
  if (snap > 0.5) star(18, -10, 12, u * 9, X.gold, 6);
});
/** The salamander: a fire lizard whose body runs along path(0 tail .. 1 head). */
const salamander = (path, w, from, to) => {
  if (to - from < 0.05) return;
  swath(path, w, from, to, X.orange, X.gold, X.red, 26);
  for (const k of [0.34, 0.7]) { const at0 = from + (to - from) * k, [x, y] = path(at0), [x1, y1] = path(at0 + 0.03), an = Math.atan2(y1 - y, x1 - x); for (const q of [-1, 1]) { const e0 = at(x, y, an + q * 1.6, w * 1.1), e1 = at(...e0, an + q * 0.6, w * 0.8); B(x, y, ...e0, 5, X.red); B(...e0, ...e1, 4, X.orange); } }
  const [x, y] = path(to), [x0, y0] = path(to - 0.03), an = Math.atan2(y - y0, x - x0);
  W(x, y, w / 11, an, () => { P([[-8, -10], [10, -8], [22, -2], [22, 3], [10, 9], [-8, 10]], X.red); P([[-6, -7], [9, -6], [18, -1], [9, 6], [-6, 7]], X.orange); for (const q of [-1, 1]) { D(5, q * 5, 2.8, X.gold); D(6, q * 5, 1.2, X.black); } L(22, 1, 30, -3, X.red); L(22, 1, 30, 5, X.red); });
};
const oxygenPipes = () => { const g = so(0.14, 0.36); if (g <= 0) return; for (const q of [-1, 1]) swath((k) => [-70 + 70 * k, -10 + q * 26 * sin(k * PI) + 4 * sin(k * 12 - u * 30)], 5, 0, g, X.ice, WHITE, X.blue, 18); };
const mustang2 = d(
  () => { fade(() => glove(-78, -8, 1.3, s(0.38, 0.44)), 0.6, 0.75); fade(oxygenPipes, 0.46, 0.56); if (u > 0.4 && u < 0.52) glint(-60 + 500 * (u - 0.4), -10, 13, X.gold); contact(0.5, 0, -8, 14); burst(0.5, 0, -8, 78, 16, X.gold, 4); fade(() => salamander((k) => { const an = 2.6 + k * 5.6; return [cos(an) * 44, -8 + sin(an) * 30]; }, 12, max(0, s(0.6, 0.85)), so(0.5, 0.72)), 0.8, 0.95); },
  () => { hush(up(0, 0.1, 0.8, 0.96), 100); const g = so(0.5, 0.62); fade(() => { column(0, 26 * g, 82 * g); O(0, -8, 20 + 44 * g, 5, X.red); }, 0.74, 0.94); fade(() => circle(0, 25, 56 * so(0, 0.2), u * 3, X.red)); shock(0.5, 0, -8, 92, X.orange, 9); },
);
const mustang3 = d(
  () => { fade(() => glove(-82, -4, 1.25, (u * 12) % 1 > 0.5 ? 1 : 0), 0.82, 0.95); for (let i = 0; i < 12; i++) { const t = 0.08 + i * 0.048, an = i * 2.4, x = cos(an) * 38, y = -12 + sin(an) * 30; const f = s(t, t + 0.05); if (f > 0 && f < 1) { L(-60, -14, -60 + (x + 60) * f, -14 + (y + 14) * f, X.gold); glint(-60 + (x + 60) * f, -14 + (y + 14) * f, 7, X.orange); } const b = s(t + 0.05, t + 0.22); if (b > 0 && b < 1) { D(x, y, 16 * (1 - b) + 4, X.red, 1 - b * b); D(x, y, 11 * (1 - b) + 2, X.orange, 1 - b); D(x, y, 6 * (1 - b), WHITE); O(x, y, 6 + 20 * b, 2.4 * (1 - b) + 0.6, X.gold); } } fade(() => salamander((k) => [-70 + 76 * k, 16 - 20 * k + 14 * sin(k * 9 - u * 8) * (1 - k)], 10, 0, so(0.6, 0.78)), 0.84, 0.96); contact(0.78, 0, -8, 14); },
  () => { hush(up(0, 0.08, 0.78, 0.96), 100); scar(0.2, -50, 50, 5); const g = so(0.76, 0.86); fade(() => column(0, 30 * g, 70 * g), 0.86, 0.98); },
);
const mustang4 = d(
  () => { fade(() => glove(-80, 2, 1.35, s(0.3, 0.36)), 0.72, 0.9); const f = s(0.3, 0.42); if (f > 0 && f < 1) glint(-58 + 70 * f, -8 + 20 * f, 12, X.gold); contact(0.44, 0, -8, 15); burst(0.44, 0, -8, 88, 18, X.gold, 4); thrown(0.46, 22, -PI / 2, 5.6, 92, (x, y, i, k) => W(x, y, 1 - k, i + k * 5, () => P([[-3, 3], [0, -7], [3, 3]], i % 3 ? X.orange : X.gold)), { fall: 76, y: -8 }); },
  () => { hush(up(0, 0.08, 0.82, 0.98), 92); fade(() => { const g = so(0, 0.24); circle(0, 25, 84 * g, u * 2, X.red, 3, 1); circle(0, 25, 56 * g, -u * 3, X.orange, 3, 1); }); const g = so(0.42, 0.6); fade(() => { for (const x of [-52, 52]) column(x, 11 * g, 72 * g); salamander((k) => [34 * sin(k * 8 + 0.6) * (1 - 0.3 * k), 26 - 100 * k], 16, 0, g); }, 0.78, 0.96); shock(0.44, 0, 20, 96, X.red, 8); },
);

// ---- Senku: glassware, copper, the Tesla coil and the Medusa device
const tesla = (x, y, k) => W(x, y, k, 0, () => { P([[-13, 26], [13, 26], [9, 18], [-9, 18]], X.iron); B(0, 18, 0, -16, 12, X.black); B(0, 18, 0, -16, 9, X.brown); for (let i = 0; i < 7; i++) L(-6, 14 - i * 4.6, 6, 11.6 - i * 4.6, X.gold); E(0, -21, 15, 7, X.black); E(0, -22, 13, 5.4, X.steel); E(-4, -24, 5, 1.8, WHITE); });
const jar = (x, y) => { R(x - 8, y - 2, 16, 26, X.black); R(x - 6, y, 12, 22, X.ice, 0.8); R(x - 6, y + 9, 12, 13, X.leaf); B(x - 3, y - 7, x - 3, y + 14, 2.4, X.gold); B(x + 3, y - 7, x + 3, y + 14, 2.4, X.steel); };
const senku3 = d(
  () => { fade(() => { tesla(-66, -2, 1.3); for (let i = 0; i < 3; i++) jar(-100 + i * 14, 2); }, 0.8, 0.96); const g = so(0.12, 0.3); if (g > 0 && u < 0.42) Z(-66, -30, -66 + 28 * sin(u * 40), -52 + 6 * cos(u * 33), 14, (u * 20) | 0, X.leaf); const z = so(0.36, 0.46); if (z > 0 && u < 0.82) { for (let i = 0; i < 3; i++) Z(-66, -30, -66 + 66 * z, -30 + 22 * z + (i - 1) * 16 * (1 - z), 26, i * 3 + ((u * 22) | 0), i === 1 ? X.ice : X.leaf); } contact(0.46, 0, -8, 14); if (u > 0.46) fade(() => ringOf(6, 40, (x, y, i) => Z(0, -8, x, -8 + y, 14, i + ((u * 20) | 0), X.leaf), u * 2), 0.7, 0.86); },
  () => { hush(up(0, 0.1, 0.78, 0.96), 100); L(-66, -28, -100, 0, X.gold); shock(0.46, 0, -8, 80, X.leaf, 6); scar(0.46, -40, 40, 4); },
);
const medusa = (x, y, k, open) => W(x, y, k, 0, () => { for (const q of [-1, 1]) P([[q * 8, -2], [q * 30, -12 - 4 * open], [q * 24, -2], [q * 30, 6], [q * 8, 6]], X.black); D(0, 0, 13, X.black); D(0, 0, 10, X.iron); O(0, 0, 8, 1.6, X.steel); D(0, 0, 5.4, X.leaf); D(-1.6, -1.6, 1.8, WHITE); P([[-4, -12], [0, -18], [4, -12]], X.steel); if (open) G(0, 0, 24 * open, X.leaf, 0.9); });
const statue = (g) => { P([[-17, 25], [-17, 25 - 48 * g], [-9, 25 - 62 * g], [9, 25 - 62 * g], [17, 25 - 48 * g], [17, 25]], X.iron, 0.55); for (const [a0, b0, a1, b1] of [[-4, -36, 3, -24], [3, -24, -6, -12], [-6, -12, 2, 4], [3, -24, 12, -18], [-6, -12, -14, -6], [2, 4, 12, 12]]) if (b1 > 25 - 62 * g) { L(a0, b0, a1, b1, X.black); L(a0 + 1, b0, a1 + 1, b1, X.bone); } };
const senku4 = d(
  () => { const f = si(0.04, 0.28), x = -86 + 86 * f, y = -4 - 50 * sin(f * PI) - 30 * f; fade(() => medusa(x, y, 1.35, up(0.26, 0.34, 0.7, 0.8)), 0.6, 0.74); const g = so(0.36, 0.56); if (g > 0) { fade(() => { O(0, -8, 74 * g, 7, X.leaf); O(0, -8, 56 * g, 2.4, X.bone); D(0, -8, 70 * g, X.leaf, 0.24); }, 0.56, 0.72); } contact(0.36, 0, -34, 12); fade(() => statue(so(0.52, 0.68)), 0.86, 0.98); thrown(0.72, 14, -PI / 2, 5, 64, (X0, Y0, i, k) => W(X0, Y0, 1 - k * 0.5, i + k * 6, () => P([[-4, 3], [0, -5], [5, 2]], i % 3 ? X.steel : X.leaf)), { y: -12, fall: 60 }); },
  () => { hush(up(0, 0.12, 0.82, 0.98), 104); for (let i = 0; i < 10; i++) { const t = 0.02 + i * 0.026; if (u > t && u < 0.34) R(-90 + i * 8, 14 - (i % 2) * 5, 4, 9, X.leaf); } scar(0.54, -46, 46, 4); },
);

// ---- Rimuru: the blue slime, its flat water blades
const slime = (x, y, k, mouth = 0) => W(x, y, k, 0, () => { E(0, 5, 20, 14, X.blue); P([[-16, 1], [0, -19], [16, 1]], X.blue); E(0, 5, 17.6, 12, X.ice); P([[-13, 1], [0, -15], [13, 1]], X.ice); E(-7, -5, 4, 3, WHITE); for (const q of [-1, 1]) L(q * 4, 3, q * 10, 1.4, X.black); if (mouth) E(0, 10, 7, 4 * mouth, X.black); });
const blade = (x, y, r, turn) => { E(x, y, r, r * 0.4, X.blue); E(x, y, r - 4, r * 0.4 - 2.4, X.ice); E(x, y, r - 11, r * 0.4 - 6, C[0]); for (let i = 0; i < 3; i++) { const an = turn + (i * TAU) / 3; L(x + cos(an) * r * 0.5, y + sin(an) * r * 0.2, x + cos(an + 0.8) * r, y + sin(an + 0.8) * r * 0.4, WHITE); } };
const rimuru2 = d(
  () => { fade(() => slime(-76, 4, 1.3, up(0.1, 0.16, 0.5, 0.6)), 0.82, 0.96); for (let i = 0; i < 5; i++) { const t = 0.16 + i * 0.09, [x, y, f] = fly(t, t + 0.18, -60, 6, 6, -34 + i * 11); if (f > 0 && f < 1) { blade(x, y, 22, u * 40); swath((k) => [x - 40 + 36 * k, y + (6 - y) * 0.4 * (1 - k)], 5, 0, 1, X.ice, WHITE, X.blue, 8); } const c = s(t + 0.18, t + 0.34); if (c > 0 && c < 1) { swath((k) => [-44 + 92 * k, -34 + i * 11 + (i % 2 ? -1 : 1) * (k - 0.5) * 34], 9 * (1 - c), 0, min(1, c * 3), X.ice, WHITE, X.blue, 14); thrown(t + 0.18, 5, 0, 2.6, 66, (X0, Y0, j, k) => D(X0, Y0, 3.6 * (1 - k) + 0.5, X.ice), { y: -34 + i * 11, fall: 50 }); } } },
  () => { hush(up(0, 0.1, 0.78, 0.96), 94); const g = so(0.34, 0.8); fade(() => { E(0, 25, 58 * g, 9 * g, X.blue); E(0, 24, 40 * g, 5 * g, X.ice); }); },
);

// ---- Naofumi: kite shields with the green gem
const kite = (x, y, k, rot = 0) => W(x, y, k, rot, () => { P([[-17, -17], [0, -23], [17, -17], [15, 6], [0, 24], [-15, 6]], X.black); P([[-14, -14.6], [0, -19.6], [14, -14.6], [12.4, 5], [0, 20], [-12.4, 5]], X.steel); P([[-10, -11], [0, -14.6], [10, -11], [9, 4], [0, 14.6], [-9, 4]], X.green); P([[0, -9], [6, -1], [0, 8], [-6, -1]], X.leaf); L(-3, -3, 0, -7, WHITE); });
const naofumi2 = d(
  () => { for (let i = 0; i < 5; i++) { const t = 0.04 + i * 0.045, g = so(t, t + 0.08), x = -86 + i * 24, y = 8 - i * 15, f = si(0.34 + i * 0.07, 0.46 + i * 0.07); if (g <= 0) continue; fade(() => { if (f <= 0) kite(x, y, g * 0.95); else kite(x * (1 - f), y + (-4 - i * 9 - y) * f - 22 * sin(f * PI), 0.95 + 0.25 * f, 0.5 * sin(f * PI)); }, 0.84, 0.97); contact(0.46 + i * 0.07, 0, 4 - i * 9, 8); thrown(0.46 + i * 0.07, 5, -PI / 2, 5.6, 58, (X0, Y0, j) => star(X0, Y0, 3.6, j, X.leaf, 4, 0.3), { y: -4 - i * 9 }); } },
  () => { hush(up(0, 0.1, 0.8, 0.96), 96); shock(0.74, 0, -14, 72, X.leaf, 6); roll(0.46, 0, 8, 70); },
);

// ---- Motoyasu: Brionac, the golden spear with three prongs and a blue gem
const brionac = (x, y, an, k, open = 1) => W(x, y, k, an, () => {
  B(-66, 0, -10, 0, 7, X.black); B(-66, 0, -10, 0, 4, X.gold); D(-66, 0, 4, X.gold);
  for (const q of [-1, 1]) { const o = q * (5 + 9 * open); B(-16, 0, -4, o, 6.4, X.black); B(-4, o, 14, o * 0.9, 6, X.black); B(-16, 0, -4, o, 3.6, X.gold); B(-4, o, 10, o * 0.9, 3.4, X.gold); P([[10, o * 0.9 - 4], [22, o * 0.8], [10, o * 0.9 + 4]], X.ice); }
  P([[30, 0], [4, -7], [-10, 0], [4, 7]], X.black); P([[27, 0], [4, -4.6], [-6, 0], [4, 4.6]], X.gold); L(-2, -1, 20, -0.6, WHITE); D(-14, 0, 5.4, X.black); D(-14, 0, 3.8, X.blue); D(-15, -1, 1.2, WHITE);
});
const motoyasu1 = d(
  () => { const f = si(0.34, 0.46), z = so(0.46, 0.56); fade(() => brionac(-58 + 58 * f - 6 * sin(s(0.1, 0.34) * PI) + 10 * z, -8, 0, 1.45, so(0.06, 0.3)), 0.72, 0.88); if (u < 0.34) { const g = so(0, 0.3); ringOf(6, 46 * (1 - g) + 8, (x, y) => star(-58 + x, -8 + y, 5, u * 9, X.gold, 4, 0.3), u * 6); } contact(0.46, 0, -8, 15); if (u > 0.46) fade(() => { const g = so(0.46, 0.66); for (const an of [-1.1, -0.45, 0.45, 1.1]) swath((k) => at(0, -8, an, 62 * k), 7 * (1 - 0.5 * g), 0, g, X.gold, WHITE, X.blue, 10); }, 0.62, 0.82); thrown(0.47, 14, 0, 2.6, 82, (x, y, i, k) => star(x, y, 6 * (1 - k) + 1, k * 7, i % 2 ? X.gold : X.ice, 4, 0.3), { y: -8, fall: 40 }); },
  () => { hush(up(0, 0.08, 0.6, 0.88), 90); G(-58, -8, 40 * up(0.05, 0.3, 0.34, 0.5), X.gold, 0.8); shock(0.46, 0, -8, 76, X.gold, 6); fade(() => circle(0, 25, 52 * so(0.46, 0.58), u * 4, X.gold, 3, 1), 0.76, 0.94); },
);
const motoyasu3 = d(
  () => { const lanes = [[-44, -0.5], [0, 0], [30, 0.4]]; fade(() => brionac(-74, -10, 0, 1.2, 1), 0.3, 0.4); lanes.forEach(([y0, an], i) => { const t = 0.36 + i * 0.07, f = si(t, t + 0.18), x = -60 + 62 * f, y = -10 + y0 * sin(f * PI) + 0.1; if (f > 0) { fade(() => brionac(x, y, -an * cos(f * PI) * 0.9, 1, 1), t + 0.3, t + 0.42); if (f < 1) for (let j = 1; j < 5; j++) star(x - j * 11, -10 + y0 * sin(max(0, f - j * 0.09) * PI), 6 - j, j + u * 8, X.gold, 4, 0.3); } contact(t + 0.18, 0, -8, 11); thrown(t + 0.18, 8, i * 2.1, 2, 70, (X0, Y0, j, k) => star(X0, Y0, 5 * (1 - k) + 1, j, j % 2 ? X.gold : X.ice, 4, 0.3), { y: -8 }); }); },
  () => { hush(up(0, 0.1, 0.78, 0.96), 96); fade(() => circle(0, 25, 58 * so(0, 0.3), -u * 3, X.blue, 3, 1)); shock(0.6, 0, -8, 84, X.gold, 6); },
);

// ---- Cid: "I am atomic" - the long black coat, the slime blade raised, silence, then the violet dome
const cloak = (x, y, raise) => { const sway = sin(u * 14) * 5; P([[x - 6, y - 20], [x - 32 - sway, y + 26], [x - 18, y + 20], [x - 8, y + 27], [x + 2, y + 19], [x + 14, y + 26], [x + 8, y - 18]], X.black); P([[x - 3, y - 16], [x - 24 - sway, y + 22], [x - 12, y + 16]], C[1]); D(x + 1, y - 27, 9, X.black); P([[x - 10, y - 27], [x + 1, y - 40], [x + 12, y - 27], [x + 8, y - 30], [x - 6, y - 30]], C[1]); L(x + 2, y - 27, x + 8, y - 28, C[3]); const hx = x + 14 + 4 * raise, hy = y - 10 - 26 * raise; B(x + 5, y - 14, hx, hy, 7, X.black); swath((k) => [hx + 6 * k, hy - 40 * k * raise - 8 * k], 7, 0, 1, C[2], WHITE, X.black, 14); };
const atomic = d(
  () => { fade(() => cloak(-74, 0, so(0.02, 0.2)), 0.56, 0.68); const g = so(0.2, 0.42); if (g > 0 && u < 0.46) { for (let i = 0; i < 14; i++) { const an = h(i) * TAU, r = 80 * (1 - ((g + h(i + 3)) % 1)); D(cos(an) * r, -8 + sin(an) * r * 0.7, 2.6, i % 2 ? C[2] : C[3]); } D(0, -8, 2 + 4 * g, WHITE); O(0, -8, 30 * (1 - g) + 6, 2, C[2]); } const b = so(0.48, 0.66), r = 72 * b; fade(() => { if (b > 0) { D(0, -8, r * 0.34, WHITE); O(0, -8, r, 6, C[2]); O(0, -8, r * 0.8, 3, WHITE); for (const t of [0.5, -0.5, 1.55]) W(0, -8, 1, t + u * 1.4, () => { for (let i = 0; i < 24; i++) { const a0 = (i * TAU) / 24, a1 = ((i + 1) * TAU) / 24; L(cos(a0) * r * 1.2, sin(a0) * r * 0.3, cos(a1) * r * 1.2, sin(a1) * r * 0.3, i % 4 ? C[3] : WHITE); } }); } }, 0.78, 0.96); contact(0.47, 0, -8, 20); },
  () => { hush(up(0, 0.3, 0.84, 0.98), 120); const b = so(0.48, 0.66); fade(() => { if (b > 0) { D(0, -8, 66 * b, C[1], 0.75); D(0, -8, 52 * b, C[2], 0.8); E(0, 25, 100 * b, 13 * b, C[3], 0.8); } }, 0.76, 0.96); scar(0.5, -70, 70, 6); },
);

// ---- Rak: "you turtles" - the hunter throws the great black spear and the crocodile's tail follows it down
const croc = (x, y, k, open) => W(x, y, k, 0, () => {
  P([[-16, -30], [20, -26], [30, 2], [16, 22], [-14, 24], [-30, 0]], X.black); P([[-13, -26], [17, -23], [26, 1], [13, 19], [-12, 20], [-26, 0]], X.brown);
  for (let i = 0; i < 5; i++) P([[-22 + i * 10, -25], [-18 + i * 10, -37], [-13 + i * 10, -25]], X.green);
  const j = 10 * open; P([[14, -20], [54, -14 - j], [54, -6 - j], [20, -2]], X.brown); P([[20, 2], [52, 2 + j], [50, 10 + j], [14, 16]], X.brown); for (let i = 0; i < 5; i++) { const x0 = 24 + i * 6; P([[x0, -6 - j * (i / 5)], [x0 + 3, 1 - j * (i / 5)], [x0 + 6, -6 - j * ((i + 1) / 5)]], WHITE); P([[x0, 2 + j * (i / 5)], [x0 + 3, -4 + j * (i / 5)], [x0 + 6, 2 + j * ((i + 1) / 5)]], WHITE); } D(8, -15, 5, X.gold); B(8, -19, 8, -11, 2, X.black);
});
const rakSpear = (x, y, an, k) => W(x, y, k, an, () => { B(-86, 0, -14, 0, 9, X.black); B(-86, 0, -14, 0, 4.4, X.iron); for (let i = 0; i < 3; i++) L(-60 + i * 12, -4, -56 + i * 12, 4, X.gold); P([[18, 0], [-14, -15], [-24, -4], [-14, 0], [-24, 4], [-14, 15]], X.black); P([[14, 0], [-13, -10], [-12, 0], [-13, 10]], X.iron); L(-10, -1, 10, -0.4, WHITE); });
const rak1 = d(
  () => { fade(() => croc(-72, -2 - 8 * sin(s(0, 0.3) * PI), 1.05, up(0.04, 0.2, 0.34, 0.5)), 0.6, 0.74); const f = si(0.26, 0.44), x = -52 + 52 * f, y = -34 - 30 * sin(f * PI) + 46 * f; if (f > 0) fade(() => rakSpear(x, y, 0.95 * f - 0.2, 1.2), 0.8, 0.95); contact(0.44, 0, 8, 16); burst(0.44, 0, 8, 70, 14, X.gold, 4); thrown(0.45, 18, -PI / 2, 3.4, 92, (X0, Y0, i, k) => W(X0, Y0, 1.2 - k * 0.7, i + k * 7, () => P([[-6, 4], [0, -6], [7, 3]], i % 3 ? X.brown : X.green)), { y: 18, fall: 76 }); },
  () => { hush(up(0, 0.08, 0.72, 0.94), 100); const g = so(0.44, 0.56); fade(() => { if (g > 0) for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 22, ht = (i % 2 ? 34 : 22) * g; P([[x - 9, 25], [x + (x < 0 ? -6 : 6), 25 - ht], [x + 9, 25]], i % 2 ? X.green : X.brown); } }, 0.76, 0.94); shock(0.44, 0, 14, 82, X.leaf, 7); roll(0.45, 0, 9, 90); },
);

// ---- wiring
const DANCES = {
  reincarnated_mage: { water, cannon, iceLance, quagmire, electric, cumulus },
  tower_khun: { spear, flower, icefan, beacon },
  time_leaper: { whip },
};
const STARS = {
  alchemist_flame: { 2: mustang2, 3: mustang3, 4: mustang4 }, stone_scientist: { 3: senku3, 4: senku4 }, slime_king: { 2: rimuru2 },
  shield_hero: { 2: naofumi2 }, spear_hero: { 3: motoyasu3 }, reincarnated_mage: { 3: stoneVolley },
};
let seed = 6600;
const drawn = (name, pic, dur = 1.15) => move(name, { is: name, d: dur, ...pic }, ++seed);
/** The payoff of Cid's first star, under the name the game already knows it by. */
export const iAmAtomic = drawn("shadow_atomic atomic", atomic);
export const towerRakStar1 = drawn("tower_rak star 1", rak1);
/** The same picture filed as Cid's own first star, so that the heroes index knows whose it is. */
export const shadowAtomicStar1 = iAmAtomic;
/** Gives the listed heroes their new pictures: called by index.js once every hero is built. */
export function redrawBatch6(all, first) {
  for (const [id, list] of Object.entries(DANCES)) pictures(all[id].strike, list);
  for (const [id, stars] of Object.entries(STARS)) for (const [star, pic] of Object.entries(stars)) {
    const own = drawn(`${id} star ${star}`, pic), m = all[id].ultis[star];
    m.draw = own.draw; m.drawBack = own.drawBack;
  }
  const one = first.spear_hero.star1, own = drawn("spear_hero star 1", motoyasu1);
  for (const side of ["draw", "drawBack"]) { const tell = one[side]; one[side] = (p, t, o) => (o.tell ? tell : own[side])(p, t, o); }
}
