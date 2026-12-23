import { hex, rgb } from "./color.js";
// A stock character to try effects on: status effects wrap its silhouette, hits land on it, auras sit
// behind it. Previews and the gallery draw it; effects only read its mask through o.actor.

const HERO = [
  "....kkkkk...",
  "..kkhhhhhk..",
  ".khhhhhhhhk.",
  ".khhhhhhhhhk",
  ".khhssssshhk",
  ".khsessesshk",
  ".khsessesshk",
  "..ksssssssk.",
  "...kkSSSkk..",
  "..kttttttk..",
  ".kttTttTttk.",
  ".ksttTTttsk.",
  ".kstttttttk.",
  "..kbbbbbbk..",
  "..kppkkppk..",
  "..kppk.kppk.",
  "..kppk.kppk.",
  "..koook.kook",
  "..kkkkk.kkkk",
];
const HERO_PAL = {
  k: "#17121f", h: "#7a4128", s: "#f3c49d", S: "#c98b6c", e: "#17121f",
  t: "#5f6f94", T: "#46536f", b: "#8a5a32", p: "#38334a", o: "#6a4030",
  // the 2x character's extra detail
  H: "#a35d34", w: "#ffffff", m: "#a3564a", g: "#e8c060", L: "#7f90b6", O: "#8f5a3f", P: "#4b4560",
  // the scarf
  c: "#f53cd1", C: "#ff8fe6", D: "#a31f8a",
};
// the dummy: a neutral shell that lets any effect's colors do the talking, near and far limbs, dark bands at the joints, a small mark
const DUMMY_PAL = {
  k: "#0e0c14", A: "#e4e6ec", B: "#b6b9c3", C: "#868995", D: "#5c5e6a", E: "#6e707c", F: "#4b4d58", G: "#34353f", J: "#2a2b33", m: "#f53cd1",
};
// The same character at twice the size (24 x 38), standing easy: the rest pose of src/core/rig.js, baked.
const HERO2 = [
  "...........kkk..........",
  "..........kAABk.........",
  ".........kAAABJk........",
  ".........kABBJJk........",
  ".........kBBBJCDk.......",
  ".........kBCJDDDk.......",
  ".........kkJJJDk........",
  ".......kkkkABBJCkk......",
  "......kAABCJBCCCkDk.....",
  "......kABBCJCCCmDkDk....",
  "......kBBCDDJCDDDkDk....",
  "......kABCDJDDDDDkk.....",
  ".....kAABDkDDDDJkk......",
  ".....kABCDkDDJJGkk......",
  ".....kABCkJJJGGGkk......",
  "....kJJCDkFFFGGGk.......",
  "....kAJJDkJJJGGGk.......",
  "....kJCJJkABBJGGk.......",
  ".....kJCCkBBCDJJJk......",
  ".....kCCCJBBCDJJDk......",
  ".....kCCCDJCCDkJDDk.....",
  "......kCDDJBCDkDDDk.....",
  ".......kDJJJCDkDDDkk....",
  ".......kJBCJCDkDDDkk....",
  ".......kBDJBCDkCDDkk....",
  "........kJJBCDkCDDk.....",
  "........kBBBCDkCCDDk....",
  "........kBBBCDkCCDDk....",
  ".........kBBCDkJDDDk....",
  "........kBJJJJkCJJJk....",
  "........kBBCCDkCCDDk....",
  "........kBBCDDkCDDk.....",
  "........kBBCDkCCDDk.....",
  "........kBCCDkCCDDk.....",
  "........kBCDDkCDDDk.....",
  ".......kJBCJkkkDJkkkk...",
  ".......kAJJAAAAkCCCCCk..",
  "........kkkkkkkkkkkkk...",
];


function maskOf(rows, k = 1) {
  const h = rows.length * k, w = rows[0].length * k, data = new Uint8Array(w * h);
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === ".") return;
    for (let j = 0; j < k * k; j++) data[(y * k + ((j / k) | 0)) * w + x * k + (j % k)] = 1;
  }));
  return { w, h, data };
}

const MASKS = { 1: maskOf(HERO, 1), 2: maskOf(HERO2, 1) };
const SPRITES = { 1: HERO, 2: HERO2 };
// the character's own colors, row by row (0 where empty), for effects that recolor it: frozen, poisoned, stone
function pixelsOf(rows, pal) {
  const w = rows[0].length, data = new Uint32Array(w * rows.length);
  rows.forEach((r, y) => [...r].forEach((ch, x) => (data[y * w + x] = ch === "." ? 0 : hex(pal[ch]))));
  return data;
}
const PIXELS = { 1: pixelsOf(HERO, HERO_PAL), 2: pixelsOf(HERO2, DUMMY_PAL) };

/**
 * The stock actor at scale k (1: 12 x 19 px, 2: 24 x 38 px), in local space with its feet at (0, 0):
 * { mask, x, y (top-left of the mask), w, h, k, head: [x, y] (top of the head), chest: [x, y] }.
 */
export function stockActor(k = 1) {
  k = k === 2 ? 2 : 1;
  const m = MASKS[k], x = -Math.floor(m.w / 2), y = -m.h;
  return { mask: m, pixels: PIXELS[k], x, y, w: m.w, h: m.h, k, head: [0, y], chest: [0, k === 2 ? -26 : y + 11], ...(k === 2 ? { eyes: [[13, 3], [15, 3]] } : {}) };
}

/** Draw the stock actor with its feet at the painter's origin, at alpha a (dithered). */
export function drawActor(p, actor = stockActor(), a = 1) {
  if (a > 0) p.sprite(SPRITES[actor.k === 2 ? 2 : 1], actor.k === 2 ? DUMMY_PAL : HERO_PAL, actor.x, actor.y, { a });
}
/** How visible an effect wants the stand-in character at time t (effects may export actorAlpha). */
export const actorAlphaOf = (mod, t, o) => (typeof mod.actorAlpha === "function" ? mod.actorAlpha(t, o) : 1);

const SILHOUETTE_PAL = {
  k: "#090b12",
  a: "#1e2436",
  b: "#3b4661",
  c: "#64748b",
  d: "#94a3b8",
  s: "#94a3b8",
};

// 24x34 chibi hero silhouette (zero #f53cd1)
const CHIBI_HERO_SILHOUETTE = [
  "........kkkkkkkk........",
  "......kkddddddddkk......",
  ".....kddddcccccccck.....",
  "....kdddccccccccccck....",
  "...kddccccccccbbbbcck...",
  "...kdccccccbbbbbbbbck...",
  "...kccsssssssssssscck...",
  "...kcssssssssssssssck...",
  "...kcssssssssssssssck...",
  "...kcssssssssssssssck...",
  "...kccssssccccsssscck...",
  "....kccsssssssssscck....",
  ".....kkccccccccbbkk.....",
  ".......kkbbbbbbkk.......",
  ".....kkbbbccccbbbkk.....",
  "....kbbbccccccccbbbk....",
  "...kbbccddddddddccbbk...",
  "...kbcddddddddddddcbk...",
  "...kbcddccccccccddcbk...",
  "...kbcddccccccccddcbk...",
  "...kbbccbbbbbbbbccbbk...",
  "....kkbbbbbbbbbbbbkk....",
  ".....kbbbccccccbbbk.....",
  ".....kbbbaaaaaabbbk.....",
  ".....kbbbk....kbbbk.....",
  ".....kbbbk....kbbbk.....",
  ".....kccck....kccck.....",
  ".....kccck....kccck.....",
  ".....kbbbk....kbbbk.....",
  ".....kbbbk....kbbbk.....",
  ".....kaaak....kaaak.....",
  "....kaaaak....kaaaak....",
  "....kbbbbk....kbbbbk....",
  "....kkkkkk....kkkkkk....",
];

// 40x40 horned boss silhouette (zero #f53cd1)
const BOSS_SILHOUETTE = [
  "......kkk......................kkk......",
  ".....kdddk....................kdddk.....",
  ".....kdccdk..................kdccdk.....",
  "......kcccdk................kdccck......",
  ".......kcccbk...kkkkkkkk...kbccck.......",
  "........kccbbkkkddddddddkkkbbcck........",
  ".........kcbddddccccccccddddbck.........",
  "........kkddccccccccccccccccddkk........",
  ".......kddccccccccbbbbccccccccddk.......",
  "......kdcscsssssssssssssssssscscdk......",
  "......kccsssssssssssssssssssssscck......",
  "......kccsssssssssssssssssssssscck......",
  "......kccssssssssssccsssssssssscck......",
  ".......kccsssssssssssssssssssscck.......",
  "........kkcccccbbbbbbbbbbccccckk........",
  "......kkkkbbbbccccccccccccbbbbkkkk......",
  "....kkddddbbbccccccccccccccbbbddddkk....",
  "...kddddccbbccccccccccccccccbbccddddk...",
  "..kdddccccbddddddddddddddddddbccccdddk..",
  "..kdccccccbddddcccccccccccdddbccccccdk..",
  "..kdccccccbdddccccccccccccdddbccccccdk..",
  "..kbbcccccbddccccccccccccccddbcccccbbk..",
  "..kbbbccccbbbbbbbbbbbbbbbbbbbbccccbbbk..",
  "...kbbbbccbbbbccccccccccccbbbbccbbbbk...",
  "...kkaaabbbbbccccccccccccccbbbbbaaakk...",
  ".....kkkabbbccccccccccccccccbbbakkk.....",
  ".......kabbbbbbccccccccbbbbbbaak........",
  ".......kbbbbbbbbbbbbbbbbbbbbbbbk........",
  ".......kbbbbbbaaaak..kaaaabbbbbk........",
  ".......kbbbbbk....k..k....kbbbbk........",
  ".......kccccck............kccccck.......",
  ".......kccccck............kccccck.......",
  ".......kbbbbbk............kbbbbbk.......",
  ".......kbbbbbk............kbbbbbk.......",
  ".......kbbbbbk............kbbbbbk.......",
  ".......kaaaaak............kaaaaak.......",
  "......kaaaaaak............kaaaaaak......",
  "......kbbbbbbk............kbbbbbbk......",
  "......kcccccck............kcccccck......",
  "......kkkkkkkk............kkkkkkkk......",
];

const CHIBI_PROXIES = {};
function buildSilhouetteProxy(role, rows, eyes) {
  const m = maskOf(rows, 1);
  const pixels = pixelsOf(rows, SILHOUETTE_PAL);
  return {
    role,
    mask: m,
    pixels,
    x: -Math.floor(m.w / 2),
    y: -m.h,
    w: m.w,
    h: m.h,
    k: 2,
    head: [0, -m.h],
    chest: [0, -Math.round(m.h * 0.56)],
    eyes,
    silhouetteMode: true,
  };
}

/**
 * Chibi silhouette proxy for meta.actor effects (hero ~24x34, boss ~40x40), never using stock dummy #f53cd1.
 */
export function chibiSilhouetteProxy(role = "hero") {
  const key = role === "boss" ? "boss" : "hero";
  if (!CHIBI_PROXIES[key]) {
    CHIBI_PROXIES[key] =
      key === "boss"
        ? buildSilhouetteProxy("boss", BOSS_SILHOUETTE, [[15, 10], [24, 10]])
        : buildSilhouetteProxy("hero", CHIBI_HERO_SILHOUETTE, [[9, 7], [14, 7]]);
  }
  return CHIBI_PROXIES[key];
}

/**
 * A character already on stage, as an actor for effects that dress a body (burning, frozen, turned to stone...):
 * its RGBA pixels, cropped to what is solid, with its feet at the bottom. A caller that adds `bare: true` says the body
 * is moving about underneath: effects then leave out whatever they paint in its shape (flashes, films, outlines).
 */
export function actorFromPixels(rgba, w, h) {
  const data = new Uint8Array(w * h), pixels = new Uint32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (rgba[i * 4 + 3] < 128) continue;
    data[i] = 1;
    pixels[i] = rgb(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]);
  }
  const eyeY = Math.round(h * 0.3);
  return {
    role: "boss", mask: { w, h, data }, pixels, x: -Math.floor(w / 2), y: -h, w, h, k: 2, head: [0, -h], chest: [0, -Math.round(h * 0.5)],
    eyes: [[Math.round(w * 0.42), eyeY], [Math.round(w * 0.58), eyeY]], silhouetteMode: true,
  };
}

export { HERO, HERO2, HERO_PAL, DUMMY_PAL, CHIBI_HERO_SILHOUETTE, BOSS_SILHOUETTE };
