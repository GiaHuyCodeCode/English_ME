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
  () => { const f = si(0.04, 0.3); if (u < 0.5) for (let i = 2; i >= 0; i--) { const g = max(0, f - i * 0.14); F(1 - i * 0.3, () => { const an = -PI * 0.95 + g * PI * 0.95 * 1.5; leg(cos(an) * 34, -12 + sin(an) * 34, an + 0.4, 1.5, i ? 0 : 2); }); } contact(0.3, 0, -10, 16); burst(0.3, 0, -10, 70, 10, X.gold, 4); if (u > 0.3) gone(0.7, 0.92, () => brow(-2, -62, 1.5 * so(0.3, 0.4), X.gold)); brand(0.34, 0, -6); },
  () => { hush(up(0, 0.08, 0.68, 0.94), 108); if (u > 0.3) gone(0.66, 0.9, () => { const g = so(0.3, 0.44); column(0, 18 * g, 92 * g, [X.red, X.orange]); for (const x of [-52, 52]) column(x, 10 * g, 54 * g, [X.wine, X.orange]); }); cracks(0.3, 8, 58); shock(0.3, 0, -8, 88, X.orange, 9); },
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

// ---- Gojo: two orbs, a wall nothing crosses, the uncovered eyes
const orb = (x, y, r, c, hi) => { if (r < 2) return; G(x, y, r * 2.2, c, 0.6); D(x, y, r + 2, X.black); D(x, y, r, c); D(x, y, r * 0.55, hi); D(x - r * 0.25, y - r * 0.25, r * 0.22, WHITE); };
const mugen = d(
  // Infinity: what is thrown slows, stops short of an unseen sphere and drops.
  () => { gone(0.72, 0.94, () => { for (let i = 0; i < 11; i++) { const an = PI * 0.55 + i * PI * 0.09, f = 1 - (1 - so(0, 0.3)) * 1, R0 = 118 - 76 * f + 4 * (i % 2), fall = si(0.55, 0.9) * 40, x = cos(an) * R0, y = min(22, -8 + sin(an) * R0 * 0.75 + fall); P([[x - cos(an) * 9, y - sin(an) * 7], [x + 3, y - 4], [x + cos(an) * 9, y + sin(an) * 7], [x - 3, y + 4]], i % 2 ? X.iron : X.black); if (u > 0.2 && u < 0.55) E(x - cos(an) * 8, y - sin(an) * 6, 3, 8, X.ice, 0.8); } }); contact(0.55, -34, -8, 9); },
  () => { hush(up(0, 0.1, 0.68, 0.92), 92); for (let i = 0; i < 3; i++) { const g = s(0.12 + i * 0.12, 0.52 + i * 0.12); if (g > 0 && g < 1) E(-8, -9, 44 - 8 * i, 40 - 8 * i, X.ice, 0.35 * (1 - g)); } gone(0.7, 0.9, () => O(0, -9, 40 * so(0, 0.3), 1.6, WHITE)); },
);
const aka = d(
  // Reversal red: a small red orb at the fingertips, then everything in front of it is thrown away.
  () => { const f = si(0.04, HIT), x = -64 + 60 * f; if (u < HIT) { orb(x, -10, 8 + 4 * sin(u * 60), X.red, X.pink); } contact(HIT, 0, -10, 16); gone(0.55, 0.8, () => { if (u > HIT) for (let i = 0; i < 9; i++) { const an = i * TAU / 9, g = so(HIT, HIT + 0.3); B(...at(-4, -10, an, 10 + 22 * g), ...at(-4, -10, an, 24 + 46 * g), 6 * (1 - g) + 1.6, i % 2 ? X.red : X.wine); } }); },
  () => { hush(up(0, 0.06, 0.55, 0.84), 84); for (let i = 0; i < 2; i++) { const g = s(HIT + i * 0.08, 0.6 + i * 0.08); if (g > 0 && g < 1) E(-4, -10, 14 + 30 * g, 16 + 36 * g, i ? X.pink : X.red, 1 - g); } },
);
const eyes = d(
  // Six Eyes: the blindfold slides off two blazing blue eyes above, and the target is read through.
  () => { const g = so(0, 0.12); if (u > HIT - 0.04) gone(0.5, 0.72, () => { for (const q of [-1, 1]) { const k = so(HIT - 0.04, HIT + 0.02); B(q * 30, -56, q * 30 * (1 - k), -56 + 46 * k, 5, X.ice); B(q * 30, -56, q * 30 * (1 - k), -56 + 46 * k, 2, WHITE); } }); gone(0.74, 0.94, () => { for (const q of [-1, 1]) { const x = q * 30, y = -56; P([[x - 20, y], [x, y - 10 * g - 1], [x + 20, y], [x, y + 9 * g + 1]], X.black); P([[x - 16, y], [x, y - 7 * g - 0.5], [x + 16, y], [x, y + 6 * g + 0.5]], WHITE); D(x, y, 7 * g, X.blue); D(x, y, 4 * g, X.ice); D(x, y, 1.8 * g, X.black); D(x - 2, y - 2, 1.6 * g, WHITE); } const off = so(0.14, 0.5); B(-58 - 20 * off, -56 + 40 * off, 58 - 20 * off, -56 + 48 * off, 7, X.black, 1 - off); }); contact(HIT, 0, -10, 16); },
  () => { hush(up(0, 0.1, 0.68, 0.92), 100); shock(HIT, 0, -10, 60, X.blue, 6); },
);
export const GOJO = { mugen, aka, eyes };

// ---- Saitama: a plain red glove, a bald head, the floor turned like a table
const glove = (x, y, k) => W(x, y, k, 0, () => { B(-34, 0, -10, 0, 12, X.gold); B(-13, 0, -8, 0, 16, WHITE); D(0, 0, 12, X.black); D(0, 0, 10, X.red); for (let i = 0; i < 4; i++) D(8, -6 + i * 4, 3.4, X.red); B(-6, 7, 5, 7, 6, X.red); L(5, -6, 8, 6, X.wine); });
const serious = d(
  // One punch: a single straight fist, then the whole air behind the target is carved away in a cone.
  () => { const f = si(0.02, HIT); gone(0.55, 0.76, () => glove(-68 + 58 * f, -10, 1.5)); contact(HIT, 0, -10, 18); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 90); if (u > HIT) gone(0.6, 0.92, () => { const g = so(HIT, HIT + 0.18); P([[4, -12], [4 + 116 * g, -10 - 56 * g], [4 + 116 * g, -10 + 34 * g], [4, -8]], X.bone, 0.85); P([[8, -11], [8 + 108 * g, -10 - 34 * g], [8 + 108 * g, -10 + 18 * g], [8, -9]], WHITE); for (let i = 0; i < 5; i++) L(-6, -10, 110 * g, -60 + i * 22, X.iron, 0.6); }); },
);
const flip = d(
  // Serious table flip: a slab of the floor heaved up on its edge, pebbles and all.
  () => { const g = so(0.06, 0.3), an = -g * 1.5; gone(0.7, 0.92, () => { const hx = -52, hy = 25, q = (l, w) => [hx + cos(an) * l - sin(an) * w, hy + sin(an) * l + cos(an) * w]; P([q(0, -3), q(84, -3), q(84, 9), q(0, 9)], X.black); P([q(2, -2), q(82, -2), q(82, 5), q(2, 5)], X.iron); for (let i = 1; i < 6; i++) L(...q(i * 14, -2), ...q(i * 14 + 5, 5), X.black); }); contact(0.2, 4, 0, 12); thrown(0.16, 18, -PI / 2, 2.4, 96, (x, y, i, k) => R(x - 3, y - 3, 6 - 3 * k, 6 - 3 * k, i % 2 ? X.iron : X.brown), { x: 4, y: 14, fall: 80 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 82); roll(0.16, 0, 10, 92); cracks(0.14, 8, 60); },
);
const head = d(
  // Serious headbutt: a gleaming bald head dropped from above.
  () => { const f = si(0.04, 0.24), y = -88 + 68 * f - 10 * so(0.24, 0.5); gone(0.6, 0.82, () => { for (let i = -1; i <= 1; i++) L(i * 9, y - 40 + abs(i) * 6, i * 9, y - 20, WHITE); D(0, y, 17, X.black); D(0, y, 15.4, X.skin); E(-5, y - 8, 4, 2.4, WHITE); for (const q of [-1, 1]) { B(q * 3, y + 1, q * 10, y - 1, 2, X.black); D(q * 6, y + 4, 1.6, X.black); } B(-4, y + 10, 4, y + 10, 1.6, X.black); }); contact(0.24, 0, -14, 16); burst(0.24, 0, -14, 76, 14, X.gold, 4); if (u > 0.24) gone(0.7, 0.9, () => star(24, -40, 10 * so(0.24, 0.34), u * 3, WHITE, 4, 0.2)); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); shock(0.24, 0, -12, 68, X.gold, 7); cracks(0.26, 7, 48); },
);
export const SAITAMA = { serious, flip, head };

// ---- Sai: brush, paper, ink beasts, the red seal
const brush = (x, y, an) => W(x, y, 1, an, () => { B(-28, 0, 2, 0, 4, X.brown); B(2, 0, 6, 0, 6, X.gold); P([[6, -5], [20, 0], [6, 5]], X.black); });
const lion = (x, y, k, flipped) => W(x, y, k, 0, () => { for (let i = 0; i < 9; i++) D(cos(i * TAU / 9) * 12, sin(i * TAU / 9) * 12, 6, i % 2 ? X.black : X.iron); D(0, 0, 10, WHITE); for (const q of [-1, 1]) { D(q * 4 + 2, -3, 1.8, X.black); P([[q * 6 - 3, -9], [q * 9, -17], [q * 6 + 3, -9]], X.black); } P([[0, 2], [11, 4], [3, 9]], X.black); P([[3, 3], [5, 6], [7, 3]], WHITE); swath((t) => [-10 - 26 * t, 4 + 6 * sin(t * 5 + u * 20)], 12, 0, 1, X.black, X.iron, WHITE, 8); B(-4, 10, 6, 18, 5, X.black); B(-18, 12, -24, 20, 5, X.black); }, 1, flipped);
const lions = d(
  () => { gone(0.62, 0.84, () => { const f = so(0.02, HIT + 0.04); lion(-78 + 62 * f, -6 - 26 * sin(f * PI), 1.25); const g = so(0.08, HIT + 0.1); lion(-104 + 82 * g, 10 - 14 * sin(g * PI), 0.9); }); contact(HIT + 0.04, 0, -8, 13); thrown(HIT + 0.04, 14, 0, 6.3, 70, (x, y, i, g) => D(x, y, 3.6 * (1 - g) + 0.6, X.black), { y: -8 }); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.6, 0.9, () => swath((k) => [-100 + 96 * k, 20 - 8 * sin(k * PI)], 9, 0, so(0, 0.3), X.black, X.iron, WHITE, 12)); },
);
const mist = d(
  () => { const g = so(0, 0.4); gone(0.6, 0.94, () => { for (let i = 0; i < 16; i++) { const x = -70 + 92 * g * h(i + 2) + (i % 4) * 8 - 10, y = -28 + 46 * h(i + 7) - 6 * u; D(x, y, 6 + 9 * g * h(i), i % 3 ? X.black : X.iron, 0.85); } for (let i = 0; i < 3; i++) { const t = 0.16 + i * 0.1; swath((k) => [-20 + 44 * k, -34 + i * 16 + 18 * k - 8 * sin(k * PI)], 4, 0, so(t, t + 0.1), WHITE, X.bone, X.black, 10); } }); brush(-62 + 74 * g, -44 + 8 * sin(g * 9), 0.7); contact(0.34, 0, -8, 9); },
  () => { hush(up(0, 0.1, 0.65, 0.92), 92); },
);
const inkSeal = d(
  // A square seal comes down and leaves its red characters stamped on the target.
  () => { const f = si(0.04, 0.24), lift = so(0.34, 0.56), y = -84 + 70 * f - 46 * lift; gone(0.46, 0.64, () => { R(-20, y - 16, 40, 14, X.black); R(-17, y - 13, 34, 8, X.brown); R(-7, y - 30, 14, 15, X.brown); D(0, y - 32, 8, X.wine); R(-22, y - 3, 44, 5, X.red); }); contact(0.24, 0, -12, 14); if (u >= 0.25) gone(0.78, 0.96, () => { R(-20, -32, 40, 40, X.red); R(-15, -27, 30, 30, X.bone); for (const [x, y2, w, k] of [[-12, -24, 24, 4], [-12, -14, 24, 4], [-12, -3, 24, 4], [-2, -24, 4, 25], [-12, -14, 4, 15], [8, -14, 4, 15]]) R(x, y2, w, k, X.red); }); thrown(0.25, 14, 0, 6.3, 76, (x, y2, i, g) => D(x, y2, 4 * (1 - g) + 0.6, i % 3 ? X.black : X.red), { y: -10 }); },
  () => { hush(up(0, 0.06, 0.62, 0.9), 86); shock(0.24, 0, -10, 60, X.black, 7); },
);
export const SAI = { lions, mist, inkSeal };

// ---- DIO: thrown knives, the golden stand's fists, stopped time, frost from the fingertips
const dknife = (x, y, an) => W(x, y, 1, an, () => { B(-12, 0, -3, 0, 4, X.black); B(-3, -4, -3, 4, 2.4, X.gold); P([[-2, -3], [13, -1], [16, 0], [-2, 3]], X.steel); L(0, -1, 12, 0, WHITE); });
const volley = d(
  () => { gone(0.66, 0.9, () => { for (let i = 0; i < 9; i++) { const t = 0.02 + (i % 3) * 0.05, f = si(t, t + 0.16), y = -38 + i * 7.5; dknife(-92 + 84 * f + (i % 2) * 6, y, (-8 - y) * 0.008 * f); if (f > 0 && f < 1) L(-112 + 84 * f, y, -102 + 84 * f, y, X.gold, 0.8); } }); contact(0.2, 0, -10, 10); contact(0.3, -2, 4, 9); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 84); gone(0.7, 0.9, () => { const g = so(0, 0.1); O(-86, -10, 20 * g, 2.4, X.gold); for (let i = 0; i < 12; i++) { const an = i * TAU / 12; L(...at(-86, -10, an, 15 * g), ...at(-86, -10, an, 20 * g), X.gold); } L(-86, -10, -86, -24, WHITE); L(-86, -10, -78, -10, WHITE); }); },
);
const sfist = (x, y, k) => W(x, y, k, 0, () => { B(-26, 0, -6, 0, 9, X.gold); R(-16, -7, 8, 14, X.wine); D(-12, -8, 3, X.green); D(0, 0, 10, X.black); D(0, 0, 8.4, X.gold); for (let i = 0; i < 4; i++) D(6, -5 + i * 3.4, 2.8, X.straw); });
const muda = d(
  () => { for (let i = 0; i < 9; i++) { const t = 0.03 + i * 0.05, f = so(t, t + 0.05), y = -10 + [-22, 8, -6, 18, -30, 2, -16, 14, -10][i]; if (f > 0 && u < t + 0.1) { sfist(-46 + 40 * f, y, 1.15); contact(t + 0.05, 0, y, 6); } } if (u > 0.5) gone(0.66, 0.86, () => sfist(-34 + 34 * so(0.5, 0.56), -10, 2.2)); contact(0.56, 0, -10, 16); burst(0.56, 0, -10, 70, 14, X.gold, 4); },
  () => { hush(up(0, 0.06, 0.66, 0.9), 88); shock(0.56, 0, -10, 70, X.purple, 7); },
);
const wryyy = d(
  // WRYYYY: a golden aura climbs and two fangs snap shut over the target.
  () => { const shut = si(0.1, 0.3); gone(0.66, 0.88, () => { for (const q of [-1, 1]) { const y = -10 + q * (46 - 36 * shut); P([[-32, y + q * 10], [32, y + q * 10], [28, y], [-28, y]], X.wine); for (let i = 0; i < 5; i++) { const x = -22 + i * 11, len = i === 0 || i === 4 ? 22 : 9; P([[x - 5, y], [x + 5, y], [x, y - q * len]], WHITE); } } }); contact(0.3, 0, -10, 13); thrown(0.3, 10, PI / 2, 2.4, 50, (x, y, i, g) => D(x, y, 3 * (1 - g) + 0.8, X.red), { y: -6, fall: 70 }); },
  () => { hush(up(0, 0.08, 0.68, 0.92), 100); gone(0.6, 0.86, () => { for (let i = 0; i < 9; i++) { const x = -48 + i * 12, g = so(0, 0.3), ht = (40 + 46 * h(i)) * g; P([[x - 8, 26], [x + 3 * sin(u * 30 + i), 26 - ht], [x + 8, 26]], i % 2 ? X.gold : X.purple, 0.8); } }); },
);
const freeze = d(
  // Vaporisation freezing: frost creeps up from a touch and sheathes the target's lower half.
  () => { const g = so(0.1, 0.5); gone(0.76, 0.95, () => { B(-56, 4, -34, 0, 7, X.skin); for (let i = 0; i < 4; i++) B(-34, -3 + i * 3, -22 + 10 * so(0, 0.1), -6 + i * 5, 2.6, X.skin); for (let i = 0; i < 11; i++) { const x = -28 + i * 6, ht = (16 + 30 * h(i)) * min(1, g * 1.6 - i * 0.05); if (ht > 1) { P([[x - 6, 25], [x + (h(i + 4) - 0.5) * 10, 25 - ht], [x + 6, 25]], i % 2 ? X.ice : X.blue); L(x, 24, x + (h(i + 4) - 0.5) * 9, 27 - ht, WHITE); } } }); contact(0.14, -16, -2, 9); for (let i = 0; i < 6; i++) { const t = 0.3 + i * 0.06, k = s(t, t + 0.18); if (k > 0 && k < 1) star(-30 + 60 * h(i + 2), -30 + 30 * h(i + 9), 6 * (1 - k), k * 4, WHITE, 4, 0.2); } },
  () => { hush(up(0, 0.08, 0.68, 0.92), 86); E(0, 25, 56 * so(0.1, 0.5), 7, X.ice, 0.7 * (1 - s(0.8, 1))); },
);
export const DIO = { volley, muda, wryyy, freeze };

// ---- Sukuna: the webbed cleave, the bone-mouthed shrine, the fire arrow, black sparks
const slit = (x0, y0, x1, y1, t0) => { const g = so(t0, t0 + 0.05); if (g <= 0) return; const x = x0 + (x1 - x0) * g, y = y0 + (y1 - y0) * g; B(x0, y0, x, y, 3.6, X.black); L(x0, y0, x, y, u < t0 + 0.12 ? WHITE : X.red); };
const web = d(
  // Cleave: the cuts answer the target's own shape, spoke and ring, like a web.
  () => { gone(0.66, 0.9, () => { for (let i = 0; i < 8; i++) { const an = i * PI / 8; slit(cos(an) * -52, -10 + sin(an) * -52, cos(an) * 52, -10 + sin(an) * 52, 0.04 + i * 0.016); } for (const r of [17, 34]) for (let i = 0; i < 10; i++) slit(...at(0, -10, i * TAU / 10, r), ...at(0, -10, (i + 1) * TAU / 10, r), 0.18 + r * 0.002 + i * 0.008); }); contact(0.3, 0, -10, 14); thrown(0.3, 14, 0, 6.3, 64, (x, y, i, g) => R(x, y, 5 * (1 - g) + 1, 2.4, i % 2 ? X.red : X.wine), { y: -10 }); },
  () => { hush(up(0, 0.06, 0.66, 0.9), 90); },
);
const shrine = d(
  () => { slit(-46, -34, 46, 14, 0.36); slit(46, -34, -46, 14, 0.42); contact(0.38, 0, -10, 12); },
  () => { hush(up(0, 0.08, 0.68, 0.92), 104); const g = so(0, 0.26); gone(0.7, 0.92, () => W(0, 25, 1, 0, () => { const H = 74 * g; for (const q of [-1, 1]) B(q * 34, 0, q * 34, -H * 0.66, 8, X.wine); R(-30, -H * 0.62, 60, H * 0.62, X.black); for (let i = 0; i < 6; i++) { const x = -25 + i * 10; P([[x - 4, -H * 0.62], [x + 4, -H * 0.62], [x, -H * 0.62 + 11]], X.bone); P([[x - 4, 0], [x + 4, 0], [x, -10]], X.bone); } for (const [y, w] of [[-H * 0.66, 50], [-H * 0.9, 36]]) { P([[-w - 8, y + 2], [-w * 0.6, y - 9], [w * 0.6, y - 9], [w + 8, y + 2], [w * 0.5, y - 1], [-w * 0.5, y - 1]], X.red); } for (const q of [-1, 1]) { P([[q * 20, -H * 0.9 - 8], [q * 34, -H * 1.1], [q * 27, -H * 0.9 - 6]], X.bone); D(q * 40, -5, 6, X.bone); D(q * 38, -6, 1.6, X.black); D(q * 43, -6, 1.6, X.black); } })); },
);
const blackFlash = d(
  () => { for (let i = 0; i < 5; i++) { const t = 0.04 + i * 0.08, x = [-10, 12, -4, 16, 0][i], y = [-22, -2, 6, -18, -9][i], g = s(t, t + 0.2); if (g > 0 && g < 1) { const r = (i === 4 ? 40 : 24) * (0.5 + g); for (let j = 0; j < 6; j++) { const an = j * TAU / 6 + i; Z(x, y, ...at(x, y, an, r), 7, i * 7 + j, 1.5 * (1 - g), X.red); L(x, y, ...at(x, y, an + 0.25, r * 0.7), X.black); } D(x, y, r * 0.34 * (1 - g), X.black); contact(t, x, y, 6); } } },
  () => { hush(up(0, 0.06, 0.66, 0.9), 96); shock(0.36, 0, -9, 64, X.red, 6); },
);
const fuga = d(
  // Open the furnace: a drawn arrow of fire looses and blooms.
  () => { const f = si(0.2, 0.34), x = -62 + 62 * f; if (u < 0.36) { for (let i = 0; i < 6; i++) flame(x - 8 - i * 8, -10, 9 - i, i % 2 ? 1 : -1); B(x - 30, -10, x + 8, -10, 5, X.orange); L(x - 28, -10, x + 6, -10, WHITE); P([[x + 6, -18], [x + 24, -10], [x + 6, -2]], X.gold); for (const q of [-1, 1]) swath((k) => [-70 + 14 * sin(k * PI / 2), -10 + q * 30 * (1 - k)], 4, 0, 1, X.red, X.gold, X.black, 10); } contact(0.34, 0, -10, 17); burst(0.34, 0, -10, 76, 14, X.gold, 4); },
  () => { hush(up(0, 0.08, 0.68, 0.92), 100); if (u > 0.34) gone(0.66, 0.9, () => { const g = so(0.34, 0.46); column(0, 22 * g, 82 * g, [X.wine, X.red, X.orange]); for (const x of [-44, 44]) column(x, 9 * g, 36 * g, [X.wine, X.red, X.orange]); }); shock(0.34, 0, -8, 78, X.orange, 8); },
);
export const SUKUNA = { web, shrine, blackFlash, fuga };

// ---- Miku: the leek, two long teal tails, a little tiara, a speaker stack
const negi = (x, y, an, k = 1) => W(x, y, k, an, () => { B(-6, 0, 24, 0, 9, X.black); B(-6, 0, 22, 0, 6.4, WHITE); for (const [q, len] of [[-1, 34], [0, 42], [1, 30]]) { B(22, q * 2, 22 + len, q * 11, 6, X.green); L(24, q * 2, 20 + len, q * 10, X.leaf); } for (let i = 0; i < 4; i++) L(-6, -3 + i * 2, -13, -5 + i * 3.4, X.bone); });
const leek = d(
  () => { const a0 = -2.5 + 2.9 * si(0.02, HIT), a1 = a0 - 1.2 * s(HIT + 0.1, 0.42); const an = u < HIT + 0.1 ? a0 : a1 + 2 * so(0.36, 0.5); gone(0.62, 0.82, () => { swath((k) => at(-22, -6, -2.5 + (an + 2.5) * k, 44), 8, 0, 1, X.leaf, WHITE, X.green, 14); negi(-22, -6, an, 1.15); }); contact(HIT, 12, -6, 13); contact(0.48, 12, -6, 10); thrown(HIT, 10, 0, 6.3, 74, (x, y, i, g) => P([[x, y - 5 * (1 - g) - 1], [x + 3, y + 3], [x - 3, y + 2]], i % 2 ? X.leaf : X.bone), { x: 8, y: -6 }); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); shock(HIT, 4, -6, 54, X.leaf, 6); },
);
const teal = X.ice;
const tails = d(
  () => { const spin = so(0, 0.55) * 9; gone(0.64, 0.88, () => { for (let i = 0; i < 2; i++) { const a0 = spin + i * PI; swath((k) => [cos(a0 - k * 2.6) * (8 + 46 * k), -10 + sin(a0 - k * 2.6) * (5 + 22 * k)], 13, 0, 1, X.green, teal, X.black, 18); D(cos(a0) * 8, -10 + sin(a0) * 5, 5.4, X.black); R(cos(a0) * 8 - 3, -13 + sin(a0) * 5, 6, 6, X.pink); } }); contact(0.24, 0, -10, 13); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); shock(0.24, 0, -10, 62, teal, 6); },
);
const tiara = d(
  // World is mine: a tiara drops from above and hearts burst off the target.
  () => { const f = si(0.04, 0.24); gone(0.66, 0.88, () => { const y = -92 + 46 * f; P([[-26, y + 8], [-28, y - 10], [-13, y], [0, y - 16], [13, y], [28, y - 10], [26, y + 8]], X.black); P([[-23, y + 6], [-25, y - 6], [-12, y + 3], [0, y - 11], [12, y + 3], [25, y - 6], [23, y + 6]], X.gold); D(0, y - 1, 3.4, X.pink); D(-14, y + 3, 2.4, teal); D(14, y + 3, 2.4, teal); }); contact(0.24, 0, -12, 12); thrown(0.24, 14, -PI / 2, TAU, 70, (x, y, i, g) => { const r = 5 * (1 - g) + 2; D(x - r * 0.5, y, r * 0.6, X.pink); D(x + r * 0.5, y, r * 0.6, X.pink); P([[x - r, y + 0.5], [x + r, y + 0.5], [x, y + r * 1.3]], X.pink); }, { y: -12, fall: 20 }); },
  () => { hush(up(0, 0.06, 0.62, 0.9), 88); shock(0.24, 0, -12, 58, X.pink, 6); },
);
const encore = d(
  // Encore drop: a stack of stage speakers slams down and the bass rolls out.
  () => { const f = si(0.04, 0.24), y = -96 + 82 * f; gone(0.6, 0.82, () => { R(-22, y - 30, 44, 42, X.black); R(-19, y - 27, 38, 36, X.iron); for (const [cy, r] of [[y - 17, 7], [y + 1, 9]]) { D(0, cy, r, X.black); D(0, cy, r * 0.65, teal); D(0, cy, r * 0.25, X.black); } L(-19, y - 7, 19, y - 7, teal); }); contact(0.24, 0, -6, 15); if (u > 0.24) gone(0.6, 0.86, () => { for (let i = 0; i < 12; i++) { const x = -66 + i * 12, ht = (10 + 30 * h(i)) * abs(sin(u * 26 + i * 1.7)); R(x - 4, 25 - ht, 8, ht, i % 2 ? teal : X.pink); } }); },
  () => { hush(up(0, 0.06, 0.62, 0.9), 88); shock(0.24, 0, -6, 70, teal, 8); shock(0.34, 0, -6, 56, X.pink, 5); },
);
export const MIKU = { leek, tails, tiara, encore };
