// Sukuna, chibi: pink spikes, four eyes, black cursed marks, four arms and a shrine of blades rising behind him.
import type { Ramp } from '../painter';
import type { BossPainter } from '../parts';
import { ctxOf, fist, head, legs, slits, torso, type Chibi } from './kit';

const SKIN: Ramp = ['#7d4a38', '#d89a78', '#f2c0a0', '#ffe4d0'];
const KIMONO: Ramp = ['#7a0f1c', '#c2223a', '#ee5a6a', '#ffb0b8'];
const BLACK: Ramp = ['#050407', '#14101c', '#2a2236', '#4a3e62'];
const HAIR: Ramp = ['#9a2a5a', '#f06a9a', '#ff9aba', '#ffd0e0'];
const BONE: Ramp = ['#7f7766', '#c2b9a0', '#e9e2cc', '#ffffff'];
const C: Chibi = { skin: SKIN, cloth: KIMONO, trim: BLACK, boots: BLACK, eye: '#ff2a3a' };

export const sukuna: BossPainter = (p, r, { phase, damage }) => {
  const { U, H } = ctxOf(r);
  const t2 = phase === 2;
  // The shrine: blades and spikes fanned out behind the head.
  p.layer(BONE, (m) => { for (const [x, h, w] of [[14, 30, 4], [24, 40, 4], [36, 46, 5], [60, 46, 5], [72, 40, 4], [82, 30, 4]] as const) m.poly([[x - w, 46], [x, 46 - h - (t2 ? 8 : 0)], [x + w, 46]]); });
  p.layer(BLACK, (m) => m.ellipse(...H(48, 18), 22, 20), { bare: true, flat: true });
  p.layer(BONE, (m) => { for (const k of [-1, 1]) m.poly([H(48 + k * 12, 14), H(48 + k * 24, 2 - (t2 ? 4 : 0)), H(48 + k * 18, 20)]); });
  legs(p, r, C, 2);
  // Kimono: red robe with black sash and a wide hem.
  p.layer(KIMONO, (m) => m.poly([U(32, 38), U(64, 38), U(72, 56), [76 + r.sway, 69], [20 + r.sway, 69], U(24, 56)]));
  p.layer(BLACK, (m) => m.poly([U(30, 52), U(66, 52), U(66, 58), U(30, 58)]), { bare: true });
  torso(p, r, C, 13, 36);
  p.layer(SKIN, (m) => m.poly([U(40, 36), U(56, 36), U(52, 52), U(44, 52)]), { bare: true });
  // Black cursed marks across the chest, and the second mouth on the belly in phase 2.
  p.line('#14101c', U(42, 40), U(54, 40)); p.line('#14101c', U(43, 44), U(53, 44));
  if (t2) { p.dot('#14101c', ...U(42, 47), 12, 4); for (let i = 0; i < 5; i++) p.dot('#f4f0e8', ...U(43 + i * 2.3, 47), 1, 1); p.dot('#ff2a3a', ...U(46, 49), 4, 1); }
  // Charging: red cursed energy rings the raised fists.
  if (r.pose === 'windup' || r.pose === 'attack' || r.pose === 'flex') for (const [fx, fy] of [r.near, r.far]) p.layer(['#4a0a14', '#ff2a3a', '#ff8a9a', '#ffffff'], (m) => { m.ellipse(fx, fy, 15, 15); m.cut(() => m.ellipse(fx, fy, 11, 11)); }, { bare: true });
  // Four arms: the upper pair ends in fists, the lower pair rests ready (a hand is lost to damage).
  const far: [number, number] = [r.far[0] + 3, r.far[1] - 1];
  fist(p, SKIN, SKIN, U(66, 40), far, 5, 4, 4.6);
  if (damage < 2) fist(p, SKIN, SKIN, U(64, 46), [far[0] - 8, far[1] + 10], 4.6, 5, 4);
  const hand = r.near;
  fist(p, SKIN, SKIN, U(32, 40), hand, 5, -4, 4.6);
  if (damage < 1) fist(p, SKIN, SKIN, U(34, 46), [hand[0] + 10, hand[1] + 10], 4.6, -5, 4);
  // Head: spiked pink hair swept back from a clear brow, narrow red eyes with a second pair below, cheek bars, a wide grin.
  const [hx, hy] = head(p, r, C, 13, 11.5);
  p.layer(HAIR, (m) => { m.ellipse(hx, hy - 8, 13.5, 4.5); for (const [k, h] of [[-13, 9], [-9, 13], [-4, 15], [1, 17], [6, 15], [10, 13], [14, 9]] as const) m.poly([[hx + k - 3, hy - 8], [hx + k + (k < 0 ? -1 : 1), hy - 8 - h], [hx + k + 3, hy - 8]]); m.poly([[hx - 14, hy - 6], [hx - 17, hy + 4], [hx - 11, hy - 2]]); m.poly([[hx + 14, hy - 6], [hx + 17, hy + 4], [hx + 11, hy - 2]]); });
  const angry = r.face === 'roar' || r.face === 'calm' || r.face === 'blink';
  if (angry) { p.line('#06070d', [hx - 11, hy - 4], [hx - 3, hy - 1]); p.line('#06070d', [hx + 11, hy - 4], [hx + 3, hy - 1]); }
  slits(p, r, '#ff2a3a', [[hx - 10, hy], [hx + 4, hy]], 6);
  if (r.face !== 'blink' && r.face !== 'laugh' && r.face !== 'dazed') slits(p, r, '#ff5a6a', [[hx - 9, hy + 5], [hx + 5, hy + 5]], 4);
  for (const k of [-1, 1]) { p.dot('#14101c', hx + k * 10.5 - 1, hy + 3, 2, 2); p.dot('#14101c', hx + k * 10.5 - 1, hy + 7, 2, 2); }
  p.dot('#a8603e', hx - 1, hy + 4, 2, 2);                               // nose
  const open = r.face === 'roar' || r.face === 'laugh' ? 3 : r.face === 'hurt' || r.face === 'dazed' ? 1 : 0;
  p.dot('#14101c', hx - 7, hy + 9, 14, 2 + open);
  for (let i = 0; i < 6; i++) p.dot('#f4f0e8', hx - 7 + i * 2.4, hy + 9, 1, 1 + (open > 1 ? 1 : 0));
  p.line('#14101c', [hx - 9, hy + 12], [hx - 4, hy + 13]);
};
