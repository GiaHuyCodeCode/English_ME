// Akainu, chibi: the admiral's white coat flaring off obsidian pauldrons, a scowl under black hair, and a fist that is a sun of magma.
import type { Ramp } from '../painter';
import type { BossPainter } from '../parts';
import { ctxOf, face, fist, head, legs, torso, type Chibi } from './kit';

const SKIN: Ramp = ['#7d4a38', '#c68a64', '#e8b08a', '#ffdcc0'];
const SUIT: Ramp = ['#3a0a0a', '#7a1414', '#b32626', '#e45a4a'];
const COAT: Ramp = ['#8a8aa0', '#d8dae6', '#f2f3fa', '#ffffff'];
const ROCK: Ramp = ['#0a0608', '#2a1a1a', '#4a3030', '#7a5040'];
const LAVA: Ramp = ['#7a1a06', '#e8480a', '#ff9a1a', '#fff2a0'];
const HAIR: Ramp = ['#050407', '#16121c', '#2e2638', '#54486a'];
const C: Chibi = { skin: SKIN, cloth: SUIT, trim: LAVA, boots: ROCK, eye: '#ff8a1a' };

export const akainu: BossPainter = (p, r, { phase, damage }) => {
  const { U, H } = ctxOf(r);
  const fl = r.flare * 3 + (phase === 2 ? 4 : 0);
  // Phase 2: a ring of rising lava rocks over the shoulders.
  if (phase === 2) for (let i = 0; i < 7; i++) { const x = 18 + i * 10, y = 10 + (i % 2) * 5 - (r.frame % 4); p.layer(LAVA, (m) => m.ellipse(x, y, 3.5, 3.5)); }
  // The white coat, hanging off the shoulders and flaring behind.
  p.layer(COAT, (m) => m.poly([U(30, 38), U(66, 38), [88 + fl + r.sway, 56], [90 + fl, 69], [72, 66], [60, 69], U(66, 56), U(30, 56), [24 - fl, 66], [10 - fl + r.sway, 58]]));
  p.line('#8a8aa0', U(34, 44), [26 - fl, 64]); p.line('#8a8aa0', U(62, 44), [80 + fl, 62]);
  p.dot('#d03030', ...U(63, 44), 6, 3); p.dot('#ffffff', ...U(64, 45), 4, 1);   // the "Justice" band
  legs(p, r, C, 3);
  torso(p, r, C, 13, 36);
  p.layer(LAVA, (m) => m.rect(U(40, 44)[0], U(40, 44)[1], 16, 2), { bare: true });
  // Obsidian pauldrons veined with lava.
  p.layer(ROCK, (m) => m.poly([U(18, 46), U(20, 34), U(30, 30), U(40, 38), U(36, 46)]));
  p.layer(ROCK, (m) => m.poly([U(56, 38), U(66, 30), U(76, 34), U(78, 46), U(60, 46)]));
  p.line('#ff6a1a', U(22, 38), U(30, 36), U(34, 42)); p.line('#ff6a1a', U(62, 36), U(70, 36), U(74, 42));
  if (damage < 2) p.layer(ROCK, (m) => { m.poly([U(22, 36), U(18, 24), U(28, 32)]); m.poly([U(70, 34), U(80, 22), U(74, 36)]); });
  // Head: black hair, a scar, a scowl and the white cap.
  const [hx, hy] = head(p, r, C, 13, 11.5);
  p.layer(HAIR, (m) => { m.ellipse(hx, hy - 4, 14, 9); m.poly([[hx - 14, hy - 2], [hx - 15, hy + 6], [hx - 11, hy + 2]]); m.poly([[hx + 14, hy - 2], [hx + 15, hy + 6], [hx + 11, hy + 2]]); });
  p.layer(COAT, (m) => m.poly([[hx - 14, hy - 7], [hx - 6, hy - 15], [hx + 6, hy - 15], [hx + 14, hy - 7], [hx + 12, hy - 5], [hx - 12, hy - 5]]));
  p.dot('#d03030', hx - 3, hy - 12, 6, 3);
  face(p, r, C, hx, hy + 1, { eyeW: 4 });
  p.line('#9a3a2a', [hx + 5, hy - 2], [hx + 9, hy + 6]);
  // Far fist, and the near fist: a ball of magma that swells on the strike.
  const far: [number, number] = [r.far[0] + 3, r.far[1] - 1];
  fist(p, SUIT, ROCK, U(66, 42), far, 5.5, 4, 5.5);
  const hand = r.near;
  const big = r.pose === 'attack' ? 12 : r.pose === 'windup' ? 11 : 9;
  fist(p, SUIT, SKIN, U(32, 42), hand, 5.5, -4, 5);
  p.layer(LAVA, (m) => { m.ellipse(hand[0] - 2, hand[1], big, big); });
  p.layer(['#c2300a', '#ff7a1a', '#ffc040', '#fff8c0'], (m) => m.ellipse(hand[0] - 2, hand[1], big * .55, big * .55), { bare: true });
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + r.frame * .4; p.dot('#ff9a1a', hand[0] - 2 + Math.cos(a) * (big + 2), hand[1] + Math.sin(a) * (big + 2) - 1, 2, 3); }
  // Phase 2: lava running down the coat.
  if (phase === 2) for (const x of [34, 48, 62]) p.line('#ff6a1a', U(x, 46), [x, 56 + (r.frame % 3)]);
};
