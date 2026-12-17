// Shared pieces of the chibi bosses: the same big-head, short-body build as the new heroes, drawn bigger and fiercer.
import { HD_W, type Painter, type Pt, type Ramp } from '../painter';
import { headAt, upper, type Rig } from '../rig';

export interface Chibi {
  skin: Ramp;
  cloth: Ramp;
  trim: Ramp;
  boots: Ramp;
  /** Colour of the eyes; brow and mouth use dark outline tones. */
  eye: string;
}
export type P2 = (x: number, y: number) => Pt;
export interface Ctx { U: P2; H: P2 }
export const ctxOf = (r: Rig): Ctx => ({ U: (x, y) => upper(r, x, y), H: (x, y) => headAt(r, x, y) });

/** Two short, heavy legs and big boots, planted wide. */
export function legs(p: Painter, r: Rig, c: Chibi, spread = 0) {
  const stride = r.pose === 'dash' ? 5 : r.pose === 'attack' ? 3 : 0;
  for (const [x0, k] of [[38 - spread, -1], [60 + spread, 1]] as const) {
    p.layer(c.cloth, (m) => m.limb(x0 + (k > 0 ? 0 : 0), 54 + r.crouch, x0 + k * stride, 64, 6.5, 6));
    p.layer(c.boots, (m) => m.poly([[x0 - 8 + k * stride, 69], [x0 - 7 + k * stride, 62], [x0 + 6 + k * stride, 62], [x0 + 9 + k * stride, 69]]));
  }
}

/** The short barrel of a body; `w` is the half width at the shoulders. */
export function torso(p: Painter, r: Rig, c: Chibi, w = 14, top = 34) {
  const { U } = ctxOf(r);
  p.layer(c.cloth, (m) => m.poly([U(48 - w, top + 4), U(48 - w + 4, top), U(48 + w - 4, top), U(48 + w, top + 4), U(48 + w - 2, 58), U(48 - w + 2, 58)]));
  p.layer(c.trim, (m) => m.rect(U(48 - w + 2, 55)[0], U(48 - w + 2, 55)[1], (w - 2) * 2, 3), { bare: true });
}

/** The head: a wide, tall dome with a chin, so the face reads at 96x72. */
export function head(p: Painter, r: Rig, c: Chibi, rx = 13, ry = 11.5, skin: Ramp = c.skin) {
  const { H } = ctxOf(r);
  const [cx, cy] = H(48, 23);
  p.layer(skin, (m) => { m.ellipse(cx, cy, rx, ry); m.rect(cx - rx + 3, cy + 3, (rx - 3) * 2, ry - 2); });
  return [cx, cy] as const;
}

/** Eyes and mouth: angry by default, so every boss looks like it means it. */
export function face(p: Painter, r: Rig, c: Chibi, cx: number, cy: number, opts: { eyeW?: number; brow?: boolean; fang?: boolean } = {}) {
  const w = opts.eyeW ?? 4;
  const ex: Pt[] = [[cx - 8, cy + 1], [cx + 3, cy + 1]];
  const f = r.face;
  for (const [x, y] of ex) {
    if (f === 'blink') p.dot('#06070d', x, y + 2, w + 1, 1);
    else if (f === 'dazed') { p.line('#06070d', [x, y], [x + w, y + 3]); p.line('#06070d', [x + w, y], [x, y + 3]); }
    else if (f === 'laugh') { p.line('#06070d', [x, y + 3], [x + w / 2, y], [x + w, y + 3]); }
    else p.eye(c.eye, x, y, w, f === 'hurt' ? 2 : 3);
  }
  if (opts.brow !== false && f !== 'laugh' && f !== 'hurt' && f !== 'dazed') {
    p.line('#06070d', [cx - 9, cy - 3], [cx - 3, cy], [cx - 3, cy - 1]);
    p.line('#06070d', [cx + 8, cy - 3], [cx + 2, cy]);
  }
  const open = f === 'roar' || f === 'laugh' ? 3 : f === 'hurt' || f === 'dazed' ? 1 : 0;
  p.dot('#06070d', cx - 5, cy + 7, 10, 1 + open);
  if (open > 1 || opts.fang) { p.dot('#f4f0e8', cx - 5, cy + 7, 2, 2); p.dot('#f4f0e8', cx + 3, cy + 7, 2, 2); }
}

/** A thick arm from the shoulder to a fist, with the elbow bent out. */
export function fist(p: Painter, ramp: Ramp, glove: Ramp, shoulder: Pt, hand: Pt, thick = 5, bend = 5, fistR = 5): Pt {
  const jx = (shoulder[0] + hand[0]) / 2, jy = (shoulder[1] + hand[1]) / 2 + bend;
  p.layer(ramp, (m) => { m.limb(shoulder[0], shoulder[1], jx, jy, thick, thick * .9); m.limb(jx, jy, hand[0], hand[1], thick * .9, thick * .8); });
  p.layer(glove, (m) => m.ellipse(hand[0], hand[1], fistR, fistR * .9));
  return [jx, jy];
}

/** Narrow, slanted eyes (one slit each) that follow the face state; a brow slants over the first of every pair. */
export function slits(p: Painter, r: Rig, color: string, at: readonly Pt[], w = 5) {
  for (const [x, y] of at) {
    const left = x < 48;
    if (r.face === 'blink') p.dot('#06070d', x, y, w, 1);
    else if (r.face === 'dazed') { p.line('#06070d', [x, y - 1], [x + w - 1, y + 1]); p.line('#06070d', [x + w - 1, y - 1], [x, y + 1]); }
    else if (r.face === 'laugh') { p.line('#06070d', [x, y + 1], [x + 1, y], [x + w - 2, y], [x + w - 1, y + 1]); }
    else {
      p.dot('#06070d', x - 1, y - 1, w + 2, 1);                       // heavy upper lid
      p.dot(color, x, y, w, 1);
      p.dot('#ffffff', left ? x + w - 1 : x, y, 1, 1);
      for (let i = 0; i < w; i++) p.eyes.add(Math.round(y) * HD_W + Math.round(x) + i);   // stays lit on the shadow form
    }
  }
}
