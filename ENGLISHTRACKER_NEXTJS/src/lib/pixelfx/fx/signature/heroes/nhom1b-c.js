// Rengoku, Zenitsu, Giyu and Vegeta. Rengoku's first ultimate and finisher were already redrawn, so he gets four
// techniques; the other three get a first ultimate, a finisher and two techniques.
import { u, C, h, X, s, so, si, up, B, L, D, E, O, S as P, G, W, F, Z, flame, puff, move, sin, cos, PI, abs, max, min, TAU, WHITE, clamp } from "./_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath, curve } from "./_blow.js";
import { IN, out, ring, spikes, strikeAt, orb, spike, dress, knuckle, openHand } from "./nhom1b-kit.js";

const motes = (t0, n, speed, c, c2 = WHITE, fall = 20) => thrown(t0, n, -PI / 2, TAU, speed, (x, y, i, k) => D(x, y, 2.8 * (1 - k) + 0.5, i % 2 ? c : c2), { fall, y: -4 });
const chips = (t0, n, speed, y = 16) => thrown(t0, n, -PI / 2, 3, speed, (x, Y, i) => P([[x - 4, Y + 2], [x - 1, Y - 4], [x + 5, Y - 1], [x + 1, Y + 3]], i % 3 ? X.iron : X.steel), { y, fall: 92 });

// ---- Rengoku: flames painted as tongues, red outside and gold within
const tongue = (x, y, H, w, lean = 0) => { if (H < 3) return; const q = (k) => [x + lean * H * k * k + sin(u * 30 + x + k * 5) * 3 * k, y - H * k]; for (const [g, c, hk] of [[1, X.red, 1], [0.66, X.orange, 0.78], [0.34, X.gold, 0.55]]) P([[x - w * g, y], [q(hk * 0.45)[0] - w * g * 0.8, q(hk * 0.45)[1]], q(hk), [q(hk * 0.45)[0] + w * g * 0.8, q(hk * 0.45)[1]], [x + w * g, y]], c); };
const fireArc = (f, w, from, to) => { swath(f, w, from, to, X.orange, X.gold, X.wine, 16); for (let i = 0; i < 7; i++) { const k = from + (to - from) * (i + 0.5) / 7; if (to - from > 0.1) { const [x, y] = f(k); tongue(x, y, 9 + 9 * h(i), 4.6, -0.5); } } };
const embers = (t0, n = 12, speed = 74) => motes(t0, n, speed, X.orange, X.gold, -16);

// ---- Zenitsu: gold lightning in straight angles
const goldBolt = (x0, y0, x1, y1, w, k = 1) => { if (k <= 0.02) return; const m1 = [x0 + (x1 - x0) * 0.42 + (y1 - y0) * 0.14, y0 + (y1 - y0) * 0.42 - (x1 - x0) * 0.14], m2 = [x0 + (x1 - x0) * 0.56 - (y1 - y0) * 0.1, y0 + (y1 - y0) * 0.56 + (x1 - x0) * 0.1], V = [[x0, y0], m1, m2, [x1, y1]], n = 3 * k; for (const [g, c] of [[4, C[0]], [1.6, X.gold], [-w * 0.6, WHITE]]) for (let i = 0; i < 3; i++) { const t = min(1, n - i); if (t <= 0) break; B(V[i][0], V[i][1], V[i][0] + (V[i + 1][0] - V[i][0]) * t, V[i][1] + (V[i + 1][1] - V[i][1]) * t, max(1, w + g), c); } };
/** A golden dragon of lightning along path f. */
const thunderDragon = (f, from, to, w) => { if (to - from < 0.03) return; const V = Array.from({ length: 19 }, (_, i) => { const k = from + (to - from) * i / 18; return [...f(k), w * (0.25 + 0.75 * (i / 18))]; }); for (const [g, c] of [[5, C[0]], [1, X.gold], [-w * 0.55, WHITE]]) for (let i = 0; i < 18; i++) B(V[i][0], V[i][1], V[i + 1][0], V[i + 1][1], max(1, V[i][2] + g), c); for (let i = 2; i < 17; i += 3) Z(V[i][0], V[i][1], V[i][0] + (i % 2 ? 14 : -14), V[i][1] - 15, 7, i + ((u * 18) | 0), 1, X.gold); const [hx, hy] = f(to), [bx, by] = f(to - 0.05), an = Math.atan2(hy - by, hx - bx); W(hx, hy, w / 13, an, () => { P([[-12, -12], [8, -13], [28, -5], [14, -1], [27, 6], [6, 13], [-12, 11]], C[0]); P([[-10, -9], [7, -10], [23, -5], [9, -1], [22, 5], [5, 10], [-10, 8]], X.gold); for (const d of [-1, 1]) B(-6, d * 9, -28, d * 24, 4, X.gold); D(5, -5, 2.6, WHITE); }, 1, false); };

// ---- Giyu: water with a white crest
const water = (f, w, from, to) => { if (to - from < 0.03) return; swath(f, w, from, to, X.blue, X.ice, C[0], 18); for (let i = 0; i < 8; i++) { const k = from + (to - from) * (i + 0.5) / 8, [x, y] = f(k); D(x, y - w * 0.5 - 2 * sin(u * 26 + i), 2.6, WHITE); } };
const drops = (t0, n = 14, speed = 72) => thrown(t0, n, -PI / 2, 3.2, speed, (x, y, i, k) => { D(x, y, 3 * (1 - k) + 0.5, i % 3 ? X.ice : X.blue); L(x, y - 4 * (1 - k), x, y, WHITE); }, { y: 4, fall: 80 });
const waterDragon = (f, from, to, w) => { if (to - from < 0.03) return; const V = Array.from({ length: 21 }, (_, i) => { const k = from + (to - from) * i / 20; return [...f(k), w * (0.2 + 0.8 * (i / 20))]; }); for (const [g, c] of [[5, C[0]], [0, X.blue], [-w * 0.45, X.ice]]) for (let i = 0; i < 20; i++) B(V[i][0], V[i][1], V[i + 1][0], V[i + 1][1], max(1, V[i][2] + g), c); for (let i = 1; i < 20; i += 2) { const [x, y, r] = V[i]; spike(x, y - r * 0.4, x - 6, y - r * 0.9 - 4, 3, WHITE, X.ice); } const [hx, hy] = f(to), [bx, by] = f(to - 0.05), an = Math.atan2(hy - by, hx - bx); W(hx, hy, w / 14, an, () => { P([[-12, -13], [9, -14], [29, -6], [14, -1], [28, 7], [6, 14], [-12, 12]], C[0]); P([[-10, -10], [8, -11], [24, -6], [9, -1], [23, 6], [5, 11], [-10, 9]], X.blue); for (const d of [-1, 1]) B(-6, d * 10, -30, d * 22, 4, X.ice); D(5, -5, 3, WHITE); P([[12, -1], [20, -4], [18, 1]], WHITE); }); };

// ---- Vegeta: light held between two hands, and what it does when let go
const beam = (x0, y, x1, w) => { if (x1 - x0 < 4 || w < 1) return; const wob = 1 + 0.08 * sin(u * 60); B(x0, y, x1, y, w * wob + 8, X.wine); B(x0, y, x1, y, w * wob, X.orange); B(x0, y, x1, y, w * 0.68, X.gold); B(x0, y, x1, y, w * 0.32, WHITE); for (let i = 0; i < 5; i++) { const x = x0 + ((u * 420 + i * 47) % (x1 - x0)); L(x, y - w * 0.62 - 3, x + 18, y - w * 0.62 - 3, X.gold); L(x - 9, y + w * 0.62 + 3, x + 9, y + w * 0.62 + 3, X.orange); } D(x1, y, w * 0.72, X.gold); D(x1, y, w * 0.4, WHITE); };
const sun = (x, y, r, c = X.gold, rim = X.orange) => { if (r < 2) return; G(x, y, r * 2, rim, 0.6); orb(x, y, r, c, rim, X.straw); };

export const PICTURES = {
  flamePillar: {
    // Unknowing Fire: one low dash, and the floor burns where he passed.
    unknowing: {
      back: () => { const g = so(0.04, IN + 0.1); F(out(0.6, 0.88), () => { for (let i = 0; i < 9; i++) { const x = -94 + i * 17; if (-94 + 150 * g > x) tongue(x, 26, (20 + 16 * h(i)) * (0.6 + 0.4 * sin(u * 20 + i)), 7, -0.4); } }); },
      front: () => { const f = si(0.04, IN), x = -100 + 150 * so(0.04, IN + 0.08); F(out(0.44, 0.68), () => fireArc((k) => [-100 + (x + 100) * k, 14 - 26 * k], 15 * out(0.34, 0.6), s(0.26, 0.6), 1)); void f; strikeAt(IN, 4, -4, 13, X.gold); embers(IN, 12); scar(IN, -80, 40, 4); },
    },
    // Rising Scorching Sun: the blade comes up and the sun comes with it.
    rising: {
      back: () => { const g = so(IN, IN + 0.14); F(out(0.58, 0.86), () => { sun(10, -34 - 12 * s(IN, 0.8), 26 * g, X.orange, X.red); for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + u * 2; spike(10 + cos(an) * 30 * g, -34 + sin(an) * 30 * g, 10 + cos(an) * 56 * g, -34 + sin(an) * 56 * g, 5, X.gold, X.red); } }); },
      front: () => { const g = so(0.06, IN + 0.04); F(out(0.46, 0.7), () => fireArc((k) => { const an = 2.6 - 3.9 * k; return [-18 + cos(an) * 42, -8 + sin(an) * 40]; }, 17 * out(0.36, 0.62), s(0.3, 0.62), g)); strikeAt(IN, 4, -6, 13, X.gold); embers(IN, 12); },
    },
    // Blazing Universe: half a sun brought down overhead.
    universe: {
      back: () => { const g = up(IN - 0.02, IN + 0.06, 0.6, 0.88); F(g, () => { for (let i = 0; i < 9; i++) { const x = (i - 4) * 15; tongue(x, 26, (46 - abs(i - 4) * 7) * (0.8 + 0.2 * sin(u * 26 + i)), 9, (i - 4) * 0.08); } }); ring(IN, 0, 25, 70, X.orange, 6, 0.24); },
      front: () => { const g = si(0.04, IN); F(out(0.44, 0.68), () => fireArc((k) => { const an = -2.9 + 3.1 * k; return [-13 + cos(an) * 42, -6 + sin(an) * 50]; }, 22 * out(0.32, 0.6), s(0.24, 0.58), g)); strikeAt(IN, 2, 0, 15, X.gold); embers(IN, 14, 88); chips(IN, 8, 58); scar(IN, -44, 32, 5); },
    },
    // Blooming Flame Undulation: a ring of petals of fire turning round him and the target.
    undulation: {
      back: () => { const g = so(0, 0.2); F(out(0.6, 0.86), () => { for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + u * 7; if (sin(an) < 0) tongue(cos(an) * 56 * g, 6 + sin(an) * 20, 30 * g, 8, -0.3); } }); },
      front: () => { const g = so(0, 0.2); F(out(0.56, 0.82), () => { for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + u * 7; if (sin(an) >= 0) tongue(cos(an) * 56 * g, 8 + sin(an) * 18, 14 * g, 6, -0.3); } swath((k) => { const an = u * 11 + k * 3.6; return [cos(an) * 46, -6 + sin(an) * 20]; }, 9, 0, 1, X.orange, X.gold, X.wine, 16); }); strikeAt(IN, 0, -6, 12, X.gold); embers(0.34, 14); },
    },
  },
  thunderRonin: {
    // Sixfold: six passes, one breath.
    sixfold: {
      back: () => { const g = up(IN, IN + 0.05, 0.56, 0.82); F(g, () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.25; goldBolt(0, -4, cos(an) * 68, -4 + sin(an) * 46, 4); } }); ring(IN + 0.14, 0, -6, 66, X.gold, 6); },
      front: () => { for (let i = 0; i < 6; i++) { const t = 0.04 + i * 0.055, d = i % 2 ? -1 : 1, y = -30 + i * 10, g = so(t, t + 0.06); if (g > 0) F(out(t + 0.1, t + 0.22), () => goldBolt(-d * 58, y, d * 58, -8 - y * 0.6, 5, g)); if (i % 2) contact(t + 0.05, 0, -4, 8); } strikeAt(0.4, 0, -4, 13, X.gold); motes(0.42, 12, 66, X.gold); },
    },
    // Distant Thunder: first it is far away. Then it is not.
    distant: {
      back: () => { for (let i = 0; i < 3; i++) ring(i * 0.07, -64, -48, 24 + i * 6, X.gold, 3, 1, 0.22); F(out(0.6, 0.86), () => { for (let i = 0; i < 4; i++) puff(-84 + i * 17, -52 + (i % 2) * 6, 11 * so(0, 0.14), C[0], C[1]); }); ring(IN, 0, 2, 58, X.gold, 6); },
      front: () => { const g = si(IN - 0.1, IN); if (g > 0) F(out(0.42, 0.66), () => { goldBolt(-70, -48, 2, -2, 9, g); Z(-70, -48, 2, -2, 14, (u * 22) | 0, g, X.gold); }); strikeAt(IN, 2, -2, 15, X.gold); thrown(IN, 10, 0, 2.6, 72, (px, py, i, k) => goldBolt(px, py, px + 12 * (1 - k), py + (i % 2 ? 9 : -9), 2.4), { x: 4 }); },
    },
  },
  waterBreather: {
    // Water Surface Slash: one level cut, and the water follows the edge.
    surface: {
      back: () => { const g = up(IN, IN + 0.08, 0.56, 0.84); F(g, () => { for (let i = 0; i < 7; i++) { const x = -54 + i * 18; spike(x, 6, x + 8, 6 - (22 + 16 * h(i)) * g, 8, X.blue, C[0], X.ice); } }); },
      front: () => { const g = so(0.06, IN + 0.06); F(out(0.5, 0.74), () => water((k) => [-88 + 168 * k, -2 + 9 * sin(k * TAU + u * 9)], 14 * out(0.38, 0.66), s(0.3, 0.68), g)); strikeAt(IN, 2, -2, 13, X.ice); drops(IN); },
    },
    // Water Wheel: the whole body turns over with the blade out.
    wheel: {
      back: () => { const g = so(0, IN); F(out(0.56, 0.82), () => water((k) => { const an = k * TAU + u * 14; return [cos(an) * 44, -12 + sin(an) * 40]; }, 9 * g, 0.45, 1)); },
      front: () => { const f = si(0, IN), x = -66 + 62 * f; F(out(0.46, 0.7), () => water((k) => { const an = k * TAU * 0.8 + u * 18; return [x + cos(an) * 30, -10 + sin(an) * 30]; }, 11 * out(0.34, 0.66), 0, 1)); strikeAt(IN, 2, -6, 13, X.ice); drops(IN); scar(IN, -30, 30, 3); },
    },
  },
  kiMaster: {
    // Big Bang: one perfect sphere, pushed with one hand.
    bigbang: {
      back: () => { const g = so(IN, IN + 0.16); F(out(0.56, 0.86), () => { sun(2, -6, 46 * g, X.orange, X.wine); ring(IN, 2, -6, 76, X.gold, 7); ring(IN + 0.08, 2, -6, 56, WHITE, 4); }); },
      front: () => { const f = si(0.08, IN), x = -62 + 64 * f; F(out(0.24, 0.42), () => openHand(-72, -6, 13)); F(out(IN + 0.04, IN + 0.2), () => sun(f > 0 ? x : -54, -6, 6 + 8 * so(0, IN), X.ice, X.blue)); strikeAt(IN, 2, -6, 14, X.gold); motes(IN + 0.04, 14, 78, X.gold, X.orange); },
    },
    // Final Explosion: everything he has, outwards from where he stands the target.
    explosion: {
      back: () => { const g = so(IN, IN + 0.2); F(out(0.6, 0.88), () => { const r = 14 + 56 * g; P(curve((k) => [-cos(k * PI) * r, 25 - sin(k * PI) * r * 1.05], 20), X.wine); P(curve((k) => [-cos(k * PI) * r * 0.84, 25 - sin(k * PI) * r * 0.88], 20), X.orange); P(curve((k) => [-cos(k * PI) * r * 0.56, 25 - sin(k * PI) * r * 0.6], 16), X.gold); }); ring(IN, 0, 25, 92, X.gold, 6, 0.22); },
      front: () => { const c = so(0, IN); for (let i = 0; i < 8; i++) { const an = -PI * (i + 0.5) / 8, r = 62 * (1 - c) + 14; if (c < 1) L(cos(an) * r, 18 + sin(an) * r, cos(an) * (r + 11), 18 + sin(an) * (r + 11), i % 2 ? X.gold : X.orange); } strikeAt(IN, 0, 4, 14, X.gold); chips(IN, 14, 92); roll(IN, 0, 10, 92, X.iron, X.steel); },
    },
  },
};

const dragonPath = (k) => { const an = -2.6 + k * 7.4, r = 78 * (1 - k * 0.72); return [cos(an) * r, -26 + sin(an) * r * 0.55 + 26 * k * k]; };
export const thunderRoninStar1 = move("thunder ronin star 1", {
  is: "Trời tối sầm, một con rồng sét vàng cuộn vòng quanh boss rồi bổ đầu xuống, để lại những nhánh sét trên sàn", d: 1.3,
  tell: () => { for (let i = 0; i < 4; i++) puff(-66 + i * 44, -70 + (i % 2) * 6, 17 * so(i * 0.08, 0.6), C[0], C[1]); const g = so(0.3, 0.9); goldBolt(-60, -62, -34, -46, 4, up(0.4, 0.46, 0.54, 0.62)); goldBolt(52, -64, 30, -44, 4, up(0.62, 0.68, 0.76, 0.84)); E(-70, 25, 24 * g, 4 * g, X.gold); for (let i = 0; i < 6; i++) Z(-70 + (i - 3) * 4, 22, -70 + (i - 3) * 9, 22 - 20 * g, 5, i + ((u * 20) | 0), g, X.gold); },
  back: () => {
    hush(up(0, 0.05, 0.66, 0.92), 100);
    F(out(0.64, 0.9), () => { for (let i = 0; i < 6; i++) puff(-90 + i * 36, -74 + (i % 2) * 7, 18, C[0], C[1]); });
    F(out(0.54, 0.74), () => thunderDragon(dragonPath, max(0, s(0, 0.5) - 0.62), 0.16 + 0.56 * so(0, 0.5), 17));
    ring(0.5, 0, -4, 96, X.gold, 9, 1, 0.34); ring(0.5, 0, 25, 104, X.gold, 7, 0.22);
  },
  front: () => {
    contact(HIT, -30, -40, 10); goldBolt(-34, -72, -6, -30, 5, up(HIT - 0.06, HIT, 0.26, 0.36));
    const g = si(0.36, 0.5); if (g > 0) F(out(0.6, 0.8), () => goldBolt(-22, -96, 2, 6, 15, g));
    contact(0.5, 2, -4, 18); spikes(0.5, 2, -4, 13, 58, X.gold);
    const k = so(0.5, 0.6); if (k > 0) F(out(0.76, 0.95), () => { for (let i = 0; i < 6; i++) goldBolt(0, 25, (i - 2.5) * 34 * k, 23 + (i % 2) * 5, 3); });
    motes(0.52, 18, 96, X.gold); chips(0.5, 10, 74);
  },
}, 7641);
export const thunderRoninFinish = move("thunder ronin finish", {
  is: "Một đường vàng thẳng băng xuyên qua boss, lặng một nhịp, kiếm tra vỏ rồi sét mới nổ", d: 0.95,
  back: () => { hush(up(0.06, 0.14, 0.5, 0.7), 76); const g = up(0.5, 0.55, 0.72, 0.92); F(g, () => { for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.3; goldBolt(0, -6, cos(an) * 80, -6 + sin(an) * 56, 5); } }); ring(0.52, 0, -6, 80, X.gold, 8); },
  front: () => {
    const f = so(0.08, 0.16), q = s(0.22, 0.46);
    if (f > 0 && q < 1) { const x0 = -104 + 188 * q, x1 = -104 + 188 * f; B(x0, -6, x1, -6, 9 * (1 - q) + 2, X.gold); B(x0, -6, x1, -6, 3 * (1 - q) + 1, WHITE); for (let i = 0; i < 4; i++) L(x0 - 6 - i * 5, -18 + i * 8, x0 + 20, -18 + i * 8, C[2]); }
    F(up(0.3, 0.34, 0.46, 0.54), () => W(66, 0, 1, -0.2, () => { B(-24, 0, 14, 0, 7, X.black); B(-24, 0, 14, 0, 3, X.brown); B(14, -7, 14, 7, 3, X.gold); B(16, 0, 30, 0, 5, X.straw); }));
    contact(0.48, 64, -4, 5);
    strikeAt(0.52, 0, -6, 16, X.gold); motes(0.54, 16, 84, X.gold); scar(0.52, -46, 50, 4);
  },
}, 7642);

const riverPath = (k) => { const an = 2.9 + k * 6.6, r = 80 - 44 * k; return [cos(an) * r, -34 + sin(an) * r * 0.5 + 36 * k * k * k]; };
export const waterBreatherStar1 = move("water breather star 1", {
  is: "Rồng nước cuộn một vòng quanh boss, há miệng đổ ập xuống thành sóng toé và gợn lan trên sàn", d: 1.3,
  tell: () => { const g = so(0.1, 0.9); for (let i = 0; i < 3; i++) { const k = (u * 1.6 + i / 3) % 1; O(-70, 25, 4 + 30 * k, 1.4, X.ice, (1 - k) * 0.9); } water((k) => { const an = k * TAU + u * 9; return [-70 + cos(an) * 24 * g, 2 + sin(an) * 8 - 14 * k]; }, 7 * g, 0, 1); for (let i = 0; i < 8; i++) D(-70 + (h(i) - 0.5) * 52, 22 - ((u * 70 + h(i + 3) * 50) % 50), 2, X.ice); },
  back: () => {
    hush(up(0, 0.06, 0.66, 0.92), 98);
    F(out(0.52, 0.72), () => waterDragon(riverPath, max(0, s(0, 0.52) - 0.6), 0.18 + 0.82 * s(0, 0.5), 21));
    const g = up(0.5, 0.6, 0.72, 0.94); F(g, () => { for (let i = 0; i < 9; i++) { const x = (i - 4) * 17, H = (74 - abs(i - 4) * 11) * g; spike(x, 26, x * 1.35, 26 - H, 12, X.blue, C[0], X.ice); D(x * 1.35, 24 - H, 3.4, WHITE); } });
    ring(0.5, 0, 25, 104, X.ice, 8, 0.24, 0.42); ring(0.62, 0, 25, 84, X.blue, 6, 0.24);
  },
  front: () => {
    contact(HIT, -44, -40, 9); drops(HIT, 8, 50);
    strikeAt(0.5, 0, -4, 18, X.ice); spikes(0.5, 0, -4, 12, 56, X.ice); drops(0.52, 26, 100);
    const g = so(0.52, 0.66); if (g > 0) F(out(0.74, 0.94), () => { E(0, 26, 70 * g, 7 * g, X.blue); E(0, 25, 46 * g, 3.6 * g, X.ice); });
  },
}, 7643);
export const waterBreatherFinish = move("water breather finish", {
  is: "Mặt nước phẳng lặng trải ra, mọi thứ nín thở, một đường cắt im lìm rồi một giọt nước rơi và gợn lan", d: 1.0,
  back: () => {
    hush(up(0, 0.12, 0.66, 0.9), 88);
    const g = so(0, 0.22); F(out(0.82, 0.98), () => { E(0, 26, 96 * g, 11 * g, X.blue); E(0, 25, 80 * g, 7 * g, C[0]); L(-70 * g, 25, 70 * g, 25, X.ice); });
    for (const t of [0.56, 0.66, 0.76]) ring(t, 0, 25, 92, X.ice, 4, 0.13, 0.26);
  },
  front: () => {
    const f = so(0.3, 0.34), q = s(0.46, 0.66);
    if (f > 0 && q < 1) { const x1 = -84 + 168 * f; B(-84, 6, x1, -18, 6 * (1 - q) + 1, X.ice); L(-84, 6, x1, -18, WHITE); }
    const d = si(0.38, 0.54); if (d > 0 && d < 1) { const y = -62 + 86 * d; spike(0, y, 0, y - 12, 3.4, X.ice, X.blue); D(0, y, 3.4, X.ice); }
    contact(0.34, 0, -6, 14); spikes(0.34, 0, -6, 6, 46, X.ice, 0);
    drops(0.56, 10, 46);
  },
}, 7644);

export const kiMasterStar1 = move("ki master star 1", {
  is: "Hai tay dang rộng nạp hai cầu sáng, chập làm một rồi bắn ra luồng sáng vàng to bằng cả người, cày nát sàn", d: 1.25,
  tell: () => { const c = so(0.45, 0.95); for (const d of [-1, 1]) { const x = -76 + d * 4, y = -8 + d * 34 * (1 - c); openHand(x - 8, y + d * 3, 8); sun(x + 4, y, 4 + 6 * so(0, 0.5)); } if (c > 0.6) sun(-72, -8, 13 * s(0.7, 1)); for (let i = 0; i < 6; i++) Z(-72, -8, -72 + cos(i * 1.05 + u * 8) * 32, -8 + sin(i * 1.05 + u * 8) * 32, 5, i + ((u * 22) | 0), up(0.2, 0.3, 0.9, 1), X.gold); E(-76, 25, 30 * so(0.2, 0.9), 4, X.orange); },
  back: () => {
    hush(up(0, 0.05, 0.64, 0.9), 98);
    ring(HIT, 2, -6, 92, X.gold, 9, 1, 0.36);
    F(out(0.62, 0.82), () => { const g = so(HIT, HIT + 0.14); sun(6, -6, 40 * g, X.orange, X.wine); });
    roll(HIT, 1, 10, 100, C[1], C[2]);
  },
  front: () => {
    const g = si(0, HIT), w = 27 * so(0, 0.1) * out(0.54, 0.72);
    F(out(0.7, 0.74), () => { beam(-84, -8, -84 + 92 * g + 40 * so(HIT, 0.34), w); if (u < 0.6) sun(-84, -8, 12 * out(0.5, 0.6)); });
    contact(HIT, 0, -8, 18); spikes(HIT, 0, -8, 12, 56, X.gold); ring(0.36, 36, -8, 46, WHITE, 5);
    scar(HIT, -76, 72, 6); chips(HIT, 16, 92, 20); motes(0.56, 18, 90, X.gold, X.orange);
  },
}, 7645);
export const kiMasterFinish = move("ki master finish", {
  is: "Một luồng sáng vàng gọn bắn từ tay, chạm boss thì nổ toả thành vòng", d: 0.85,
  back: () => { const g = so(0.28, 0.42); F(out(0.56, 0.84), () => { for (let i = 0; i < 11; i++) { const an = i * TAU / 11 + 0.2; spike(4, -6, 4 + cos(an) * (i % 2 ? 54 : 74) * g, -6 + sin(an) * (i % 2 ? 42 : 58) * g, 8, i % 2 ? X.orange : X.gold, X.wine); } }); ring(0.3, 4, -6, 78, X.gold, 7); },
  front: () => {
    const c = so(0, 0.18), f = si(0.18, 0.3);
    F(out(0.46, 0.6), () => { openHand(-86, -6, 9); sun(-72, -6, 4 + 8 * c); if (f > 0) beam(-72, -6, -72 + 76 * f, 17 * out(0.4, 0.58)); });
    strikeAt(0.3, 2, -6, 16, X.gold); motes(0.34, 18, 84, X.gold, X.orange); chips(0.3, 8, 56); scar(0.3, -30, 36, 4);
  },
}, 7646);

export function dressC(all) {
  dress(all.flame_pillar.strike, PICTURES.flamePillar, "universe", 7651);
  dress(all.thunder_ronin.strike, PICTURES.thunderRonin, "sixfold", 7652);
  dress(all.water_breather.strike, PICTURES.waterBreather, "surface", 7653);
  dress(all.ki_master.strike, PICTURES.kiMaster, "explosion", 7654);
}
