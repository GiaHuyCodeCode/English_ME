// The things frost_spirit makes out of ice.
import { C, X, at, L, B, S as P, W, cos, sin, PI, WHITE } from "../heroes/_kit.js";

/** One lump of cut ice: rim, shaded face, lit face, ridge. pts runs round the outline from the top; ridge is the inner line. */
export const block = (pts, ridge) => { const m = pts.length; P(pts, C[1]); const c = pts.reduce(([X0, Y], [x, y]) => [X0 + x / m, Y + y / m], [0, 0]), v = pts.map(([x, y]) => [x + (c[0] - x) * 0.1, y + (c[1] - y) * 0.06]); P(v, X.ice); P([...v.slice(0, (m >> 1) + 1), ...ridge.slice().reverse()], C[2]); for (let i = 1; i < ridge.length; i++) L(...ridge[i - 1], ...ridge[i], C[4]); };
/** Weapons of ice, all pointing down, tip at the origin. */
export const ICE = {
  sword: () => { block([[0, 0], [11, -16], [9, -74], [-9, -74], [-11, -16]], [[0, -2], [0, -74]]); P([[-30, -80], [0, -73], [30, -80], [22, -68], [0, -64], [-22, -68]], C[1]); P([[-25, -77], [0, -71], [25, -77], [20, -70], [0, -67], [-20, -70]], X.ice); B(0, -78, 0, -98, 7, C[1]); B(0, -79, 0, -97, 3.4, X.ice); P([[0, -112], [8, -103], [0, -94], [-8, -103]], C[2]); },
  spear: () => { B(0, -26, 0, -100, 5, C[1]); B(0, -26, 0, -100, 2.4, X.ice); block([[0, 0], [10, -20], [4, -36], [-4, -36], [-10, -20]], [[0, -2], [0, -36]]); },
  axe: () => { B(0, -8, 0, -86, 6, C[1]); B(0, -8, 0, -86, 3, X.ice); block([[4, -12], [28, -2], [33, -20], [28, -40], [4, -32]], [[4, -22], [31, -20]]); P([[-3, -14], [-14, -22], [-3, -30]], C[2]); },
  hammer: () => { B(0, -18, 0, -88, 7, C[1]); B(0, -18, 0, -88, 3, X.ice); block([[-24, 0], [24, 0], [27, -12], [24, -26], [-24, -26], [-27, -12]], [[-26, -13], [26, -13]]); },
};
export const flake = (x, y, r, rot) => { for (let i = 0; i < 3; i++) { const an = rot + i * PI / 3; L(...at(x, y, an, r), ...at(x, y, an, -r), i ? X.ice : WHITE); } };
/** Ice that has climbed the target: a jagged coffin around it, its lower edge on the floor. */
export const coffin = (g, split, side) => W(side * 10 * split, 0, 1, side * 0.34 * split, () => { const V = side < 0 ? [[0, -58], [-12, -50], [-18, -34], [-30, -26], [-26, -4], [-36, 26], [2, 26], [-4, 6], [5, -12], [-3, -34]] : [[0, -58], [10, -44], [22, -40], [24, -18], [33, -8], [35, 26], [2, 26], [-4, 6], [5, -12], [-3, -34]]; const q = V.map(([x, y]) => [x * (0.6 + 0.4 * g), 26 + (y - 26) * 0.8 * g]); P(q, C[1]); P(q.map(([x, y]) => [x * 0.88 + side * 1.4, 26 + (y - 26) * 0.94 - 1]), side < 0 ? X.ice : C[2]); P([q[1], q[2], q[4], [q[4][0] * 0.4, q[4][1]]], side < 0 ? C[4] : X.ice, 0.9); L(...q[9], ...q[7], C[4]); });
