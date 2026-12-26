// Wave 4 (heroes 46-60): blows that could not be told apart with the hero covered, redrawn from the hero's own mark.
// Every picture is drawn around the point of contact; the floor is y = 25 and the hero stands on the left.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, G, W, F, Z, move, glint, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, curve, thrown } from "./_blow.js";
import { IN, chips, gone, eye } from "./_lead.js";
import { shock } from "./std-d3-kit.js";

const pic = (name, seed, is, tell, back, front) => move(name, { is, d: 1.15, tell, back, front }, seed);
const fin = (name, seed, is, back, front) => move(name, { is, d: 0.8, back, front }, seed);
const d = (front, back = () => {}) => ({ front, back });
/** A polyline drawn up to share k. */
const path = (pts, w, c, k = 1) => { const n = (pts.length - 1) * max(0, min(1, k)); for (let i = 0; i < n; i++) { const t = min(1, n - i), [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; B(x0, y0, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w, c); } };

// ---- Bell Cranel: the black Hestia knife carved with glowing letters, the white bell that charges a blow, the red firebolt
/** The knife, hilt at (0, 0), blade to the right: black steel, violet edge, a row of carved letters that light up. */
const hestia = (x, y, an, k = 1, lit = 1) => W(x, y, k, an, () => {
  P([[2, -10], [30, -9], [52, 0], [32, 5], [2, 6]], X.purple);
  P([[4, -7], [30, -6], [46, -0.5], [31, 2], [4, 3]], X.black);
  for (let i = 0; i < 6; i++) { const q = 9 + i * 6, on = lit * 6 > i ? C[3] : X.iron; B(q, -4, q + 2, 0, 1.6, on); L(q, -1, q + 3, -3, on); }
  B(0, -12, 0, 8, 5, X.purple); B(-15, -1, -1, -1, 8, X.black); for (let i = 0; i < 3; i++) L(-13 + i * 4, -4, -11 + i * 4, 2, X.purple); D(-17, -1, 3.6, X.gold);
});
/** The white bell of a charge, hanging from a golden yoke; motes of light run into it. */
const whiteBell = (x, y, k, swing) => W(x, y, k, swing, () => {
  P([[-17, 17], [-13, -6], [-6, -16], [6, -16], [13, -6], [17, 17]], X.gold);
  P([[-14, 15], [-11, -5], [-5, -13], [5, -13], [11, -5], [14, 15]], WHITE);
  B(-18, 18, 18, 18, 5, X.gold); D(0, 23, 4.5, X.gold); O(0, -19, 4, 2, X.gold); L(-8, -3, -10, 12, X.ice);
});
const motes = (x, y, n, t0, t1) => { for (let i = 0; i < n; i++) { const k = s(t0 + h(i) * (t1 - t0) * 0.6, t1); if (k <= 0 || k >= 1) continue; const an = h(i + 9) * TAU, r = (44 + 22 * h(i + 4)) * (1 - k * k); const [px, py] = at(x, y, an, r), [qx, qy] = at(x, y, an, r + 9); B(px, py, qx, qy, 2, i % 3 ? WHITE : X.gold); D(px, py, 2.2, WHITE); } };
/** Firebolt: lightning made of fire — sharp corners, a red body, a yellow heart and flame tongues at each bend. */
const firebolt = (x0, y0, x1, y1, k, phase = 0, w = 1) => {
  if (k <= 0) return;
  const V = Array.from({ length: 8 }, (_, i) => { const q = i / 7, j = i && i < 7 ? (i % 2 ? -1 : 1) * (9 + 6 * h(i + phase)) : 0; return [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + j]; });
  path(V, 11 * w, X.wine, k); path(V, 7.5 * w, X.red, k); path(V, 3.6 * w, X.orange, k); path(V, 1.4 * w, X.gold, k);
  for (let i = 1; i < 7 * k; i++) { const [px, py] = V[i], dy = i % 2 ? -1 : 1; P([[px - 7, py], [px - 10, py + dy * 13 * w], [px + 1, py + dy * 3]], X.red); P([[px - 5, py], [px - 7, py + dy * 8 * w], [px, py + dy]], X.orange); }
};
const palmOpen = (x, y) => { B(x - 16, y + 6, x, y, 9, X.black); D(x + 2, y - 1, 6.5, X.skin); for (let i = -1; i <= 1; i++) B(x + 4, y - 1 + i * 4, x + 13, y - 1 + i * 7, 3.6, X.skin); };

export const dungeonFarmerDances = {
  knife: d((o) => {
    const v = o?.v === 4 ? -0.35 : o?.v === 2 ? 0.3 : 0, t = so(0.04, HIT + 0.08);
    F(1 - s(0.66, 0.86), () => {
      path(curve((q) => at(-26, 6, PI * (1.02 + 0.86 * q) + v, 46)), 9, X.purple, t); path(curve((q) => at(-26, 6, PI * (1.02 + 0.86 * q) + v, 46)), 3.5, WHITE, t);
      const [px, py] = at(-26, 6, PI * (1.02 + 0.86 * t) + v, 34); hestia(px, py, PI * (1.02 + 0.86 * t) + v + PI * 0.3, 1.05, so(0.05, 0.4));
    });
    contact(HIT, 0, -6, 9); chips(HIT, 8, -0.5, 2.2, 52, [X.purple, WHITE]);
  }),
  firebolt: d(() => {
    const k = si(0.02, HIT);
    F(1 - s(0.5, 0.74), () => { palmOpen(-84, -6); firebolt(-70, -8, 4, -6, k, (u * 20) | 0); });
    contact(HIT, 0, -6, 11); shock(HIT, 0, -6, 30, X.orange, 4);
    thrown(HIT, 10, 0, 3, 50, (x, y, i) => P([[x, y], [x - 4, y - 8], [x + 4, y - 3]], i % 2 ? X.red : X.gold), { y: -6 });
  }, () => hush(up(0, 0.2, 0.55, 0.9), 60, -6)),
  bell: d(() => {
    const k = si(0.34, 0.44);
    F(1 - s(0.42, 0.56), () => { whiteBell(-34, -50, so(0, 0.12), 0.45 * sin(u * 34)); motes(-34, -46, 14, 0, 0.36); for (let i = 0; i < 2; i++) { const g = (u * 3 + i * 0.5) % 1; F(1 - g, () => O(-34, -46, 16 + 24 * g, 2, WHITE)); } });
    F(1 - s(0.72, 0.9), () => { if (k > 0) { path([[-62, 22], [42, -40]], 8, X.purple, k); path([[-62, 22], [42, -40]], 3, WHITE, k); hestia(-62 + 76 * k, 22 - 45 * k, -0.54, 1.1); } });
    contact(0.44, 0, -10, 13); shock(0.44, 0, -10, 40, WHITE, 4);
  }, () => hush(up(0, 0.2, 0.7, 0.95), 62, -16)),
};
export const dungeonFarmerFinish = fin("dungeon_farmer finish", 9401, "Chuông trắng reo gom hạt sáng trên tay Bell, rồi tia Firebolt đỏ phóng từ lòng bàn tay tới quái và dao Hestia đen khắc chữ rạch theo",
  () => hush(up(0, 0.15, 0.75, 0.96), 74),
  () => {
    const k = si(0.3, 0.42), c = si(0.5, 0.6);
    F(1 - s(0.4, 0.5), () => { whiteBell(-78, -48, so(0, 0.14) * 1.15, 0.4 * sin(u * 38)); motes(-78, -30, 18, 0, 0.3); });
    F(1 - s(0.66, 0.84), () => { palmOpen(-92, -6); firebolt(-78, -8, 2, -6, k, (u * 18) | 0, 1.25); });
    contact(0.42, 0, -6, 14); shock(0.42, 0, -6, 46, X.orange, 5);
    F(1 - s(0.82, 0.96), () => { if (c > 0) { path([[-40, -52], [34, 14]], 9, X.purple, c); path([[-40, -52], [34, 14]], 3.4, WHITE, c); hestia(-40 + 58 * c, -52 + 52 * c, 0.73, 1.15); } });
    contact(0.6, 4, -10, 10); chips(0.6, 10, -PI / 2, 3, 64, [X.red, X.gold, X.purple]); scar(0.44, -30, 36, 4); roll(0.46, 0, 6, 60, X.brown, X.gold);
  });

// ---- Zaraki Kenpachi: a long, notched, bandaged sword that sheds sparks, and the little bells at the tips of spiked hair
const notched = (x, y, an, len = 92, k = 1) => W(x, y, k, an, () => {
  const top = [[8, -5]]; for (let i = 0; i < 9; i++) { const q = 12 + i * (len - 20) / 9; top.push([q, -11], [q + 4, -6], [q + 7, -10]); }
  P([...top, [len, -8], [len + 9, -1], [len - 4, 7], [8, 6]], X.black);
  P([[9, -3], ...top.slice(1).map(([q, w]) => [q, w + 2]), [len - 2, -5], [len + 4, -1], [len - 5, 4], [9, 4]], X.steel);
  L(12, 2, len - 8, 2, WHITE); L(20, -2, len - 22, -2, X.iron);
  B(-22, 0, 7, 0, 9, X.black); for (let i = 0; i < 5; i++) L(-19 + i * 5, -4, -16 + i * 5, 4, X.bone); path([[-22, 0], [-31, 8 + 3 * sin(u * 25)], [-38, 4]], 3, X.bone);
});
const bell = (x, y, r, sw) => { const bx = x + sin(sw) * r; D(bx, y, r, X.black); D(bx, y, r - 1.4, X.gold); D(bx - r * 0.3, y - r * 0.35, r * 0.28, WHITE); L(bx - r * 0.7, y + r * 0.25, bx + r * 0.7, y + r * 0.25, X.black); D(bx, y + r * 0.55, r * 0.22, X.black); };
/** The spiked head with a bell on every spike. */
const spikedHead = (x, y, k) => W(x, y, k, 0, () => {
  const tips = [[-30, -2], [-25, -22], [-8, -30], [12, -28], [26, -16], [28, 4]];
  tips.forEach(([tx, ty], i) => { P([[-6 + i * 2, -4], [tx, ty], [2 + i * 1.6, 2]], X.black); });
  D(0, 2, 10, X.black); D(1, 5, 7.5, X.skin); B(-6, 1, 1, 6, 3, X.black); D(5, 3, 1.8, X.red); L(-2, 9, 8, 8, WHITE);
  tips.forEach(([tx, ty], i) => bell(tx, ty + 3, 5, sin(u * 30 + i * 2) * 1.2));
});
const grind = (x, y, t, n = 16) => thrown(t, n, -0.4, 2.6, 62, (px, py, i) => { B(px, py, px - 6, py + 2, 2, i % 3 ? X.gold : WHITE); }, { x, y, life: 0.45, fall: 20 });

export const sawBerserkerDances = {
  hew: d(() => {
    const t = si(0.02, HIT), an = -2.1 + 2.55 * t;
    F(1 - s(0.7, 0.9), () => { spikedHead(-70, -26, 0.9); path(curve((q) => at(-34, 2, -2.1 + (an + 2.1) * q, 46)), 9, X.orange, 1); path(curve((q) => at(-34, 2, -2.1 + (an + 2.1) * q, 46)), 2.5, WHITE, 1); notched(-34, 2, an, 78); });
    contact(HIT, 2, -2, 10); grind(2, -4, HIT, 20); shock(HIT, 2, -4, 32, X.gold, 4);
  }),
  rend: d(() => {
    const t = si(0.02, HIT), saw = u > HIT && u < 0.55 ? sin(u * 90) * 5 : 0;
    F(1 - s(0.72, 0.92), () => { spikedHead(-72, -30, 0.9); notched(-52 + 16 * t + saw, 20 - 10 * t, -0.3, 88); });
    contact(HIT, 0, -6, 9); for (const at0 of [HIT, 0.3, 0.42]) grind(8 + saw, -8, at0, 10);
  }, () => hush(up(0, 0.2, 0.6, 0.9), 58, -8)),
};
export const sawBerserkerStar1 = pic("saw_berserker star 1", 9411, "Chuông trên tóc nhọn rung, thanh kiếm sứt mẻ mài tóe lửa rồi bổ một nhát từ trời xuống, chẻ đôi nền đất",
  () => { hush(up(0, 0.2, 0.85, 1), 80); spikedHead(-72, -26, so(0, 0.3) * 1.25); const g = so(0.15, 0.6); notched(-44, -8, -1.25, 74 * g + 8); grind(-30, -52, 0.3, 14); grind(-22, -66, 0.55, 14); },
  () => {
    hush(up(0, 0.06, 0.7, 0.95), 86);
    const g = so(IN - 0.04, IN + 0.1); F(1 - s(0.84, 0.98), () => { P([[-3 * g, 26], [-24 * g, 30], [-8, 44], [-2, 34]], X.black); P([[-9 * g, 25], [0, 62 * g + 4], [9 * g, 25], [2, 30], [0, 25]], X.orange); P([[-4 * g, 25], [0, 48 * g + 4], [4 * g, 25]], X.gold); for (const dir of [-1, 1]) path([[dir * 6, 26], [dir * 30, 30], [dir * 44, 25], [dir * 68, 29]], 3, X.black, g); });
  },
  () => {
    const t = si(0.06, IN), an = -2.0 + 3.5 * t;
    F(1 - s(0.46, 0.62), () => { spikedHead(-76, -28, 1.15); notched(-40, -26, min(1.05, an), 100, 1.05); });
    F(1 - s(0.66, 0.9), () => { if (t > 0.3) { path(curve((q) => [-58 + 66 * q, -96 + 121 * q * q]), 15, X.orange, so(0.1, IN)); path(curve((q) => [-58 + 66 * q, -96 + 121 * q * q]), 5, WHITE, so(0.1, IN)); } });
    contact(IN, 2, 0, 18); shock(IN, 4, 20, 66, X.gold, 6); grind(6, 8, IN, 24); chips(IN, 14, -PI / 2, 2.6, 76, [X.brown, X.iron, X.orange], 18); roll(IN, 0, 8, 88, X.brown, X.gold);
  });

export const sawBerserkerFinish = fin("saw_berserker finish", 9412, "Chuông leng keng, thanh kiếm sứt răng cưa chém ngang một nhát duy nhất, vệt chém cam tách đôi không gian và tia lửa mài văng dài",
  () => { hush(up(0, 0.1, 0.8, 0.98), 82); const g = so(0.34, 0.44); F(1 - s(0.76, 0.94), () => { if (g <= 0) return; P([[-104 * g, -9], [0, -18 - 8 * up(0.34, 0.5, 0.6, 0.9)], [104 * g, -9], [0, -4]], X.orange); L(-100 * g, -10, 100 * g, -10, WHITE); }); },
  () => {
    const t = si(0.18, 0.36), an = -2.9 + 3.05 * t;
    F(1 - s(0.66, 0.86), () => { spikedHead(-84, -34, 1.2 + 0.05 * sin(u * 50)); notched(-44, -10, an, 96, 1.05); if (t > 0) { path(curve((q) => at(-44, -10, -2.9 + (an + 2.9) * q, 66)), 12, X.orange, 1); path(curve((q) => at(-44, -10, -2.9 + (an + 2.9) * q, 66)), 4, WHITE, 1); } });
    contact(0.36, 4, -10, 17); shock(0.36, 4, -10, 62, X.gold, 6); for (const [x, t0] of [[-30, 0.36], [10, 0.39], [44, 0.43]]) grind(x, -10, t0, 14); chips(0.38, 10, -PI / 2, 3, 60, [X.steel, X.orange, X.iron]); scar(0.4, -48, 52, 5); roll(0.4, 0, 6, 80, X.brown, X.gold);
  });

// ---- Aizen: kido cast with two fingers, the air around it cracking like the mirror of a hypnosis
export const dreamSwordsmanDances = {
  raikoho: d(() => {
    const k = si(0.06, HIT);
    F(1 - s(0.6, 0.8), () => {
      B(-92, 4, -74, -4, 9, X.black); D(-72, -5, 6, X.skin); B(-70, -7, -58, -9, 3.4, X.skin); B(-70, -3, -59, -5, 3.4, X.skin);
      for (let i = 0; i < 2; i++) O(-54, -7, 11 + i * 6, 2, i ? C[2] : WHITE); for (let i = 0; i < 4; i++) { const an = u * 6 + i * PI / 2; L(...at(-54, -7, an, 17), ...at(-54, -7, an + 2.2, 17), C[2]); }
      if (k > 0) { const x = -52 + 52 * k; B(-52, -7, x, -7, 20, X.purple); B(-52, -7, x, -7, 12, X.gold); B(-52, -7, x, -7, 5, WHITE); Z(-52, -7, x, -7, 16, (u * 30) | 0, 1, X.gold); }
    });
    contact(HIT, 0, -7, 11);
    // The scene breaks like glass: the thing that was hit was never there.
    const c = so(HIT, HIT + 0.08); F(1 - s(0.66, 0.9), () => { if (c <= 0) return; for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + 0.3, r = 26 + 20 * h(i); const [mx, my] = at(0, -7, an + 0.18, r * 0.55), [ex, ey] = at(0, -7, an, r * c); path([[0, -7], [mx, my], [ex, ey]], 1.6, WHITE); } });
    thrown(0.3, 10, 0, TAU, 44, (x, y, i) => { P([[x, y - 8], [x + 6, y + 2], [x - 4, y + 5]], C[2]); L(x, y - 8, x - 4, y + 5, WHITE); }, { y: -7, fall: 30 });
  }, () => hush(up(0, 0.2, 0.62, 0.9), 62, -7)),
};

// ---- Garou: the monster palm throws a piece of the night sky that bursts into gamma rays
const monsterArm = (x, y, k) => W(x, y, k, 0, () => {
  B(-34, 14, -6, 3, 15, X.black); B(-34, 14, -6, 3, 9, X.wine); L(-28, 11, -10, 4, X.red);
  D(0, 0, 11, X.black); D(0, 0, 8, X.wine);
  for (const [an, len] of [[-1.15, 18], [-0.45, 22], [0.2, 22], [0.9, 17]]) { const [mx, my] = at(0, 0, an, len * 0.7), [ex, ey] = at(0, 0, an + 0.35, len + 5); path([[0, 0], [mx, my], [ex, ey]], 5.5, X.black); L(mx, my, ex, ey, X.red); }
});
const cosmos = (x, y, r) => { if (r < 2) return; D(x, y, r + 3, X.red); D(x, y, r, X.black); for (let i = 0; i < 9; i++) { const [px, py] = at(x, y, h(i) * TAU + u * 4, r * 0.82 * h(i + 3)); D(px, py, i % 3 ? 0.8 : 1.6, i % 2 ? WHITE : X.gold); } glint(x, y, r * 0.55); };
export const heroHunterDances = {
  gamma: d(() => {
    const k = si(0.1, HIT + 0.04), x = -52 + 52 * k, burst = so(HIT + 0.04, HIT + 0.3);
    F(1 - s(0.5, 0.7), () => monsterArm(-70, -4, 1));
    F(1 - s(0.46, 0.56), () => cosmos(x, -8, 6 + 9 * so(0, 0.2)));
    F(1 - s(0.66, 0.92), () => { if (burst <= 0) return; for (let i = 0; i < 4; i++) { const an = i * PI / 2 + 0.12, len = (i % 2 ? 56 : 66) * burst; P([at(0, -8, an - 0.16, 10), at(0, -8, an, len), at(0, -8, an + 0.16, 10)], X.red); P([at(0, -8, an - 0.07, 8), at(0, -8, an, len * 0.85), at(0, -8, an + 0.07, 8)], WHITE); } for (let i = 0; i < 4; i++) { const an = i * PI / 2 + PI / 4; B(...at(0, -8, an, 12), ...at(0, -8, an, 34 * burst), 3, X.gold); } cosmos(0, -8, 14 * (1 - s(0.5, 0.85))); O(0, -8, 16 + 28 * burst, 3 * (1 - burst) + 1, X.gold); });
    contact(HIT + 0.04, 0, -8, 12); thrown(HIT + 0.04, 14, 0, TAU, 60, (px, py, i) => { glint(px, py, 3 + (i % 3), i % 2 ? X.gold : WHITE); }, { y: -8, fall: 10 });
  }, () => hush(up(0, 0.18, 0.72, 0.96), 76, -8)),
};

// ---- Eren: the bitten hand, the yellow lightning, the hardened crystal fist and the steaming titan
const steam = (x, y, r, t0) => { for (let i = 0; i < 6; i++) { const g = (u * 1.4 + h(i + t0)) % 1; F((1 - g) * 0.8, () => { D(x + (h(i + 1) - 0.5) * r * 2, y - 34 * g, 3 + 7 * g, X.bone); }); } };
/** A titan fist, knuckles to the right: red muscle bands, then cased in faceted crystal as k rises. */
const titanFist = (x, y, k, cryst = 0, rot = 0) => W(x, y, k, rot, () => {
  B(-52, 6, -10, 0, 25, X.black); B(-52, 6, -10, 0, 20, X.wine); for (let i = 0; i < 4; i++) L(-48 + i * 10, -2 - i, -40 + i * 10, 14 - i, X.skin);
  P([[-14, -17], [12, -19], [23, -12], [24, 13], [10, 19], [-14, 16]], X.black);
  P([[-11, -14], [11, -16], [19, -10], [20, 11], [9, 15], [-11, 13]], X.skin);
  for (let i = 0; i < 3; i++) L(3, -8 + i * 8, 20, -8 + i * 8, X.wine); B(-6, 9, 9, 9, 6, X.skin); L(-6, 6, 9, 6, X.wine);
  F(cryst, () => { P([[-16, -19], [2, -30], [10, -20], [28, -24], [26, -6], [36, 3], [23, 11], [26, 24], [8, 19], [-2, 27], [-17, 16]], X.ice, 0.55); for (const [a0, b0, a1, b1] of [[2, -30, 10, -6], [28, -24, 10, -6], [36, 3, 10, -6], [26, 24, 10, -6], [-17, -19, 10, -6], [-2, 27, 10, -6]]) L(a0, b0, a1, b1, WHITE); glint(22, -16, 6); });
});
export const titanHeirDances = {
  warhammer: d(() => {
    const t = si(0.02, HIT);
    F(1 - s(0.72, 0.92), () => { titanFist(-70 + 48 * t, -6, 1.05, so(0.0, 0.14)); steam(-56, -14, 16, 3); });
    contact(HIT, 4, -6, 12); shock(HIT, 4, -6, 36, X.ice, 4); chips(HIT, 12, 0, 2.6, 58, [X.ice, WHITE]); roll(HIT, 0, 5, 52, X.brown, X.gold);
  }),
};
/** The titan's head: long dark hair, hollow cheeks, green eyes, a lipless jaw of bare teeth. */
const titanHead = (x, y, k, jaw = 0) => W(x, y, k, 0, () => {
  P([[-26, 22], [-28, -12], [-16, -30], [10, -32], [25, -18], [27, 14], [18, 22], [16, -8], [-17, -8], [-19, 24]], X.black);
  P([[-18, -10], [-4, -20], [16, -14], [18, 8], [10, 24 + jaw], [-8, 24 + jaw], [-17, 8]], X.skin);
  P([[-18, -10], [-6, -22], [3, -8], [8, -21], [18, -12], [10, -26], [-10, -28]], X.black);
  for (const dx of [-8, 8]) eye(dx, -4, 6, 1, X.leaf, X.gold);
  R2(-13, 9, 26, 6 + jaw, X.wine); for (let i = 0; i < 8; i++) { B(-12 + i * 3.4, 9, -12 + i * 3.4, 13, 2.4, WHITE); B(-12 + i * 3.4, 12 + jaw, -12 + i * 3.4, 15 + jaw, 2.4, X.bone); }
  L(-16, 4, -10, 16, X.wine); L(16, 4, 10, 16, X.wine);
});
const R2 = (x, y, w, ht, c) => P([[x, y], [x + w, y], [x + w, y + ht], [x, y + ht]], c);
const goldBolt = (x, t, seed) => { const k = si(t, t + 0.07); if (k <= 0) return; F(1 - s(t + 0.16, t + 0.34), () => { B(x, -104, x, -104 + 129 * k, 16 * (1 - s(t, t + 0.3)) + 2, X.gold); B(x, -104, x, -104 + 129 * k, 5, WHITE); Z(x - 4, -104, x + 3, -104 + 129 * k, 22, seed, 1, X.gold); }); };
export const titanHeirFinish = fin("titan heir finish", 9421, "Bàn tay bị cắn rỉ đỏ, sét vàng giáng xuống, đầu Titan mắt xanh hàm trơ răng hiện trong hơi nước và tung cú đấm khổng lồ",
  () => { hush(up(0, 0.1, 0.8, 0.98), 82); goldBolt(-52, 0.1, 5); F(so(0.16, 0.26) * (1 - s(0.78, 0.96)), () => { titanHead(-52, -44, 1.15, 5 * up(0.28, 0.36, 0.6, 0.7)); steam(-52, -20, 34, 1); }); },
  () => {
    F(1 - s(0.14, 0.22), () => { B(-96, 22, -78, 4, 10, X.skin); D(-76, 2, 8, X.skin); for (let i = 0; i < 4; i++) B(-78 + i * 3, -2, -76 + i * 3, -12, 3, X.skin); for (let i = 0; i < 4; i++) D(-78 + i * 4, 3 + (i % 2) * 3, 1.8, X.red); });
    const t = si(0.28, 0.42);
    F(so(0.22, 0.3) * (1 - s(0.72, 0.9)), () => titanFist(-58 + 36 * t, -16 + 12 * t, 1.3, 0, 0.12));
    contact(0.42, 6, -4, 16); shock(0.42, 6, -2, 58, X.gold, 6); chips(0.42, 14, -0.6, 2.8, 70, [X.gold, X.bone, X.brown]); roll(0.42, 0, 8, 84, X.brown, X.gold); scar(0.42, -34, 40, 5);
  });
export const titanHeirStar3 = pic("titan_heir star 3", 9422, "Pha lê cứng hóa mọc bọc kín nắm đấm Titan khổng lồ rồi nện xuống, sàn nứt, tinh thể văng",
  () => { hush(up(0, 0.2, 0.85, 1), 80); const g = so(0, 0.3); titanFist(-52, -50, g * 1.35, so(0.3, 0.75), 0.5); steam(-52, -40, 30, 2); goldBolt(-70, 0.05, 9); },
  () => hush(up(0, 0.06, 0.7, 0.95), 86),
  () => {
    const t = si(0.08, IN);
    F(1 - s(0.76, 0.94), () => titanFist(-46 + 32 * t, -56 + 50 * t, 1.35, 1, 0.5 + 0.35 * t));
    contact(IN, 6, 0, 18); shock(IN, 4, 14, 64, X.ice, 6);
    const g = so(IN, IN + 0.12); gone(0.74, 0.92, () => { for (let i = 0; i < 6; i++) { const dir = i % 2 ? 1 : -1, x = dir * (22 + (i >> 1) * 19), ht = (34 - (i >> 1) * 8) * g; if (g > 0) { P([[x - 8, 27], [x + dir * 6, 27 - ht], [x + 8, 27]], X.ice, 0.85); L(x + dir * 6, 27 - ht, x, 27, WHITE); } } });
    chips(IN, 16, -PI / 2, 2.8, 74, [X.ice, WHITE, X.steel], 4); roll(IN, 0, 7, 80, X.brown, X.gold); scar(IN, -44, 44, 5);
  });

// ---- Luffy: conqueror's will — the straw hat, a black rubber fist from his side and black lightning edged in red
const strawHat = (x, y, k, tilt) => W(x, y, k, tilt, () => { E(0, 6, 24, 7, X.black); E(0, 5, 22, 5.5, X.straw); P([[-13, 4], [-12, -8], [-6, -13], [6, -13], [12, -8], [13, 4]], X.black); P([[-11, 3], [-10, -7], [-5, -11], [5, -11], [10, -7], [11, 3]], X.straw); R2(-11.5, -2, 23, 5, X.red); for (let i = -2; i <= 2; i++) L(i * 4, -10, i * 5, -4, X.gold); });
const haki = (x0, y0, x1, y1, seed, k = 1) => { const V = Array.from({ length: 6 }, (_, i) => { const q = i / 5, j = i && i < 5 ? (h(i + seed) - 0.5) * 22 : 0; return [x0 + (x1 - x0) * q + j * 0.4, y0 + (y1 - y0) * q + j]; }); path(V, 6, X.red, k); path(V, 3, X.black, k); };
export const rubberCaptainFinish = fin("rubber_captain finish", 9431, "Mũ rơm bay lên, nắm đấm cao su bọc đen kéo dài từ phía Luffy nện vào quái, sét đen viền đỏ của ý chí vương giả tỏa khắp sàn",
  () => { hush(up(0, 0.1, 0.8, 0.98), 84); const k = so(0.3, 0.46); F(1 - s(0.72, 0.92), () => { for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2; haki(0, -8, ...at(0, -8, an, 40 + 38 * h(i)), i * 3 + ((u * 12) | 0), k); } }); },
  () => {
    const lift = so(0, 0.3), t = si(0.14, 0.34), wind = so(0, 0.14) * (1 - t);
    F(1 - s(0.78, 0.96), () => strawHat(-74, -28 - 26 * lift + 4 * sin(u * 9), 1.35, -0.35 + 0.2 * sin(u * 7)));
    F(1 - s(0.66, 0.86), () => { const hx = -88 - 14 * wind, x = -88 + 76 * t - 20 * wind; B(-100, 8, hx, -2, 13, X.red); B(hx, -2, x, -6, 11, X.black); B(hx, -2, x, -6, 8, X.skin);
      P([[x - 10, -19], [x + 10, -20], [x + 18, -13], [x + 18, 8], [x + 8, 13], [x - 10, 10]], X.red); P([[x - 8, -17], [x + 9, -18], [x + 15, -11], [x + 15, 6], [x + 7, 10], [x - 8, 8]], X.black); for (let i = 0; i < 3; i++) L(x + 3, -10 + i * 7, x + 15, -10 + i * 7, X.iron); D(x - 2, -10, 3, X.iron); haki(x - 16, -22, x + 16, 12, (u * 22) | 0); });
    contact(0.34, 2, -8, 17); shock(0.34, 2, -8, 56, X.red, 7); shock(0.44, 2, -8, 70, X.black, 4); chips(0.34, 12, -0.4, 2.8, 66, [X.black, X.red, X.straw]); scar(0.36, -40, 46, 5); roll(0.36, 0, 6, 76, X.brown, X.gold);
  });

/** Gives a strike these pictures on top of the ones it already has, keeping the back layer of the others. */
export function redraw(strike, list, pictures) {
  const behind = strike.drawBack;
  pictures(strike, list);
  const mine = strike.drawBack;
  strike.drawBack = (pp, t, o) => (list[o.dance] ? mine : behind)?.(pp, t, o);
}
