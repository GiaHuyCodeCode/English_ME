// Batch 8 (heroes 106-120): the blows and higher-star payoffs that did not yet name their hero with the hero hidden.
// Drawn around the point of contact; the hero's hand is at about x = -80 and the floor is y = 25.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, G, W, F, move, pictures, glint, star, sin, cos, PI, min, TAU, WHITE } from "../heroes/_kit.js";
import { contact, hush, thrown, roll, scar, swath } from "../heroes/_blow.js";

const fade = (fn, x = 0.82, y = 0.96) => F(1 - s(x, y), fn);
const shock = (t, x, y, r, c, w = 4) => { const g = s(t, t + 0.3); if (g > 0 && g < 1) O(x, y, 8 + r * g, w * (1 - g) + 0.6, c, 1 - g * g); };
const flyTo = (a, b, x0, y0, x1, y1) => { const f = si(a, b); return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, f]; };
const drop = (x, y, r, c = X.ice) => { D(x, y, r + 1, X.blue); D(x, y, r, c); P([[x - r * 0.8, y - r * 0.4], [x, y - r * 2.4], [x + r * 0.8, y - r * 0.4]], c); D(x - r * 0.35, y - r * 0.2, r * 0.3, WHITE); };

// ---- Diane: clay, and the war hammer Gideon
const gideon = (x, y, k, an) => W(x, y, k, an, () => {
  B(0, 0, 0, -44, 8, X.black); B(0, 0, 0, -44, 4.6, X.brown);
  P([[-27, -68], [27, -68], [31, -55], [27, -42], [-27, -42], [-31, -55]], X.black); P([[-24, -65], [24, -65], [27, -55], [24, -45], [-24, -45], [-27, -55]], X.iron);
  for (const q of [-17, 17]) { B(q, -67, q, -43, 7, X.black); B(q, -66, q, -44, 4, X.gold); }
  P([[-6, -63], [6, -63], [0, -47]], X.straw); L(-23, -62, 23, -62, WHITE);
});
const column = (x, ht, w) => { if (ht < 3) return; P([[x - w, 27], [x - w * 0.6, 27 - ht], [x + w * 0.2, 22 - ht], [x + w * 0.8, 29 - ht], [x + w, 27]], X.black); P([[x - w + 3, 26], [x - w * 0.6 + 2, 30 - ht], [x + w * 0.2, 26 - ht], [x + w * 0.8 - 3, 31 - ht], [x + w - 3, 26]], X.brown); L(x - 2, 25, x - 1, 32 - ht, X.straw); };
const quake = { is: "Búa chiến đất sét khổng lồ Gideon giáng xuống, các cột đất đội lên", d: 1.15,
  front: () => { const f = si(0.18, 0.42); fade(() => gideon(-34, -2, 1.35, -1.5 + 3.05 * f), 0.7, 0.86); if (f > 0 && f < 1) swath((k) => { const an = -1.5 + 3.05 * f * k - PI / 2; return [-34 + cos(an) * 74, -2 + sin(an) * 74]; }, 14, 0, 1, X.straw, WHITE, X.brown, 10); contact(0.42, 8, -4, 19); thrown(0.43, 16, -PI / 2, 4, 86, (x, y, i) => W(x, y, 1.1, i * 2, () => { P([[-7, -2], [1, -7], [7, 0], [1, 6]], X.black); P([[-4, -1], [1, -4], [4, 0], [0, 3]], i % 2 ? X.brown : X.straw); }), { y: 6, fall: 90 }); },
  back: () => { hush(up(0, 0.1, 0.7, 0.92), 92); const g = so(0.42, 0.55); fade(() => [-52, -30, 32, 54, 74].forEach((x, i) => column(x, (30 + 22 * h(i)) * g, 11)), 0.76, 0.96); scar(0.43, -66, 80, 5); roll(0.43, 0, 10, 92, X.brown, X.straw); } };

// ---- Tsunade: the heel, the diamond on the brow and the white slug
export const diamond = (x, y, k) => W(x, y, k, 0, () => { P([[0, -14], [9, 0], [0, 14], [-9, 0]], X.black); P([[0, -11], [7, 0], [0, 11], [-7, 0]], X.purple); P([[0, -9], [3, -1], [-4, 0]], WHITE); });
export const slug = (x, y, k, flip) => W(x, y, k, 0, () => {
  const body = [[-24, 8], [-14, 0], [-2, -2], [4, -16], [14, -20], [21, -13], [19, 0], [22, 8]];
  P(body.map(([a, b]) => [a * 1.14, b * 1.14 - 0.5]), X.black); P(body, X.bone);
  L(-18, 5, 2, 2, X.blue); L(2, 2, 13, -14, X.blue); L(-16, 7, 18, 6, X.blue);
  for (const [a, b] of [[8, -31], [21, -28]]) { B(14, -18, a, b, 4, X.black); B(14, -18, a, b, 2.2, X.bone); D(a, b, 3.2, X.black); D(a - 0.8, b - 0.8, 1.2, WHITE); }
}, 1, flip);
const heel = (x, y, k, an) => W(x, y, k, an, () => { B(-44, 0, -4, 0, 16, X.black); B(-44, 0, -4, 0, 11, X.green); B(-8, 0, 8, 0, 12, X.black); B(-8, 0, 8, 0, 8, X.skin); P([[2, -11], [22, -7], [24, 8], [14, 9], [12, 2], [2, 9]], X.black); P([[5, -8], [19, -5], [20, 5], [17, 6], [15, -1], [5, 5]], X.steel); L(6, -7, 18, -4, WHITE); });
export const web = (t, r) => { const g = so(t, t + 0.14); if (g <= 0) return; fade(() => { for (let i = 0; i < 9; i++) { const an = (i / 9) * TAU; L(0, 26, cos(an) * r * g, 26 + sin(an) * r * g * 0.24, X.black); L(1, 27, cos(an) * r * g, 27 + sin(an) * r * g * 0.24, C[3]); } for (const q of [0.35, 0.65, 0.95]) for (let i = 0; i < 9; i++) { const a0 = (i / 9) * TAU, a1 = ((i + 1) / 9) * TAU; L(cos(a0) * r * q * g, 26 + sin(a0) * r * q * g * 0.24, cos(a1) * r * q * g, 26 + sin(a1) * r * q * g * 0.24, C[3]); } }, 0.76, 0.96); };
const heelDrop = (t) => { const f = si(t - 0.2, t), an = -1.9 + 3.3 * f; if (u > t - 0.3) fade(() => heel(-4 + 6 * f, -34 + 40 * f, 1.5, an), t + 0.18, t + 0.34); if (f > 0 && f < 1) swath((k) => [-30 + 34 * k * f, -84 + 92 * k * k * f], 12, 0, 1, X.leaf, WHITE, X.green, 10); };
const byakugo = { is: "Ấn thoi tím giải phóng, gót giáng nứt sàn mạng nhện, sên trắng chúa trồi lên", d: 1.15,
  front: () => { const g = so(0.02, 0.16); fade(() => diamond(0, -60, 1.6 * g), 0.34, 0.5); heelDrop(0.44); contact(0.44, 4, 8, 18); shock(0.44, 0, 8, 66, X.leaf, 6); thrown(0.45, 14, -PI / 2, 3.6, 76, (x, y, i) => W(x, y, 1, i, () => P([[-5, 2], [0, -6], [6, 3]], i % 2 ? X.iron : X.steel)), { y: 22, fall: 80 }); web(0.44, 90); },
  back: () => { hush(up(0, 0.1, 0.7, 0.92), 92); const g = so(0.54, 0.72); if (g > 0) fade(() => slug(-6, 26 - 32 * g, 2.1 * g), 0.86, 0.99); },
};
const seals = { front: () => { const g = so(0, 0.22); fade(() => { diamond(0, -52, 1.4 * g); for (let i = 0; i < 6; i++) { const an = (i / 6) * TAU + u * 2, r = 46 - 20 * so(0.3, 0.5); slug(cos(an) * r, -4 + sin(an) * r * 0.7, 0.42 * g, cos(an) > 0); } }, 0.6, 0.78); heelDrop(0.66); contact(0.66, 4, 8, 17); web(0.66, 80); }, back: () => hush(up(0, 0.1, 0.7, 0.92), 84) };
const tsunadeEnd = { front: () => { heelDrop(0.34); contact(0.34, 4, 8, 17); shock(0.34, 0, 8, 58, X.leaf, 5); web(0.34, 76); const g = so(0.42, 0.6); if (g > 0) fade(() => slug(-52, 26 - 14 * g, 1.15 * g), 0.86, 0.98); }, back: () => fade(() => diamond(0, -54, 1.5 * so(0, 0.2)), 0.6, 0.8) };

// ---- Albedo: the black bardiche, black wings and a wall of black stone
const bardiche = (x, y, k, an) => W(x, y, k, an, () => { B(0, 26, 0, -40, 6, X.black); B(0, 26, 0, -40, 3, X.purple); P([[-2, -46], [16, -52], [28, -34], [24, -12], [14, -26], [-2, -24]], X.black); P([[2, -43], [15, -47], [24, -33], [22, -19], [14, -30], [2, -28]], X.steel); L(16, -46, 25, -32, WHITE); P([[-4, -40], [0, -60], [4, -40]], X.black); D(0, -36, 3.4, C[3]); });
const wings = (x, y, k, open) => { for (const d of [-1, 1]) W(x, y, k, 0, () => { const pts = [[4, 0], [22, -22 * open], [46, -30 * open], [40, -12], [52, -6 * open], [34, -2], [38, 14], [20, 6], [12, 18]]; P(pts.map(([a, b]) => [a * 1.12, b * 1.12]), C[1]); P(pts, X.black); for (const [a, b] of [[46, -30 * open], [52, -6 * open], [38, 14]]) L(6, 1, a * 0.9, b * 0.9, C[2]); }, 1, d < 0); };
const rampart = (g, half, ht) => { for (let i = -half; i <= half; i++) { const x = i * 17, H = (ht - (i & 1) * 6) * g; if (H < 3) continue; P([[x - 9, 28], [x - 9, 28 - H], [x - 4, 28 - H], [x - 4, 34 - H], [x + 4, 34 - H], [x + 4, 28 - H], [x + 9, 28 - H], [x + 9, 28]], X.black); L(x - 7, 27, x - 7, 30 - H, C[2]); L(x - 7, 40 - H, x + 7, 40 - H, C[2]); L(x - 7, 52 - H, x + 7, 52 - H, C[1]); } };
const gate = {
  back: () => { const g = si(0.04, 0.2); fade(() => rampart(so(0.04, 0.24), 3, 74), 0.7, 0.94); if (g >= 1) roll(0.22, 0, 8, 74, C[1], C[2]); },
  front: () => { const f = si(0.22, 0.4); fade(() => bardiche(-40 + 22 * f, 2, 1.15, -0.9 + 2.2 * f), 0.64, 0.82); if (f > 0 && f < 1) swath((k) => { const an = -2.2 + 2.4 * f * k; return [-30 + cos(an) * 46, 2 + sin(an) * 46]; }, 12, 0, 1, C[2], WHITE, X.black, 10); contact(0.4, 4, -6, 14); thrown(0.41, 12, -0.4, 2.6, 70, (x, y, i) => W(x, y, 1, i, () => P([[-4, -3], [4, -3], [4, 3], [-4, 3]], i % 2 ? X.black : C[2])), { y: -6 }); },
};
const chasm = { is: "Kích đen bổ toạc vực Ginnungagap dưới chân địch, cánh đen dang và thành đen mọc chắn", d: 1.15,
  front: () => { const f = si(0.2, 0.4); fade(() => bardiche(-30, -4, 1.7, -1.1 + 2.7 * f), 0.62, 0.78); if (f > 0 && f < 1) swath((k) => { const an = -2.4 + 2.8 * f * k; return [-30 + cos(an) * 70, -4 + sin(an) * 70]; }, 16, 0, 1, C[2], WHITE, X.black, 12); contact(0.4, 6, 0, 18); const g = so(0.42, 0.58); fade(() => { if (g > 0) { E(0, 26, 84 * g, 12 * g, C[2]); E(0, 26, 78 * g, 9 * g, X.black); for (let i = 0; i < 9; i++) { const x = (i - 4) * 16; P([[x - 4, 26], [x + 2, 26 - (26 + 26 * h(i)) * g * (1 - s(0.66, 0.9))], [x + 6, 26]], X.black); L(x, 24, x + 2, 28 - (24 + 24 * h(i)) * g * (1 - s(0.66, 0.9)), C[3]); } } }, 0.8, 0.98); },
  back: () => { hush(up(0, 0.1, 0.72, 0.94), 100); fade(() => wings(0, -34, 1.6 * so(0.02, 0.24), so(0.1, 0.4)), 0.76, 0.96); const g = so(0.5, 0.66); fade(() => rampart(g, 5, 46), 0.82, 0.98); } };
const aegis = { front: () => { const f = si(0.1, 0.5); fade(() => bardiche(-78 + 62 * f, 0, 1.3, PI / 2 - 0.1), 0.7, 0.86); if (f > 0 && f < 1) for (let i = 0; i < 4; i++) L(-140 + 62 * f, -20 + i * 11, -100 + 62 * f, -20 + i * 11, C[2]); contact(0.5, 6, -6, 17); shock(0.5, 6, -6, 56, C[3], 5); thrown(0.51, 14, 0, 2.6, 84, (x, y, i) => W(x, y, 1, i, () => P([[-5, -3], [5, -2], [0, 5]], i % 2 ? X.black : C[2])), { y: -6 }); }, back: () => { hush(up(0, 0.1, 0.7, 0.92), 80); fade(() => wings(-46, -26, 1.3 * so(0, 0.3), 1), 0.72, 0.94); } };

// ---- Mai: a bunny in two places until somebody looks
const bunny = (x, y, k, ghost) => W(x, y, k, 0, () => { const body = ghost ? C[2] : X.bone, ear = ghost ? C[1] : X.pink; for (const d of [-1, 1]) { P([[d * 3, -8], [d * 6, -34], [d * 12, -36], [d * 14, -26], [d * 10, -6]], X.black); P([[d * 5, -10], [d * 7, -31], [d * 11, -33], [d * 12, -25], [d * 8, -8]], body); L(d * 9, -28, d * 8, -12, ear); } D(0, 0, 13, X.black); D(0, 0, 11, body); for (const d of [-1, 1]) D(d * 4, -2, 2, ghost ? WHITE : X.black); D(0, 3, 1.6, ear); });
const eye = (x, y, k, open) => W(x, y, k, 0, () => { E(0, 0, 14, 8 * open + 1.5, X.black); E(0, 0, 12, 7 * open, WHITE); if (open > 0.3) { D(0, 0, 5.5 * open, X.blue); D(0, 0, 2.6 * open, X.black); D(1.6, -1.6, 1.4, WHITE); } });
const twoPlaces = {
  back: () => fade(() => { for (const d of [-1, 1]) O(d * 34, -2, 20 + 3 * sin(u * 26 + d), 1.4, C[2]); }, 0.6, 0.82),
  front: () => { const flick = Math.floor(u * 22) % 2, seen = u > 0.42; if (!seen) for (const d of [-1, 1]) { const x = d * 36 - 8; F(flick === (d > 0 ? 1 : 0) ? 0.9 : 0.4, () => bunny(x, -4, 1.05, true)); } fade(() => eye(0, -56, 1.2, so(0.22, 0.4)), 0.7, 0.88); if (seen) { const f = si(0.42, 0.56); fade(() => bunny(-44 + 40 * f, -6, 1.3, false), 0.7, 0.88); } contact(0.56, 0, -8, 13); shock(0.56, 0, -8, 44, C[3], 3); },
};
const paradox = { is: "Bốn bóng thỏ chập chờn quanh địch, mắt mở ra thì chỉ một bản thật đá xuống", d: 1.15,
  front: () => { const g = so(0, 0.18); if (u < 0.56) for (let i = 0; i < 4; i++) { const an = (i / 4) * TAU + u * 3; F((Math.floor(u * 26) + i) % 2 ? 0.85 : 0.3, () => bunny(cos(an) * 48, -4 + sin(an) * 30, g, true)); } fade(() => eye(0, -62, 2 * so(0.3, 0.42), so(0.42, 0.56)), 0.72, 0.9); const f = si(0.56, 0.68); if (u >= 0.56) fade(() => bunny(-52 + 50 * f, -46 + 40 * f, 1.8, false), 0.82, 0.96); if (f > 0 && f < 1) swath((k) => [-52 + 52 * k * f, -46 + 42 * k * f], 12, 0, 1, X.ice, WHITE, C[2], 10); contact(0.68, 0, -6, 18); shock(0.68, 0, -6, 64, X.ice, 5); },
  back: () => hush(up(0, 0.12, 0.76, 0.94), 100) };
const moonRun = { front: () => { const g = so(0, 0.2); fade(() => { D(0, -60, 26 * g, X.gold); D(8, -66, 5 * g, X.straw); D(-9, -52, 4 * g, X.straw); }, 0.7, 0.9); for (let i = 0; i < 3; i++) { const f = si(0.24 + i * 0.12, 0.42 + i * 0.12), x = (i - 1) * 46; if (f > 0 && f < 1) bunny(x * (1 - f), -60 + 54 * f, 1.1, i !== 2); contact(0.42 + i * 0.12, x * 0.08, -8, 9 + i * 3); } shock(0.66, 0, -8, 60, C[3], 5); thrown(0.66, 14, -PI / 2, TAU, 70, (x, y, i) => star(x, y, 4, i, i % 2 ? X.gold : WHITE), { y: -8 }); }, back: () => hush(up(0, 0.1, 0.72, 0.92), 88) };

// ---- Homura: the hourglass shield stops the world, the guns hang, then everything lands at once
const hourglass = (x, y, k, rot) => W(x, y, k, rot, () => { D(0, 0, 18, X.black); D(0, 0, 16, X.steel); D(0, 0, 13, X.iron); for (const d of [-1, 1]) { B(-10, d * 11, 10, d * 11, 3, X.gold); P([[-8, d * 10], [8, d * 10], [0, 0]], C[2]); P([[-5, d * 9], [5, d * 9], [0, d * 2]], d > 0 ? C[3] : WHITE); } });
const shell = (x, y, an, k = 1) => W(x, y, k, an, () => { B(-14, 0, -6, 0, 1.6, C[2]); B(-6, 0, 3, 0, 6, X.black); B(-5, 0, 2, 0, 3.6, X.gold); D(3, 0, 2.6, X.bone); });
const pipe = (x, y, an) => W(x, y, 1, an, () => { B(-9, 0, 9, 0, 10, X.black); B(-9, 0, 9, 0, 6.6, X.iron); for (const q of [-6, 6]) B(q, -4, q, 4, 2, X.steel); L(9, 0, 15, -6, X.straw); D(15, -6, 2.4, X.orange); });
const hung = (t0, t1, n) => { for (let i = 0; i < n; i++) { const an = (i / n) * TAU + 0.3, a = so(t0 + i * 0.015, t0 + 0.12 + i * 0.015), f = si(t1, t1 + 0.09), r = (44 + 14 * (i % 2)) * (1 - f) + 4; if (a <= 0 || f >= 1) continue; const x = -80 * (1 - a) + cos(an) * r * a, y = sin(an) * r * 0.72 * a - 8; (i % 4 === 3 ? pipe : shell)(x, y, a < 1 ? 0 : an + PI); } };
const boomHomura = (t) => { contact(t, 0, -8, 21); shock(t, 0, -8, 72, C[3], 6); const g = s(t, t + 0.3); if (g > 0 && g < 1) for (let i = 0; i < 9; i++) { const an = (i / 9) * TAU, r = 16 + 34 * so(t, t + 0.3); D(cos(an) * r, -8 + sin(an) * r * 0.7, 10 * (1 - g) + 2, i % 3 ? X.orange : i % 2 ? X.purple : X.gold, 1 - g); } };
const stopped = { is: "Khiên đồng hồ cát lật, thế giới xám đứng hình, đạn và bom ống treo quanh địch rồi nổ dồn", d: 1.15,
  front: () => { const turn = so(0.04, 0.2) * PI; fade(() => hourglass(-78, -22, 1.5, turn), 0.7, 0.88); hung(0.16, 0.62, 14); boomHomura(0.7); },
  back: () => { const g = up(0.14, 0.22, 0.66, 0.72); if (g > 0) F(g, () => { D(0, -8, 74, X.iron, 0.55); O(0, -8, 74, 2, X.steel); O(0, -8, 62, 1, X.steel); }); } };
const homuraEnd = { front: () => { fade(() => hourglass(-76, -18, 1.3, so(0, 0.18) * PI), 0.66, 0.84); hung(0.08, 0.44, 8); boomHomura(0.52); }, back: () => { const g = up(0.06, 0.14, 0.48, 0.54); if (g > 0) F(g, () => { D(0, -8, 66, X.iron, 0.55); O(0, -8, 66, 2, X.steel); }); thrown(0.54, 10, -PI / 2, TAU, 74, (x, y, i) => swath((k) => [x - 10 + 20 * k, y + sin(k * 6 + i) * 5], 4, 0, 1, X.purple, C[3], C[1], 6), { y: -8 }); } };

// ---- Kurumi: the Roman dial, two old flintlocks and the hands in her shadow
const numeral = (x, y, i) => { const n = [1, 2, 3, 2, 1, 2, 3, 4, 2, 1, 2, 2][i]; for (let j = 0; j < n; j++) B(x + (j - (n - 1) / 2) * 3, y - 4, x + (j - (n - 1) / 2) * 3 + (i > 7 ? 2 : 0), y + 4, 1.6, X.gold); };
const flintlock = (x, y, k, an) => W(x, y, k, an, () => { P([[-22, 4], [-14, -4], [6, -5], [6, 3], [-8, 4], [-14, 16], [-22, 14]], X.black); P([[-20, 5], [-13, -2], [4, -3], [4, 1], [-9, 2], [-15, 14], [-20, 12]], X.brown); B(2, -2, 30, -2, 6, X.black); B(2, -2, 29, -2, 3.4, X.gold); B(-6, -5, -2, -10, 3, X.iron); D(30, -2, 2.4, X.black); });
const shadowHand = (x, ht, lean) => { if (ht < 4) return; B(x, 27, x + lean, 27 - ht, 6, X.black); for (let j = -2; j <= 2; j++) B(x + lean, 27 - ht, x + lean + j * 3.6, 19 - ht - 3 * (2 - Math.abs(j)), 2.4, X.black); L(x - 1, 26, x + lean - 1, 28 - ht, X.wine); };
const kurumi = { is: "Mặt số La Mã hiện sau lưng địch, hai súng hỏa mai cổ khai hỏa, bóng đen mọc tay", d: 1.15,
  front: () => { fade(() => { for (const d of [-1, 1]) flintlock(-70, -8 + d * 22, 1.2 * so(0.06, 0.2), -d * 0.24); }, 0.56, 0.7); for (let i = 0; i < 2; i++) { const [x, y, f] = flyTo(0.34 + i * 0.08, 0.48 + i * 0.08, -34, -34 + i * 44, 0, -8); if (f > 0 && f < 1) { B(x - 18, y, x, y, 4, X.red); D(x, y, 4, WHITE); } contact(0.48 + i * 0.08, 0, -8, 13); } const g = so(0.58, 0.72); fade(() => [-30, -14, 16, 32].forEach((x, i) => shadowHand(x, (28 + 14 * (i % 2)) * g, -x * 0.35)), 0.8, 0.95); },
  back: () => { hush(up(0, 0.1, 0.74, 0.94), 92); const g = so(0, 0.22); fade(() => { O(0, -16, 62 * g, 4, X.gold); O(0, -16, 44 * g, 1.6, X.red); for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU - PI / 2 + TAU / 12; numeral(cos(an) * 53 * g, -16 + sin(an) * 53 * g, i); } B(0, -16, ...at(0, -16, u * 9 - PI / 2, 44 * g), 4, X.red); B(0, -16, ...at(0, -16, u * 1.6 - PI / 2, 30 * g), 5, X.gold); E(0, 27, 52 * so(0.4, 0.6), 7, X.black); }, 0.78, 0.98); } };

// ---- Madoka: the branch bow, one pink arrow that becomes a rain of stars, the falling shoes
const branchBow = (x, y, k, draw) => W(x, y, k, 0, () => { const limb = [[0, -34], [10, -22], [8, -10], [2, 0], [8, 10], [10, 22], [0, 34]]; for (let i = 0; i < 6; i++) { B(...limb[i], ...limb[i + 1], 5.4, X.black); B(...limb[i], ...limb[i + 1], 3, X.brown); } for (const yy of [-34, 0, 34]) { for (let j = 0; j < 5; j++) { const an = (j / 5) * TAU + yy; D((yy ? 0 : 3) + cos(an) * 4.4, yy + sin(an) * 4.4, 3, X.pink); } D(yy ? 0 : 3, yy, 2, X.gold); } L(0, -34, -16 * draw, 0, WHITE); L(-16 * draw, 0, 0, 34, WHITE); });
const arrow = (x, y, an, k) => W(x, y, k, an, () => { B(-30, 0, 0, 0, 7, X.pink); B(-30, 0, 0, 0, 2.6, WHITE); P([[10, 0], [-4, -7], [0, 0], [-4, 7]], WHITE); D(0, 0, 5, X.pink, 0.6); });
const starRain = { is: "Cung cành hoa giương lên, một mũi tên hồng bay vút rồi tách thành mưa sao trút xuống", d: 1.15,
  front: () => { fade(() => branchBow(-74, -6, 1.15, 1 - s(0.2, 0.24)), 0.52, 0.68); const [x, y, f] = flyTo(0.22, 0.4, -66, -8, -8, -76); if (f > 0 && f < 1) arrow(x, y, -0.86, 1.3); const g = s(0.4, 0.5); if (g > 0 && g < 1) { D(-4, -78, 14 * (1 - g) + 2, WHITE); O(-4, -78, 36 * g, 3, X.pink); } for (let i = 0; i < 11; i++) { const t = 0.44 + i * 0.022, q = si(t, t + 0.16), tx = ((i * 0.618) % 1 - 0.5) * 66; if (q > 0 && q < 1) { const px = -4 + (tx + 4) * q, py = -76 + 98 * q; B(px - (tx + 4) * 0.2, py - 18, px, py, 3, X.pink); star(px, py, 6, i + u * 8, i % 2 ? X.straw : WHITE); } else if (q >= 1) { const l = s(t + 0.16, t + 0.34); if (l < 1) { O(tx, 22, 3 + 11 * l, 2, X.pink, 1 - l); glint(tx, 20 - 8 * l, 4 * (1 - l)); } } } },
  back: () => hush(up(0, 0.12, 0.78, 0.95), 92) };
const shoe = (x, y, k, rot) => W(x, y, k, rot, () => { B(-6, -24, -2, -6, 9, X.black); B(-6, -24, -2, -6, 5.4, X.bone); P([[-12, -8], [2, -10], [18, -2], [19, 6], [-12, 7]], X.black); P([[-10, -6], [2, -7], [15, -1], [16, 3], [-10, 4]], X.pink); B(-12, 8, 19, 8, 2.6, WHITE); B(-2, -8, 3, 1, 2.6, X.red); D(3, -5, 2.6, X.gold); });
const starShoes = {
  front: () => { const f = si(0.06, 0.34), x = -36 + 34 * f, y = -76 + 66 * f; fade(() => shoe(x, y, 1.4, 0.5), 0.5, 0.68); for (let i = 1; i < 6; i++) { const q = f - i * 0.12; if (q > 0 && u < 0.5) star(-36 + 34 * q - 6, -76 + 66 * q - 10, 7 - i, i + u * 9, i % 2 ? X.gold : X.pink); } contact(0.34, 0, -6, 14); shock(0.34, 0, -6, 46, X.pink, 4); thrown(0.35, 12, -PI / 2, 4.4, 68, (x0, y0, i) => star(x0, y0, 5, i + u * 6, i % 2 ? X.straw : X.pink), { y: -6 }); },
  back: () => { const g = so(0.34, 0.5); if (g > 0) fade(() => star(0, -6, 34 * g, u * 2, X.straw), 0.56, 0.8); },
};

// ---- Furina: the velvet curtain, the trapdoor and the little water troupe
const curtain = (open, top = -72) => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const x = d * (36 + 30 * open + i * 11); P([[x - 7, top], [x + 7, top], [x + 7 + d * 3, 26], [x - 7 + d * 3, 26]], i % 2 ? X.blue : C[1]); L(x - 5, top, x - 5 + d * 3, 25, C[3]); } B(-96, top, 96, top, 8, X.blue); for (let i = -11; i <= 11; i++) D(i * 8.4, top + 6, 3.4, X.gold); };
const seahorse = (x, y, k, flip) => W(x, y, k, 0, () => { const pts = [[8, -16], [0, -18], [-4, -10], [2, -2], [3, 7], [-4, 13], [-10, 9], [-7, 4]]; for (let i = 0; i < 7; i++) { const w = i < 5 ? 10 - i : 4; B(...pts[i], ...pts[i + 1], w + 3, X.blue); B(...pts[i], ...pts[i + 1], w, X.ice); } B(6, -16, 17, -13, 5, X.blue); B(6, -16, 16, -13, 2.6, X.ice); D(3, -18, 2, X.black); for (let i = 0; i < 3; i++) P([[-4 - i, -12 + i * 6], [-12, -10 + i * 6], [-3, -6 + i * 6]], C[2]); }, 1, flip);
const crab = (x, y, k) => W(x, y, k, 0, () => { for (const d of [-1, 1]) { for (let i = 0; i < 3; i++) B(d * 8, 2 + i * 2, d * (18 - i), 9 + i * 2, 2.4, X.blue); B(d * 9, -2, d * 17, -12, 4, X.blue); P([[d * 14, -12], [d * 22, -22], [d * 19, -13], [d * 25, -15], [d * 20, -8]], X.ice); } E(0, 0, 13, 9, X.blue); E(0, -1, 11, 7, X.ice); for (const d of [-1, 1]) { B(d * 3, -6, d * 4, -12, 2, X.ice); D(d * 4, -12, 2.2, X.black); } });
const octopus = (x, y, k) => W(x, y, k, 0, () => { for (let i = 0; i < 6; i++) { const d = i - 2.5; swath((q) => [d * 4 + d * 5 * q, 2 + 16 * q + sin(q * 6 + i + u * 12) * 3], 5, 0, 1, X.ice, C[3], X.blue, 6); } E(0, -5, 14, 13, X.blue); E(0, -6, 12, 11, X.ice); for (const d of [-1, 1]) { D(d * 5, -4, 3, WHITE); D(d * 5, -4, 1.6, X.black); } O(0, 2, 2.4, 1.2, X.blue); });
const spotlight = (g, x = 0) => { if (g > 0.02) { P([[x - 12, -84], [x + 12, -84], [x + 38, 26], [x - 38, 26]], C[4], 0.22 * g); E(x, 26, 40, 6, C[3], g); } };
const trapdoor = {
  back: () => { fade(() => curtain(so(0, 0.3)), 0.66, 0.9); spotlight(up(0.04, 0.14, 0.66, 0.86)); },
  front: () => { const g = so(0.24, 0.36); fade(() => { if (g > 0) { E(0, 26, 34, 6, X.black); for (const d of [-1, 1]) B(d * 34, 26, d * (34 + 22 * cos(g * 2)), 26 - 28 * g, 6, X.brown); const r = si(0.34, 0.46); P([[-18, 26], [-12, 26 - 66 * r], [0, 36 - 66 * r], [12, 26 - 66 * r], [18, 26]], X.ice, r > 0 ? 0.9 : 0); } }, 0.62, 0.84); contact(0.44, 0, -8, 13); thrown(0.45, 14, -PI / 2, 3, 74, (x, y, i) => drop(x, y, 3 + (i % 3)), { y: -8 }); },
};
const troupe = {
  back: () => { fade(() => curtain(1), 0.64, 0.88); spotlight(up(0, 0.1, 0.62, 0.84)); },
  front: () => { const f = so(0.04, 0.36), hop = (i) => Math.abs(sin(u * 16 + i)) * 7; fade(() => { octopus(-78 + 60 * f, 2 - hop(0), 1.15); seahorse(70 - 46 * f, -6 - hop(2), 1.2, true); crab(2, -66 + 40 * si(0.1, 0.4) - hop(4), 1.15); }, 0.6, 0.82); contact(0.4, 0, -8, 12); shock(0.4, 0, -8, 50, X.ice, 4); thrown(0.41, 16, -PI / 2, TAU, 66, (x, y, i) => drop(x, y, 2.4 + (i % 3)), { y: -8 }); },
};
const opera = { is: "Màn nhung mở dưới đèn rọi, bạch tuộc, cua và cá ngựa nước ra diễn rồi sóng cuốn sân khấu", d: 1.15,
  back: () => { hush(up(0, 0.1, 0.76, 0.94), 100); fade(() => curtain(so(0.02, 0.26), -80), 0.82, 0.98); spotlight(up(0.1, 0.2, 0.74, 0.9)); },
  front: () => { const f = so(0.14, 0.38), r = si(0.48, 0.6), hop = (i) => Math.abs(sin(u * 14 + i)) * 8; fade(() => { octopus(-92 + 56 * f + 34 * r, 2 - hop(0), 1.3); seahorse(92 - 56 * f - 34 * r, -8 - hop(2), 1.35, true); crab(0, -80 + 30 * f + 40 * r - hop(4), 1.25); }, 0.64, 0.74); contact(0.6, 0, -8, 18); shock(0.6, 0, -8, 70, X.ice, 6); const g = so(0.6, 0.72); fade(() => { if (g > 0) for (let i = 0; i < 9; i++) { const x = (i - 4) * 19, ht = (26 + 24 * h(i)) * g; P([[x - 12, 27], [x + (x < 0 ? -8 : 8), 27 - ht], [x + 12, 27]], i % 2 ? X.blue : X.ice); D(x + (x < 0 ? -8 : 8), 27 - ht, 4, WHITE); } }, 0.8, 0.96); } };

// ---- Nami: the three-part staff and the little black cloud
const climaStaff = (x, y, k, an) => W(x, y, k, an, () => { for (let i = 0; i < 3; i++) { const x0 = -36 + i * 25; B(x0, 0, x0 + 21, 0, 6.6, X.black); B(x0, 0, x0 + 21, 0, 3.8, X.blue); D(x0, 0, 3.4, X.orange); D(x0 + 21, 0, 3.4, X.orange); L(x0 + 21, 0, x0 + 25, 0, X.steel); } });
const cloud = (x, y, k) => W(x, y, k, 0, () => { const q = [[-22, 4, 11], [-8, -4, 14], [10, -5, 15], [24, 4, 11], [2, 6, 14]]; for (const [a, b, r] of q) D(a, b, r + 2, X.black); for (const [a, b, r] of q) D(a, b, r, X.iron); for (const [a, b, r] of q) D(a - 3, b - 4, r * 0.55, X.steel); });
const zeus = { is: "Gậy khí tượng ba khúc phóng bong bóng tụ thành mây đen, sét cột đổ xuống kèm mưa", d: 1.15,
  front: () => { fade(() => climaStaff(-72, 2, 1.15, -0.62), 0.58, 0.74); for (let i = 0; i < 5; i++) { const [x, y, f] = flyTo(0.08 + i * 0.04, 0.3 + i * 0.04, -40, -22, -20 + i * 10, -62); if (f > 0 && f < 1) { O(x, y, 5, 1.4, i % 2 ? X.orange : X.ice); glint(x - 1.5, y - 1.5, 2); } } const g = so(0.34, 0.52); fade(() => { if (g > 0) cloud(0, -62, 1.7 * g); }, 0.78, 0.94); if (u > 0.54 && u < 0.76) for (const [x0, x1, w] of [[-18, -8, 3], [2, 0, 7], [22, 9, 3]]) { const pts = [[x0, -48], [x0 + 9, -30], [x0 - 6, -20], [x1 + 8, -4], [x1 - 4, 8], [x1, 24]]; for (let i = 0; i < 5; i++) { B(...pts[i], ...pts[i + 1], w + 3, X.orange); B(...pts[i], ...pts[i + 1], w * 0.6, i % 2 && u % 0.06 < 0.03 ? X.straw : WHITE); } } contact(0.55, 0, 6, 18); shock(0.55, 0, 10, 66, X.straw, 5); if (u > 0.5 && u < 0.92) for (let i = 0; i < 14; i++) { const x = ((i * 0.618) % 1 - 0.5) * 92, y = -46 + ((u * 3.4 + h(i)) % 1) * 66; L(x, y, x - 3, y + 9, X.ice); } },
  back: () => { hush(up(0.2, 0.4, 0.78, 0.94), 100); fade(() => { E(0, 26, 62 * so(0.56, 0.72), 7, X.blue); }, 0.8, 0.96); } };

// ---- Aqua: two paper fans, the tears and the upturned lake
const fan = (x, y, k, an, open) => W(x, y, k, an, () => { for (let i = 0; i < 7; i++) { const a0 = -1.1 * open + (i / 7) * 2.2 * open, a1 = a0 + (2.2 * open) / 7; P([[0, 0], at(0, 0, a0 - PI / 2, 26), at(0, 0, a1 - PI / 2, 26)], i % 2 ? X.bone : X.blue); L(0, 0, ...at(0, 0, a0 - PI / 2, 27), X.black); } D(0, 0, 3, X.gold); });
const jet = (x0, y0, dx, dy, lift, t0, t1) => { const g = so(t0, t1); if (g <= 0) return; fade(() => swath((k) => [x0 + dx * k * g, y0 + dy * k * g - lift * sin(k * g * PI)], 7, s(t1 + 0.14, t1 + 0.34), 1, X.ice, WHITE, X.blue, 12), 0.7, 0.9); };
const cryFace = (x, y, k) => W(x, y, k, 0, () => { D(0, 0, 17, X.black); D(0, 0, 15, X.skin); P([[-16, -2], [-13, -15], [0, -19], [13, -15], [16, -2], [8, -9], [0, -6], [-8, -10]], X.blue); O(3, -21, 6, 2.6, X.ice); for (const d of [-1, 1]) { L(d * 9, -2, d * 3, 1, X.black); L(d * 9, 3, d * 3, 1, X.black); B(d * 6, 3, d * 8, 14, 4.4, X.ice); } E(0, 9, 4.6, 4 + 2 * sin(u * 24), X.black); });
const crying = {
  front: () => { fade(() => cryFace(-46, -30, 1.35 * so(0, 0.14)), 0.62, 0.8); for (const d of [-1, 1]) { jet(-46 + d * 10, -28, 46 - d * 10, 20, 30 + d * 10, 0.16, 0.44); jet(-46 + d * 14, -26, d * 30, 50, 34, 0.24, 0.5); } contact(0.44, 0, -8, 13); thrown(0.45, 16, -PI / 2, TAU, 60, (x, y, i) => drop(x, y, 2.4 + (i % 3)), { y: -8 }); },
  back: () => { const g = so(0.4, 0.62); if (g > 0) fade(() => { E(0, 26, 56 * g, 8 * g, X.blue); E(0, 25, 40 * g, 4 * g, X.ice); }, 0.7, 0.94); },
};
const sneeze = {
  front: () => { fade(() => fan(-62, 4, 1.3, 1.1, 0.3 + 0.7 * so(0.04, 0.24)), 0.56, 0.74); const g = so(0.28, 0.46); if (g > 0) fade(() => { for (let i = 0; i < 9; i++) { const an = (i - 4) * 0.14, r = 30 + 58 * g - (i % 3) * 8; drop(-54 + cos(an) * r, -8 + sin(an) * r * 1.3, 3.4 + (i % 3)); } for (const d of [-1, 1]) swath((k) => [-54 + 58 * k * g, -8 + d * 22 * k * g], 8, s(0.42, 0.62), 1, X.ice, WHITE, X.blue, 10); }, 0.62, 0.82); contact(0.46, 0, -8, 14); shock(0.46, 0, -8, 46, X.ice, 4); },
  back: () => fade(() => { for (const [x, y, r] of [[-70, -36, 8], [-56, -46, 6], [-44, -52, 4]]) O(x, y, r * so(0.1, 0.3), 2, X.ice); }, 0.4, 0.6),
};
const bucket = (x, y, k, rot) => W(x, y, k, rot, () => { P([[-18, -16], [18, -16], [13, 16], [-13, 16]], X.black); P([[-15, -13], [15, -13], [11, 13], [-11, 13]], X.brown); for (const yy of [-8, 7]) B(-15, yy, 15, yy, 3, X.gold); E(0, -16, 17, 4, X.blue); });
const deluge = { is: "Hai quạt giấy tung trò ảo thuật, rồi cả hồ nước đổ ụp xuống trùm màn hình", d: 1.15,
  front: () => { fade(() => { fan(-66, -6, 1.3, -0.5, so(0.02, 0.18)); fan(-56, 16, 1, 0.9, so(0.08, 0.24)); }, 0.5, 0.64); for (const q of [-1, 1]) jet(-58, -8, 54, q * 4, 36 * q + 20, 0.14, 0.34); fade(() => bucket(-8, -70, 1.9 * so(0.24, 0.4), 2.4 * so(0.42, 0.56)), 0.64, 0.76); const g = si(0.48, 0.62); if (g > 0 && u < 0.7) for (const q of [-18, -2, 14]) swath((k) => [-2 + q * k * 1.6, -58 + 84 * k * g], 18, 0, 1, X.ice, WHITE, X.blue, 8); contact(0.62, 0, -6, 20); shock(0.62, 0, 0, 80, X.ice, 7); const w = so(0.62, 0.74); fade(() => { if (w > 0) for (const d of [-1, 1]) { swath((k) => [d * 84 * k * w, 24 - 34 * sin(k * PI) * (1 - w * 0.4)], 12, 0, 1, X.ice, WHITE, X.blue, 12); D(d * 84 * w, 20, 5, WHITE); } }, 0.8, 0.96); },
  back: () => { hush(up(0.1, 0.3, 0.76, 0.94), 110); const w = so(0.62, 0.8); fade(() => { if (w > 0) { E(0, 26, 96 * w, 12 * w, X.blue); E(0, 24, 70 * w, 6 * w, X.ice); } }, 0.82, 0.98); thrown(0.63, 18, -PI / 2, 3.4, 88, (x, y, i) => drop(x, y, 3 + (i % 3)), { y: 10, fall: 80 }); } };
const lotus = { front: () => { fade(() => cryFace(0, -58, 1.3 * so(0, 0.18)), 0.7, 0.9); for (let i = 0; i < 3; i++) for (const d of [-1, 1]) jet(d * 8, -56, d * (22 + i * 16), 78, 26 - i * 6, 0.2 + i * 0.07, 0.42 + i * 0.07); contact(0.55, 0, -8, 16); shock(0.55, 0, -8, 60, X.ice, 5); }, back: () => { const g = so(0.45, 0.7); fade(() => { if (g > 0) { E(0, 26, 72 * g, 10 * g, X.blue); E(0, 24, 50 * g, 5 * g, X.ice); } }, 0.78, 0.96); } };

// ---- Roxy: the wide witch hat, the jewelled staff and volleys of blue water
const hat = (x, y, k, rot = 0) => W(x, y, k, rot, () => { E(0, 6, 30, 7, X.black); E(0, 5, 27, 5, C[1]); P([[-16, 5], [-8, -14], [3, -24], [18, -26], [8, -18], [12, -6], [16, 5]], X.black); P([[-13, 3], [-6, -13], [3, -21], [10, -23], [5, -17], [9, -5], [13, 3]], C[2]); B(-13, 0, 13, 0, 5, X.bone); D(0, 0, 3, X.gold); L(-6, -12, 2, -19, C[3]); });
const rod = (x, y, k, an) => W(x, y, k, an, () => { B(0, 30, 0, -24, 6, X.black); B(0, 30, 0, -24, 3.4, X.brown); O(0, -30, 8, 2.6, X.gold); D(0, -30, 5, X.blue); D(-1.6, -31.6, 1.8, WHITE); });
const orb = (x, y, r, tail) => { for (let i = 3; i > 0; i--) D(x - tail * i * 0.6, y, r * (1 - i * 0.2), X.blue, 0.8); D(x, y, r + 2, X.blue); D(x, y, r, X.ice); D(x - r * 0.3, y - r * 0.3, r * 0.3, WHITE); };
const volleyW = (t0, n) => { for (let i = 0; i < n; i++) { const y0 = -30 + (i % 3) * 16, [x, y, f] = flyTo(t0 + i * 0.05, t0 + 0.16 + i * 0.05, -62, y0, 0, -8 + (y0 + 14) * 0.4); if (f > 0 && f < 1) orb(x, y, 7, 14); contact(t0 + 0.16 + i * 0.05, 0, -8 + (y0 + 14) * 0.4, 8); shock(t0 + 0.16 + i * 0.05, 0, -8 + (y0 + 14) * 0.4, 20, X.ice, 3); } };
const lesson = {
  front: () => { fade(() => { rod(-66, 2, 1.1, 0.5); hat(-78, -36 + 6 * (1 - so(0, 0.16)), 1.15, -0.12); }, 0.66, 0.84); volleyW(0.18, 6); },
  back: () => roll(0.5, 1, 6, 66, X.blue, X.ice),
};
const thunderhead = { is: "Mũ phù thủy rộng vành và trượng đá quý gọi mây tích, loạt cầu nước dồn rồi trụ mưa đổ xuống", d: 1.15,
  front: () => { fade(() => { rod(-68, 4, 1.25, 0.4 + 0.3 * si(0.3, 0.42)); hat(-84, -40, 1.35, -0.15); }, 0.66, 0.82); volleyW(0.2, 7); contact(0.64, 0, -8, 18); shock(0.64, 0, -8, 62, X.ice, 5); if (u > 0.56 && u < 0.84) for (let i = 0; i < 16; i++) { const x = ((i * 0.618) % 1 - 0.5) * 60, y = -52 + ((u * 3.6 + h(i)) % 1) * 68; L(x, y, x, y + 11, i % 3 ? X.ice : X.blue); } },
  back: () => { hush(up(0, 0.15, 0.78, 0.94), 100); const g = so(0.34, 0.54); fade(() => { if (g > 0) { for (const [x, y, r] of [[-30, -60, 15], [-10, -70, 19], [16, -68, 17], [34, -58, 13]]) { D(x, y, (r + 2) * g, X.blue); D(x - 3, y - 3, r * g * 0.8, C[3]); } E(0, 26, 52 * so(0.6, 0.76), 7, X.blue); } }, 0.82, 0.98); } };
const winter = { front: () => { fade(() => { hat(0, -68, 1.7 * so(0, 0.2)); rod(-70, 4, 1.2, 0.5); }, 0.7, 0.9); for (let i = 0; i < 5; i++) { const x = (i - 2) * 17, f = si(0.3 + i * 0.045, 0.46 + i * 0.045); if (f > 0 && f < 1) { P([[x - 7, -70 + 80 * f], [x, -44 + 80 * f], [x + 7, -70 + 80 * f], [x, -78 + 80 * f]], X.ice); L(x, -74 + 80 * f, x, -48 + 80 * f, WHITE); } contact(0.46 + i * 0.045, x, 10, 9); } shock(0.66, 0, 4, 66, X.ice, 5); }, back: () => { hush(up(0, 0.1, 0.74, 0.94), 92); const g = so(0.5, 0.68); fade(() => { if (g > 0) { E(0, 25, 76 * g, 10 * g, X.ice); E(0, 25, 58 * g, 6 * g, X.blue); } }, 0.8, 0.96); } };

// ---- Violet: the typewriter, the letters and the green brooch
const typewriter = (x, y, k) => W(x, y, k, 0, () => { P([[-18, -30], [18, -30], [18, -2], [-18, -2]], X.black); P([[-15, -28], [15, -28], [15, -4], [-15, -4]], X.bone); for (let i = 0; i < 4; i++) L(-11, -23 + i * 5, -11 + 22 * min(1, u * 3 - i * 0.3), -23 + i * 5, X.iron); B(-30, -2, 30, -2, 7, X.black); D(-31, -2, 4, X.steel); D(31, -2, 4, X.steel); P([[-24, 0], [24, 0], [32, 20], [-32, 20]], X.black); P([[-21, 3], [21, 3], [27, 17], [-27, 17]], X.green); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const press = Math.floor(u * 18) % 12 === r * 6 + i ? 2 : 0; D(-20 + i * 8 + r * 3, 7 + r * 7 + press, 3, X.gold); D(-20 + i * 8 + r * 3, 7 + r * 7 + press, 2, X.bone); } });
const envelope = (x, y, k, rot) => W(x, y, k, rot, () => { P([[-13, -9], [13, -9], [13, 9], [-13, 9]], X.black); P([[-11, -7], [11, -7], [11, 7], [-11, 7]], X.bone); L(-11, -7, 0, 2, X.steel); L(11, -7, 0, 2, X.steel); D(0, 1, 3.4, X.red); D(0, 1, 1.2, X.gold); });
const brooch = (x, y, k) => W(x, y, k, 0, () => { E(0, 0, 8, 11, X.gold); E(0, 0, 5.4, 8, X.green); D(-1.6, -2.6, 2, WHITE); G(0, 0, 18, X.leaf, 0.5); });
const letters = { is: "Máy chữ gõ dồn, chùm thư bay tới rồi sáp niêm đỏ đóng dấu, ghim ngọc lục tỏa sáng", d: 1.15,
  front: () => { fade(() => typewriter(-70, 4, 1.25 * so(0, 0.14)), 0.6, 0.76); for (let i = 0; i < 10; i++) { const t = 0.16 + i * 0.038, f = so(t, t + 0.2), an = (i / 10) * TAU, r = 36 - 30 * si(0.66, 0.76); if (f <= 0) continue; fade(() => envelope(-68 + (68 + cos(an) * r) * f, -22 - 34 * sin(f * PI) + (14 + sin(an) * r * 0.75) * f, 0.95, an + (1 - f) * 7), 0.76, 0.9); } const d = si(0.66, 0.76); fade(() => { if (d > 0) { const y = -80 + 72 * d; if (d >= 1) { D(0, -8, 19, X.wine); D(0, -8, 14, X.red); star(0, -8, 8, 0, X.gold); } B(0, y - 40, 0, y - 16, 8, X.brown); D(0, y - 42, 7, X.gold); P([[-13, y - 16], [13, y - 16], [17, y - 7], [-17, y - 7]], X.gold, d < 1 ? 1 : 1 - s(0.78, 0.9)); } }, 0.86, 0.99); contact(0.76, 0, -8, 18); shock(0.76, 0, -8, 62, X.leaf, 5); },
  back: () => { hush(up(0, 0.1, 0.78, 0.94), 96); fade(() => brooch(0, -62, 1.5 * so(0.2, 0.4)), 0.64, 0.86); } };

// ---- Android 18: the flat discs, the hair tucked back and the sphere nothing gets through
const disc = (x, y, r, t) => { E(x, y, r + 3, r * 0.3 + 2.4, X.blue); E(x, y, r, r * 0.3, X.pink); E(x, y, r * 0.55, r * 0.14, WHITE); for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU + t * 26; D(x + cos(an) * (r + 2), y + sin(an) * (r * 0.3 + 2), 1.8, WHITE); } };
const hand = (x, y, k) => W(x, y, k, 0, () => { B(-26, 2, -8, 0, 11, X.black); B(-26, 2, -8, 0, 8, X.blue); E(-2, 0, 8, 9, X.black); E(-2, 0, 6, 7, X.skin); for (let i = 0; i < 4; i++) { B(1, -7 + i * 4.6, 11, -9 + i * 5.6, 4.6, X.black); B(1, -7 + i * 4.6, 10, -9 + i * 5.6, 2.6, X.skin); } });
const twinDiscs = { is: "Hai đĩa khí mỏng hồng-lam xé ngang từ lòng bàn tay, cắt chéo qua địch", d: 1.15,
  front: () => { fade(() => hand(-72, -8, 1.45), 0.52, 0.68); const g = so(0.04, 0.24); if (g > 0 && u < 0.28) disc(-52, -8, 22 * g, u); for (let i = 0; i < 2; i++) { const d = i ? 1 : -1, f = si(0.28 + i * 0.1, 0.5 + i * 0.1), out = so(0.5 + i * 0.1, 0.74 + i * 0.1); if (f <= 0 || out >= 1) continue; const x = -52 + 52 * f + 60 * out, y = -8 + d * 26 * sin(f * PI) + d * 8 * out; swath((k) => [-52 + (x + 52) * k, -8 + d * 26 * sin(f * k * PI)], 6, 0, 1, X.pink, WHITE, X.blue, 10); disc(x, y, 24 * (1 - out * 0.5), u + i); } for (let i = 0; i < 2; i++) { const d = i ? 1 : -1, g2 = so(0.5 + i * 0.1, 0.56 + i * 0.1); fade(() => { if (g2 > 0) { B(-26 * g2, -8 - d * 20 * g2, 26 * g2, -8 + d * 20 * g2, 5, X.pink); L(-26 * g2, -8 - d * 20 * g2, 26 * g2, -8 + d * 20 * g2, WHITE); } }, 0.76, 0.94); contact(0.5 + i * 0.1, 0, -8, 14); } },
  back: () => hush(up(0, 0.1, 0.7, 0.9), 88) };
const hairLock = (x, y, k, t) => W(x, y, k, 0, () => { for (let i = 0; i < 4; i++) swath((q) => [-4 - 30 * q * t + i * 3, -14 + i * 5 + 26 * q * q - 10 * sin(q * PI) * t], 6 - i, 0, 1, X.straw, WHITE, X.brown, 10); });
const barrier = (r, t) => { if (r < 6) return; O(0, -8, r, 3, X.pink); O(0, -8, r - 5, 1.4, X.ice); for (let i = -1; i <= 1; i++) { let q = [i * 0 - r * 0.98, -8 + i * r * 0.42]; for (let j = 1; j <= 12; j++) { const x = -r * 0.98 + (j / 12) * r * 1.96, n = [x * cos(i * 0.4), -8 + i * r * 0.42 + sin((j / 12) * PI) * r * 0.14]; L(...q, ...n, X.ice, 0.7); q = n; } } glint(-r * 0.55, -8 - r * 0.6, 6); G(0, -8, r * 1.1, X.pink, 0.25 * t); };
const tuck = {
  front: () => { fade(() => { hairLock(-60, -22, 1.5, so(0.04, 0.3)); hand(-70 + 8 * so(0.04, 0.3), -4 - 20 * so(0.04, 0.3), 0.9); }, 0.42, 0.56); const g = so(0.3, 0.5); fade(() => barrier(46 * g, 1), 0.66, 0.88); contact(0.46, 0, -8, 12); shock(0.5, 0, -8, 52, X.pink, 3); },
  back: () => { const g = so(0.3, 0.5); fade(() => { if (g > 0) D(0, -8, 44 * g, X.blue, 0.28); }, 0.62, 0.84); },
};
// NEVER TIRED flies from her hand to the boss, so the picture is only what is in the air: disc after disc, none slower than the last.
const never = {
  front: () => { fade(() => { for (let i = 0; i < 4; i++) { const g = so(i * 0.08, 0.14 + i * 0.08); if (g <= 0) continue; const x = 14 - i * 17, y = -8 + [0, -20, 16, -6][i]; swath((k) => [x - 46 * k, y + sin(k * 7 + u * 20) * 3], 6, 0, 1, X.pink, WHITE, X.blue, 8); disc(x, y, (19 - i * 2) * g, u + i); } }, 0.82, 0.98); },
  back: () => fade(() => { O(-6, -8, 40 * so(0.3, 0.6), 1.6, C[2]); }, 0.6, 0.86),
};
const accel = { front: () => { for (let i = 0; i < 7; i++) { const t = 0.08 + i * 0.09, d = i % 2 ? 1 : -1, f = si(t, t + 0.1); if (f > 0 && f < 1) disc(d * 80 * (1 - f), -8 + (i - 3) * 9, 17, u + i); const l = s(t + 0.1, t + 0.2); if (l > 0 && l < 1) { B(-18, -8 + (i - 3) * 9 - d * 8, 18, -8 + (i - 3) * 9 + d * 8, 4 * (1 - l), X.pink); contact(t + 0.1, 0, -8 + (i - 3) * 6, 9); } } shock(0.72, 0, -8, 60, X.pink, 5); }, back: () => { hush(up(0, 0.1, 0.74, 0.92), 84); fade(() => barrier(56 * so(0.1, 0.4), 0.6), 0.74, 0.94); } };

// ---- wiring
const DANCES = {
  obsidian_guardian: { gate },
  quantum_bunny: { card: twoPlaces },
  goddess_hope: { shoes: starShoes },
  hydro_actress: { verdict: trapdoor, encore: troupe },
  water_goddess: { cry: crying, sneeze },
  water_king_mage: { river: lesson },
  cyborg_eighteen: { tuck, never },
};
let seed = 8900;
const drawn = (name, pic, d = pic.d ?? 1.15) => move(name, { is: pic.is ?? name, d, front: pic.front, back: pic.back }, ++seed);
export const giantMaidenStar2 = drawn("giant_maiden star 2", quake);
export const slugHokageStar2 = drawn("slug_hokage star 2", byakugo);
export const obsidianGuardianStar4 = drawn("obsidian_guardian star 4", chasm);
export const quantumBunnyStar2 = drawn("quantum_bunny star 2", paradox);
export const timeRebelStar2 = drawn("time_rebel star 2", stopped);
export const clockSpiritStar2 = drawn("clock_spirit star 2", kurumi);
export const goddessHopeStar2 = drawn("goddess_hope star 2", starRain);
export const hydroActressStar3 = drawn("hydro_actress star 3", opera);
export const stormNavigatorStar3 = drawn("storm_navigator star 3", zeus);
export const waterGoddessStar4 = drawn("water_goddess star 4", deluge);
export const waterKingMageStar3 = drawn("water_king_mage star 3", thunderhead);
export const autoMemoryDollStar4 = drawn("auto_memory_doll star 4", letters);
export const cyborgEighteenStar3 = drawn("cyborg_eighteen star 3", twinDiscs);

/** Pictures that keep their name and length but did not say whose they were. */
const REDRAWN = { sandCoil: null, diamondSkin: null, hundredSeals: seals, aegisBash: aegis, eternalOrbit: moonRun, lotusFist: lotus, frostStar: winter, accelDance: accel };
/** Called by index.js with every heroine picture: swaps in the batch 8 drawings. */
export function redrawBatch8(all) {
  for (const [id, list] of Object.entries(DANCES)) pictures(all[id.replace(/_(\w)/g, (_, c) => c.toUpperCase()) + "Strike"], list);
  const sand = { front: () => { const g = so(0, 0.3); fade(() => { for (let i = 0; i < 46; i++) { const q = (i / 46 + u * 1.6) % 1, an = q * TAU * 3, r = (62 - 46 * q) * g; D(cos(an) * r, 24 - 6 * q + sin(an) * r * 0.3, 3.4 - 2 * q, i % 3 ? X.straw : X.brown); } }, 0.7, 0.9); gideonUp(); }, back: () => { const g = so(0.1, 0.4); fade(() => { E(0, 26, 66 * g, 11 * g, X.brown); E(0, 27, 40 * g, 6 * g, X.black); }, 0.76, 0.96); } };
  const gideonUp = () => { const g = so(0.34, 0.56); if (g > 0) fade(() => { for (const [x, H] of [[-34, 46], [36, 56], [-56, 28], [58, 30]]) column(x, H * g, 12); }, 0.72, 0.92); contact(0.55, 0, 4, 15); };
  const skin = { front: () => { const g = so(0, 0.2), f = si(0.34, 0.5); fade(() => gideon(-46, 10, 1.25 * g, -0.9 + 2.3 * f), 0.7, 0.88); contact(0.5, 8, -6, 18); shock(0.5, 8, -6, 62, X.straw, 5); thrown(0.51, 16, -PI / 2, TAU, 76, (x, y, i) => { P([[x, y - 7], [x + 4, y], [x, y + 7], [x - 4, y]], i % 2 ? X.ice : WHITE); glint(x, y, 4); }, { y: -6 }); }, back: () => { hush(up(0, 0.1, 0.7, 0.9), 84); fade(() => [-44, -22, 26, 46].forEach((x, i) => column(x, (40 + 14 * (i % 2)) * so(0.14, 0.4), 11)), 0.72, 0.94); } };
  for (const [name, pic] of Object.entries({ ...REDRAWN, sandCoil: sand, diamondSkin: skin, slugHokageFinish: tsunadeEnd, timeRebelFinish: homuraEnd })) {
    const m = all[name], own = drawn(m.meta.name, pic, m.meta.duration);
    m.draw = own.draw; m.drawBack = own.drawBack;
    // The new picture is drawn around its target: it is no longer a thing launched from the hero's hand.
    Object.assign(m.meta, { size: [220, 170], origin: [110, 106], tags: m.meta.tags.filter((t) => t !== "directional") });
  }
}
