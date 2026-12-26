// Second pass, batches 1-3: a picture of its own for the blows of Sanji, Shino and Simon that still shared one, and
// Sanji's higher-star payoffs. Drawn round the point of contact; the floor is y = 25, the hero stands near x -100.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, W, F, Z, star, glint, puff, flame, cracks, move, sin, cos, PI, abs, max, min, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath } from "./_blow.js";
import { d, column, shock, burst } from "./std-d3-kit.js";

const gone = (a, b, fn) => F(1 - s(a, b), fn);

// ---- Sanji: black-trousered legs, a polished shoe, the curled brow, the cigarette, kitchen plates
const leg = (x, y, an, k, hot = 0, cold = false) => W(x, y, k, an, () => {
  const fire = cold ? [X.blue, X.ice] : [X.orange, X.gold];
  if (hot) for (let i = 0; i < 6; i++) flame(-30 + i * 6, 4, 13 + 3 * sin(u * 40 + i), -1.4);
  if (hot) for (let i = 0; i < 5; i++) { const w = 6 + 3 * sin(u * 37 + i * 2); P([[-34 + i * 9, -4], [-44 + i * 9, -9 - w], [-26 + i * 9, -5]], fire[0]); P([[-33 + i * 9, -4], [-39 + i * 9, -6 - w * 0.6], [-28 + i * 9, -5]], fire[1]); }
  B(-44, 0, -4, 0, 12, X.iron); B(-44, 0, -4, 0, 9, hot === 2 ? (cold ? X.blue : X.red) : X.black); B(-6, 0, 4, 0, 7, X.bone); P([[2, -7], [13, -6], [17, 5], [2, 7]], X.black); E(12, 2, 8, 5, X.black); L(4, -4, 12, -3, WHITE);
});
const cigarette = (x, y) => { B(x - 9, y, x + 5, y - 2, 4, WHITE); B(x - 9, y, x - 5, y - 0.6, 4, X.gold); D(x + 7, y - 2.4, 2.6, X.orange); for (let i = 0; i < 6; i++) D(x + 9 + 3 * sin(u * 16 + i), y - 8 - i * 6, 1.6 + i * 0.5, X.bone, 0.8 - i * 0.12); };
const brow = (x, y, k, c = X.gold) => W(x, y, k, 0, () => { let last = null; for (let i = 0; i <= 18; i++) { const n = at(0, 0, i * 0.46, 1 + i * 0.5); if (last) B(...last, ...n, 3, c); last = n; } B(...last, last[0] + 16, last[1] - 4, 3, c); });
const plate = (x, y, k = 1) => W(x, y, k, 0, () => { E(0, 0, 13, 5, X.black); E(0, -1, 11.5, 3.8, WHITE); E(0, -1, 6, 2, X.bone); });
const fork = (x, y, an, k = 1) => W(x, y, k, an, () => { B(-22, 0, 0, 0, 3.4, X.steel); B(0, -5, 0, 5, 3, X.steel); for (const q of [-4.5, 0, 4.5]) B(0, q, 12, q, 2, WHITE); });
const knifeT = (x, y, an, k = 1) => W(x, y, k, an, () => { B(-20, 0, -4, 0, 4.4, X.brown); P([[-4, -4], [18, -3], [22, 1], [-4, 3]], X.steel); L(-2, -2, 18, -1.6, WHITE); });

const poitrine = d(
  // A straight side kick driven into the chest, the shock carrying on out of its back.
  () => { const f = si(0.02, HIT); gone(0.52, 0.72, () => leg(-58 + 46 * f, -10, 0, 1.4)); contact(HIT, 0, -10, 12); for (let i = 0; i < 3; i++) { const g = s(HIT + i * 0.06, HIT + 0.34 + i * 0.06); if (g > 0 && g < 1) E(10 + i * 14 + 24 * g, -10, 3 + 3 * g, 10 + 18 * g, i % 2 ? X.gold : WHITE, 1 - g); } thrown(HIT, 6, 0, 1.6, 90, (x, y, i, g) => (i % 2 ? fork(x, y, g * 9, 0.8) : knifeT(x, y, -g * 8, 0.8)), { x: 4, y: -10 }); gone(0.7, 0.92, () => cigarette(-60, -30)); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.5, 0.7, () => { for (let i = 0; i < 4; i++) L(-112, -22 + i * 8, -112 + 86 * so(0, HIT), -22 + i * 8, X.bone, 0.7); }); shock(HIT, 0, -10, 56, X.gold, 6); },
);
const skywalk = d(
  // Kicks against the air itself: four treads of pressed air climb over the target, and the heel comes down from the last.
  () => { const P4 = [[-84, 0], [-60, -26], [-34, -50], [-8, -68]]; P4.forEach(([x, y], i) => { const t = 0.02 + i * 0.05, g = s(t, t + 0.3); if (g > 0 && g < 1) { E(x, y, 9 + 14 * g, 3 + 3 * g, X.ice, 1 - g); E(x, y, 5 + 8 * g, 1.6, WHITE, 1 - g); } if (u > t && u < t + 0.05) leg(x, y - 8, 1.2, 0.8); }); const f = si(0.24, 0.36); if (f > 0 && u < 0.66) leg(-8 + 6 * f, -70 + 56 * f, 1.45, 1.5); contact(0.36, 0, -12, 13); thrown(0.36, 8, PI / 2, 2.6, 60, (x, y) => plate(x, y, 0.9), { y: -12, fall: 20 }); gone(0.75, 0.95, () => brow(30, -46, 1)); },
  () => { hush(up(0, 0.1, 0.62, 0.86), 86); shock(0.36, 0, -8, 62, X.ice, 6); roll(0.36, 0, 8, 70); },
);
/** A grill's criss-cross, branded and cooling. */
const brand = (t0, x, y) => { if (u < t0) return; gone(0.72, 0.96, () => { const c = u < t0 + 0.14 ? X.gold : u < t0 + 0.3 ? X.orange : X.red; for (let i = -1; i <= 1; i++) { B(x + i * 11 - 12, y - 14, x + i * 11 + 12, y + 14, 3.4, c); B(x + i * 11 + 12, y - 14, x + i * 11 - 12, y + 14, 3.4, c); } }); };
const flanchet = d(
  // The red-hot shin swung flat into the flank, leaving grill marks seared into it.
  () => { const f = so(0.02, HIT); gone(0.48, 0.68, () => { swath((k) => [-56 + 58 * k, 12 * sin(k * PI) - 4], 12, max(0, f - 0.6), f, X.orange, X.gold, X.red, 14); leg(-56 + 46 * f, -4 + 12 * sin(f * PI), -0.25, 1.5, 2); }); contact(HIT, 0, -4, 13); brand(HIT + 0.04, 0, -8); thrown(HIT, 14, 0, 2.6, 76, (x, y, i, g) => flame(x, y, 7 * (1 - g) + 1, i % 2 ? 1 : -1), { y: -6 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 84); shock(HIT, 0, -6, 58, X.red, 6); gone(0.7, 0.95, () => { for (let i = 0; i < 4; i++) puff(-24 + i * 16, -30 - 30 * so(HIT, 0.8) - (i % 2) * 6, 6, X.iron, X.bone); }); },
);
const hell = d(
  // Hell Memories: the whole leg alight, wheeling over twice and dropped from above with its own afterimages.
  () => { const f = si(0.04, 0.3); if (u < 0.5) for (let i = 3; i >= 0; i--) { const g = max(0, f - i * 0.12); F(1 - i * 0.24, () => { const an = -PI * 0.95 + g * PI * 0.95 * 1.5; leg(cos(an) * 34, -12 + sin(an) * 34, an + 0.4, 1.6, 2); }); } contact(0.3, 0, -10, 16); burst(0.3, 0, -10, 78, 16, X.gold, 4); if (u > 0.3) gone(0.7, 0.92, () => brow(-2, -62, 1.5 * so(0.3, 0.4), X.gold)); brand(0.34, 0, -6); },
  () => { hush(up(0, 0.08, 0.68, 0.94), 108); if (u > 0.3) gone(0.66, 0.9, () => { const g = so(0.3, 0.44); column(0, 22 * g, 94 * g, [X.red, X.orange, X.gold]); for (const x of [-52, 52]) column(x, 12 * g, 56 * g, [X.wine, X.red, X.orange]); }); cracks(0.3, 8, 58); shock(0.3, 0, -8, 88, X.orange, 9); },
);
export const SANJI = { poitrine, skywalk, flanchet, hell };

// ★2 Kitchen apron: a storm of chopping kicks over a stack of plates, then knife and fork drive in crossed.
export const dumplingStar2 = move("dumpling_chef star 2", {
  d: 1.05, is: "Cơn mưa cước băm nhỏ trên chồng đĩa, dao và nĩa khổng lồ cắm chéo khóa mục tiêu",
  front: () => {
    for (let i = 0; i < 7; i++) { const t = 0.05 + i * 0.055, f = so(t, t + 0.06), y = [-30, 4, -16, -40, 10, -24, -4][i]; if (f > 0 && u < t + 0.11) { leg(-52 + 40 * f, y - 4, (i % 3 - 1) * 0.3, 1.1, 1); contact(t + 0.06, -2, y, 7); } }
    gone(0.8, 0.97, () => { for (let i = 0; i < 6; i++) if (u > 0.08 + i * 0.06) { plate(54, 22 - i * 7, 1.1); plate(-48, 22 - i * 4, 0.7); } });
    const f = si(0.46, 0.56); if (f > 0) gone(0.82, 0.98, () => { fork(-62 + 46 * f, -74 + 54 * f, 0.72, 2.2); knifeT(62 - 46 * f, -74 + 54 * f, PI - 0.72, 2.2); });
    contact(0.56, 0, -14, 18); burst(0.56, 0, -14, 90, 16, X.gold, 4); thrown(0.56, 10, -PI / 2, 5, 90, (x, y, i, g) => plate(x, y, 0.9 - 0.4 * g), { y: -12 });
  },
  back: () => { hush(up(0, 0.08, 0.74, 0.95), 110); shock(0.56, 0, -10, 96, X.gold, 9); roll(0.56, 0, 10, 96); gone(0.7, 0.9, () => brow(-74, -52, 1.3)); },
}, 9421);
// ★3 Party Table: upside down on one hand, the legs a burning wheel that rises through the target.
export const dumplingStar3 = move("dumpling_chef star 3", {
  d: 1.15, is: "Trồng chuối xoay hai chân thành cối xay lửa cuốn từ sàn lên, hất bát đĩa bay rồi giáng gót",
  front: () => {
    const g = so(0.04, 0.5), y = 14 - 40 * g;
    if (u < 0.56) { for (let i = 0; i < 2; i++) { const an = u * 26 + i * PI; swath((k) => [cos(an - k * 2.4) * 54, y + sin(an - k * 2.4) * 15], 9, 0, 1, X.orange, X.gold, X.red, 16); leg(cos(an) * 34, y + sin(an) * 11, an, 1.35, 1); } B(0, y + 6, 0, 24, 8, X.blue); E(0, 24, 7, 3, X.skin); }
    const f = si(0.6, 0.7); if (f > 0 && u < 0.88) leg(-6, -96 + 76 * f, PI / 2, 2.1, 2);
    contact(0.7, 0, -12, 18); burst(0.7, 0, -12, 92, 18, X.orange, 4); brand(0.72, 0, -6);
    thrown(0.3, 8, -PI / 2, 3.6, 88, (x, Y, i, k) => (i % 2 ? plate(x, Y) : fork(x, Y, k * 10, 0.8)), { y: -4 });
  },
  back: () => { hush(up(0, 0.08, 0.76, 0.96), 112); gone(0.55, 0.7, () => { for (let i = 0; i < 4; i++) O(0, 18 - i * 14 * so(0.05, 0.5), 30 + 9 * i, 2, i % 2 ? X.gold : X.orange, 0.7); }); shock(0.7, 0, -8, 100, X.gold, 10); cracks(0.7, 9, 66); roll(0.7, 0, 10, 100, X.wine, X.orange); },
}, 9422);
// ★4 Ifrit Jambe: the fire turns blue; the leg comes out of the sky like a comet.
export const dumplingStar4 = move("dumpling_chef star 4", {
  d: 1.4, is: "Lửa đổi sang xanh: cẳng chân rực lam từ đỉnh trời bổ xuống như sao chổi, cột lửa xanh dựng quanh",
  front: () => {
    if (u < 0.42) { const g = so(0.02, 0.3); brow(-30, -52, 2.2 * g, X.ice); cigarette(-64, -6); }
    const f = si(0.34, 0.5); if (f > 0 && u < 0.78) { const x = -70 + 66 * f, y = -100 + 84 * f; swath((k) => [-70 + (x + 70) * k, -100 + (y + 100) * k], 30, 0, 1, X.blue, X.ice, C[0], 14); leg(x, y, 0.9, 2.3, 2, true); }
    contact(0.5, 0, -12, 20); burst(0.5, 0, -12, 104, 20, X.ice, 5); thrown(0.5, 20, -PI / 2, TAU, 108, (x, y, i, g) => star(x, y, 6 * (1 - g) + 1, g * 6, i % 2 ? X.ice : X.blue, 4, 0.3), { y: -10 });
  },
  back: () => { hush(up(0, 0.1, 0.8, 0.98), 114); if (u > 0.5) gone(0.76, 0.96, () => { const g = so(0.5, 0.62); column(0, 26 * g, 100 * g, [X.blue, X.ice, WHITE]); for (const x of [-64, -36, 40, 68]) column(x, 11 * g, (abs(x) > 50 ? 38 : 62) * g, [X.blue, X.blue, X.ice]); E(0, 25, 90 * g, 10, X.blue); }); shock(0.5, 0, -8, 110, X.ice, 11); cracks(0.5, 9, 70); },
}, 9423);

// ---- Shino: beetles, and the man who carries them — round dark glasses over a high collar
const bug = (x, y, r, an = 0) => W(x, y, r / 6, an, () => { for (const q of [-1, 1]) for (let i = 0; i < 3; i++) L(-4 + i * 4, q * 3, -6 + i * 4 + 2 * sin(u * 40 + i), q * 8, X.leaf); E(0, 0, 8, 5.5, X.black); E(-1, -1, 5.4, 3, X.green); L(-6, 0, 4, 0, X.black); D(7, 0, 3, X.black); D(8, -1.4, 1, X.red); });
const shades = (x, y, k) => W(x, y, k, 0, () => { for (const q of [-1, 1]) { D(q * 9, 0, 7.4, X.bone); D(q * 9, 0, 6, X.black); L(q * 9 - 3, -2.6, q * 9, -4, WHITE); } B(-3, -1, 3, -1, 2.4, X.bone); });
/** The hooded, high-collared coat, faceless but for the glasses. */
const coat = (x, y, k, al = 1) => F(al, () => W(x, y, k, 0, () => { P([[-19, 34], [-13, -8], [-15, -26], [-6, -17], [6, -17], [15, -26], [13, -8], [19, 34]], X.black); P([[-15, 32], [-9, -9], [-10, -19], [0, -10], [10, -19], [9, -9], [15, 32]], X.iron); L(0, -9, 0, 32, X.black); E(0, -23, 9, 10, X.skin); P([[-12, -27], [-6, -40], [7, -39], [12, -27], [3, -32], [-5, -31]], X.black); shades(0, -24, 0.55); }));

const clone = d(
  // A second Shino walks up, takes the blow, and was beetles all along.
  () => { const x = -70 + 66 * so(0, 0.12); if (u < 0.2) coat(x, -10, 1, so(0, 0.06)); if (u >= 0.17) for (let i = 0; i < 40; i++) { const g = so(0.17, 0.55 + 0.2 * h(i)), y0 = -44 + 66 * h(i + 3), x0 = -18 + 36 * h(i + 7), an = h(i + 9) * TAU, back = si(0.55, 0.9); gone(0.8, 0.98, () => bug(x0 + cos(an) * 42 * g * (1 - back), y0 + sin(an) * 30 * g * (1 - back) - 8 * back, 5.4, an + u * 4)); } contact(0.2, 0, -10, 11); },
  () => { hush(up(0, 0.08, 0.66, 0.9), 84); gone(0.6, 0.82, () => coat(-78, -8, 1.1, so(0.3, 0.45))); },
);
const drill = d(
  // The swarm screws itself into a drill and bores in from the side.
  () => { const f = so(0, 0.4); gone(0.7, 0.92, () => { for (let i = 0; i < 54; i++) { const k = i / 54, x = -108 + 112 * f - 74 * (1 - k), an = k * 17 - u * 34, r = 3 + 25 * (1 - k), front = cos(an) > 0; if (x > -112) bug(x, -8 + sin(an) * r, front ? 6 : 4.4, cos(an) * 0.6); } }); contact(0.4, 2, -8, 13); thrown(0.4, 18, 0, 2.2, 88, (x, y, i, g) => bug(x, y, 5.5 * (1 - g * 0.5), g * 9 + i), { y: -8 }); },
  () => { hush(up(0, 0.1, 0.68, 0.92), 86); shock(0.4, 0, -8, 62, X.leaf, 6); },
);
const jar = d(
  // The jar technique: beetles lay down the wall of a great jar round the target, and the lid drops.
  () => { const g = so(0, 0.34), wall = (k) => [15 + 20 * sin(PI * min(1, k * 0.95 + 0.05)), 25 - 58 * k]; gone(0.78, 0.96, () => { for (let i = 0; i <= 13; i++) { const k = i / 13; if (k > g) continue; const [w, y] = wall(k); for (const q of [-1, 1]) bug(q * w, y + sin(u * 30 + i) * 1.2, 6.2, q > 0 ? -PI / 2 : PI / 2); } const f = si(0.34, 0.46); if (f > 0) { const y = -92 + 56 * f; B(-24, y, 24, y, 7, X.black); B(-21, y - 1, 21, y - 1, 3, X.brown); E(0, y - 6, 7, 4, X.black); for (let i = 0; i < 6; i++) bug(-20 + i * 8, y - 4, 4.6); } }); contact(0.46, 0, -20, 11); if (u > 0.46) gone(0.75, 0.9, () => shades(0, -56, 1.3 * so(0.46, 0.54))); },
  () => { hush(up(0, 0.1, 0.7, 0.92), 80); E(0, 25, 40 * so(0, 0.3), 6, X.black, 0.8 * (1 - s(0.8, 1))); roll(0.46, 0, 8, 64); },
);
const sphere = d(
  // A hollow globe of beetles on three crossing tracks, tightening until it shuts.
  () => { const k = 1.7 - 0.75 * so(0, 0.5); gone(0.74, 0.94, () => { [[0, 1], [PI / 3, -1], [-PI / 3, 1]].forEach(([tilt, q], j) => { for (let i = 0; i < 18; i++) { const an = i * TAU / 18 + q * u * 9 + j, x = cos(an) * 38 * k, y = sin(an) * 14 * k; if (u > i * 0.008) bug(x * cos(tilt) - y * sin(tilt), -9 + x * sin(tilt) + y * cos(tilt), 5.2, an + tilt); } }); }); contact(0.5, 0, -9, 14); thrown(0.55, 20, 0, TAU, 80, (x, y, i, g) => bug(x, y, 5 * (1 - g * 0.6), i), { y: -9 }); },
  () => { hush(up(0, 0.1, 0.7, 0.92), 96); if (u > 0.42) D(0, -9, 30 * up(0.42, 0.5, 0.56, 0.68), X.black, 0.75); shock(0.5, 0, -9, 72, X.purple, 7); },
);
const ambush = d(
  // Hidden swarm: a ring of holes in the floor, pillars of beetles bursting up out of them.
  () => { gone(0.74, 0.94, () => { [-42, 0, 42].forEach((x, j) => { const t = 0.1 + j * 0.06, g = so(t, t + 0.16); if (g <= 0) return; for (let i = 0; i < 16; i++) { const k = i / 16, y = 24 - 84 * g * k; bug(x * (1 - 0.6 * g * k) + 7 * sin(i * 1.8 + u * 22), y, 6 - 2 * k, -PI / 2 + 0.5 * sin(i + u * 18)); } contact(t + 0.1, x * 0.5, -14, 8); }); }); if (u > 0.3) gone(0.72, 0.9, () => shades(0, -66, 1.8 * so(0.3, 0.4))); },
  () => { hush(up(0, 0.08, 0.66, 0.9), 96); gone(0.82, 1, () => { for (const x of [-42, 0, 42]) E(x, 25, 14 * so(0, 0.12), 4, X.black); }); cracks(0.2, 7, 52); },
);
export const SHINO = { clone, drill, jar, sphere, ambush };

// ---- Simon: grooved steel cones with a red collar, green spiral energy, Kamina's pointed red glasses
const cone = (x, y, an, k) => W(x, y, k, an, () => { P([[34, 0], [-12, -17], [-12, 17]], X.black); P([[31, 0], [-10, -14], [-10, 14]], X.steel); for (let i = 0; i < 4; i++) { const o = (i * 11 + u * 90) % 40 - 10, w = 14 * (31 - o) / 41; B(o, -w, o + 5, w, 2.6, X.bone); B(o + 3, -w, o + 8, w, 1.4, X.iron); } R(-18, -17, 7, 34, X.red); R(-26, -9, 8, 18, X.iron); });
const spiralTrail = (x0, y0, x1, y1, r) => { for (const q of [0, PI]) { let last = null; for (let i = 0; i <= 22; i++) { const k = i / 22, w = r * sin(k * PI * 0.9 + 0.2) * sin(k * 22 + q - u * 40), n = [x0 + (x1 - x0) * k - (y1 - y0) * w / 90, y0 + (y1 - y0) * k + (x1 - x0) * w / 90]; if (last) B(...last, ...n, 2.6, q ? X.leaf : X.green); last = n; } } };
const glasses = (x, y, k) => W(x, y, k, 0, () => { for (const q of [-1, 1]) { P([[q * 2, -3], [q * 26, -9], [q * 18, 6], [q * 4, 4]], X.black); P([[q * 4, -2], [q * 22, -6.6], [q * 16, 4], [q * 5, 2.4]], X.red); L(q * 6, -1, q * 16, -3.6, WHITE); } B(-3, -2, 3, -2, 2.4, X.black); });

const lance = d(
  // One drill on the end of the gauntlet, run straight through.
  () => { const f = si(0.02, HIT), x = -70 + 60 * f + 16 * so(HIT, 0.45); gone(0.55, 0.76, () => { B(x - 62, -8, x - 34, -8, 13, X.iron); B(x - 56, -8, x - 40, -8, 17, X.red); spiralTrail(x - 90, -8, x - 30, -8, 14); cone(x, -8, 0, 1.25); }); contact(HIT, 4, -8, 13); thrown(HIT, 14, 0, 1.9, 96, (px, py, i, g) => B(px, py, px - 9, py, 2.6 * (1 - g) + 0.6, i % 2 ? X.gold : X.steel), { x: 8, y: -8 }); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); shock(HIT, 0, -8, 58, X.green, 6); },
);
const stomp = d(
  // Stamped into the ground: drills break up through the floor in a line marching to the target.
  () => { gone(0.66, 0.88, () => { [-62, -36, -8].forEach((x, i) => { const t = 0.04 + i * 0.09, g = so(t, t + 0.09); if (g > 0) { cone(x, 36 - (20 + i * 12) * g, -PI / 2, 0.7 + i * 0.3); thrown(t, 6, -PI / 2, 2.4, 60, (px, py, j) => R(px - 2, py - 2, 5, 5, j % 2 ? X.brown : X.iron), { x, y: 22 }); contact(t + 0.08, x, 0, 6 + i * 3); } }); }); },
  () => { hush(up(0, 0.06, 0.62, 0.88), 86); gone(0.7, 0.95, () => { for (let i = 0; i < 9; i++) if (i / 9 < so(0, 0.3)) P([[-84 + i * 11, 25], [-78 + i * 11, 19 - (i % 2) * 4], [-73 + i * 11, 25]], X.brown); }); cracks(0.22, 8, 56); shock(0.3, 0, 8, 60, X.green, 6); },
);
const breaker = d(
  // Kamina's glasses flash, and the biggest drill comes down corkscrewing from above.
  () => { if (u < 0.34) glasses(-46, -46, 1.2 * so(0, 0.1)); const f = si(0.14, 0.34); gone(0.66, 0.86, () => { if (f > 0) { const x = -52 + 48 * f, y = -88 + 70 * f; spiralTrail(x - 40, y - 56, x - 10, y - 14, 18); cone(x, y, 0.96, 1.8); } }); contact(0.34, 0, -10, 16); thrown(0.34, 16, -PI / 2, TAU, 92, (px, py, i, g) => P([[px, py - 5 * (1 - g) - 1], [px + 4, py + 3], [px - 4, py + 2]], i % 2 ? X.green : X.gold), { y: -10 }); },
  () => { hush(up(0, 0.08, 0.68, 0.92), 100); shock(0.34, 0, -10, 82, X.green, 8); for (let i = 0; i < 2; i++) { const g = s(0.36 + i * 0.1, 0.8 + i * 0.1); if (g > 0 && g < 1) { let last = null; for (let j = 0; j <= 26; j++) { const n = at(0, -10, j * 0.4 + u * 12 + i * PI, (6 + j * 2.6) * g); if (last) B(...last, ...n, 3 * (1 - g) + 0.6, X.green); last = n; } } } },
);
export const SIMON = { lance, stomp, breaker };
