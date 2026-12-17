// Kokushibo, chibi: six red eyes, a long dark ponytail, a purple haori of crescents and a moon-blade as tall as he is.
import type { Ramp } from '../painter';
import type { BossPainter } from '../parts';
import { ctxOf, fist, head, legs, slits, torso, type Chibi } from './kit';

const SKIN: Ramp = ['#6a5a78', '#b8a8c8', '#e0d4ee', '#ffffff'];
const HAORI: Ramp = ['#2a0f4a', '#5a2a96', '#8a52d8', '#c8a0ff'];
const BLACK: Ramp = ['#06050c', '#14111e', '#2a2438', '#4a4268'];
const HAIR: Ramp = ['#06050c', '#1a1428', '#30264a', '#5a4a88'];
const BLADE: Ramp = ['#3a1a5a', '#9a5ae0', '#e0b8ff', '#ffffff'];
const C: Chibi = { skin: SKIN, cloth: HAORI, trim: BLACK, boots: BLACK, eye: '#ff3a4a' };

export const kokushibo: BossPainter = (p, r, { phase, damage }) => {
  const { U, H } = ctxOf(r);
  const fl = r.flare * 2 + (phase === 2 ? 4 : 0);
  // Phase 2: crescent slashes orbit him.
  if (phase === 2) for (let i = 0; i < 4; i++) { const a = i * 1.57 + r.frame * .25; const x = 48 + Math.cos(a) * 36, y = 34 + Math.sin(a) * 18; p.layer(BLADE, (m) => { m.ellipse(x, y, 4.5, 4.5); m.cut(() => m.ellipse(x + 2, y - 1, 4, 4)); }); }
  // The long ponytail streaming behind.
  p.layer(HAIR, (m) => m.poly([H(52, 10), H(62, 14), [82 + fl + r.sway, 40], [88 + fl + r.sway, 62], [74 + r.sway, 52], [66, 36], H(56, 26)]));
  legs(p, r, C, 3);
  p.layer(HAORI, (m) => m.poly([U(30, 38), U(66, 38), U(76, 58), [82 + r.sway, 69], [14 + r.sway, 69], U(20, 58)]));
  for (const [x, y] of [[26, 60], [40, 64], [58, 64], [72, 60]] as const) { p.layer(BLADE, (m) => { m.ellipse(x, y, 3.2, 3.2); m.cut(() => m.ellipse(x + 1.6, y - .6, 2.8, 2.8)); }, { bare: true }); }
  torso(p, r, C, 13, 36);
  p.layer(BLACK, (m) => m.poly([U(41, 38), U(55, 38), U(53, 58), U(43, 58)]), { bare: true });
  // Shoulder guards of curved steel.
  p.layer(BLACK, (m) => { if (damage < 1) m.poly([U(18, 46), U(22, 34), U(32, 32), U(40, 38), U(36, 46)]); if (damage < 2) m.poly([U(56, 38), U(64, 32), U(74, 34), U(78, 46), U(60, 46)]); });
  // Head: a pale face under a centre parting, six narrow red eyes in two stacked columns of three, a thin cold mouth.
  const [hx, hy] = head(p, r, C, 13, 11.5);
  p.layer(HAIR, (m) => { m.ellipse(hx, hy - 8, 14, 5.5); m.poly([[hx - 14, hy - 6], [hx - 17, hy + 9], [hx - 11, hy + 4], [hx - 9, hy - 4]]); m.poly([[hx + 14, hy - 6], [hx + 17, hy + 9], [hx + 11, hy + 4], [hx + 9, hy - 4]]); m.poly([[hx, hy - 9], [hx - 3, hy - 1], [hx + 3, hy - 1]]); });
  const cold = r.face === 'roar' || r.face === 'calm' || r.face === 'blink';
  if (cold) { p.line('#2a2438', [hx - 11, hy - 3], [hx - 4, hy - 1]); p.line('#2a2438', [hx + 11, hy - 3], [hx + 4, hy - 1]); }
  slits(p, r, r.face === 'hurt' ? '#ff8a8a' : '#ff3a4a', [[hx - 9, hy], [hx + 4, hy], [hx - 9, hy + 4], [hx + 4, hy + 4], [hx - 9, hy + 8], [hx + 4, hy + 8]], 5);
  p.line('#7a5ab0', [hx - 12, hy - 1], [hx - 12, hy + 10]); p.line('#7a5ab0', [hx + 12, hy - 1], [hx + 12, hy + 10]);
  p.dot('#6a5a78', hx - 1, hy + 5, 2, 2);
  p.dot('#06050c', hx - 3, hy + 12, 6, r.face === 'roar' || r.face === 'laugh' ? 2 : 1);
  // The moon-blade: a long, curved katana with a crescent edge and little eyes along the spine.
  const far: [number, number] = [r.far[0] + 3, r.far[1] - 1];
  fist(p, HAORI, SKIN, U(66, 42), far, 5, 4, 4.4);
  const hand = r.near;
  if (r.pose === 'windup' || r.pose === 'attack' || r.pose === 'flex') p.layer(BLADE, (m) => { m.ellipse(r.near[0], r.near[1], 17, 17); m.cut(() => m.ellipse(r.near[0], r.near[1], 12, 12)); }, { bare: true });
  const ang = ({ attack: [-.35, .9], windup: [.25, -1], flex: [0, -1] } as Record<string, [number, number]>)[r.pose] ?? [-.15, -1];
  const L = r.pose === 'attack' ? 40 : 36;
  const tx = hand[0] + ang[0] * L, ty = hand[1] + ang[1] * L;
  p.layer(BLADE, (m) => { m.limb(hand[0], hand[1], tx, ty, 2.8, 1.2); m.limb(hand[0] + ang[0] * 6, hand[1] + ang[1] * 6, tx - ang[1] * 5 * 0, ty, 3.4, 0.6); });
  for (let i = 1; i < 5; i++) p.dot('#ff3a4a', hand[0] + ang[0] * L * i / 5, hand[1] + ang[1] * L * i / 5, 2, 2);
  p.layer(BLACK, (m) => m.rect(hand[0] - 5, hand[1] - 2, 10, 3));
  fist(p, HAORI, SKIN, U(32, 42), hand, 5, -4, 4.4);
  if (damage >= 2) p.line('#06050c', U(40, 40), U(46, 50));
};
