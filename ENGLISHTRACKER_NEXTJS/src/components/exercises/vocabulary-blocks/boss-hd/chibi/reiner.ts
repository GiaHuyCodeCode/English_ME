// Reiner, chibi: a wall of red-trimmed plate, a blond head set in a scowl, and fists like wrecking balls.
import type { Ramp } from '../painter';
import type { BossPainter } from '../parts';
import { ctxOf, face, fist, head, legs, torso, type Chibi } from './kit';

const SKIN: Ramp = ['#7d4a38', '#c68a64', '#e8b08a', '#ffdcc0'];
const PLATE: Ramp = ['#14161e', '#3a4150', '#6a7488', '#c4ccdc'];
const RED: Ramp = ['#4a0a0e', '#a31822', '#e04a52', '#ffb0b4'];
const HAIR: Ramp = ['#6a4a14', '#c8962a', '#f0c850', '#fff0a0'];
const HIDE: Ramp = ['#3a0a0a', '#7a1a14', '#b8442a', '#f08a5a'];
const C: Chibi = { skin: SKIN, cloth: PLATE, trim: RED, boots: PLATE, eye: '#ffe27a' };

export const reiner: BossPainter = (p, r, { phase, damage }) => {
  const { U, H } = ctxOf(r);
  const t2 = phase === 2;
  const body = t2 ? HIDE : PLATE;
  // Phase 2 steam rising off the armour.
  if (t2) for (let i = 0; i < 6; i++) p.dot('#fecaca', 16 + i * 13 + (r.frame % 3), 6 + ((i * 7 + r.frame) % 9), 3, 2);
  legs(p, r, { ...C, cloth: body }, 4);
  // A back plate and red tabard.
  p.layer(RED, (m) => m.poly([U(30, 40), U(66, 40), U(74, 58), [78 + r.sway, 69], [18 + r.sway, 69], U(22, 58)]));
  torso(p, r, { ...C, cloth: body }, 15, 36);
  p.layer(RED, (m) => m.poly([U(42, 38), U(54, 38), U(52, 60), U(44, 60)]), { bare: true });
  p.line('#ffb0b4', U(48, 38), U(48, 58));
  // Enormous pauldrons with spikes (the second pair is stripped by damage).
  p.layer(body, (m) => m.poly([U(14, 46), U(16, 32), U(28, 28), U(38, 36), U(34, 46)]));
  p.layer(body, (m) => m.poly([U(58, 36), U(68, 28), U(80, 32), U(82, 46), U(62, 46)]));
  p.layer(RED, (m) => { m.poly([U(18, 32), U(14, 18), U(24, 28)]); m.poly([U(76, 30), U(84, 16), U(80, 32)]); });
  if (damage < 1) p.layer(RED, (m) => { m.poly([U(26, 30), U(26, 16), U(32, 28)]); m.poly([U(66, 28), U(70, 14), U(72, 28)]); });
  // Head: swept blond hair, a hard jaw, an iron brow.
  const [hx, hy] = head(p, r, C, 13, 11.5);
  p.layer(HAIR, (m) => { m.ellipse(hx - 1, hy - 5, 14, 8); m.poly([[hx + 13, hy - 6], [hx + 18, hy + 3], [hx + 12, hy + 2]]); m.poly([[hx - 13, hy - 5], [hx - 16, hy + 5], [hx - 11, hy + 1]]); });
  p.layer(PLATE, (m) => m.poly([[hx - 12, hy - 2], [hx + 12, hy - 2], [hx + 12, hy], [hx - 12, hy]]), { bare: true });
  face(p, r, C, hx, hy + 2, { eyeW: 4 });
  // Charging: red force rings around both fists.
  if (r.pose === 'windup' || r.pose === 'attack' || r.pose === 'flex') for (const [fx, fy] of [r.near, r.far]) p.layer(RED, (m) => { m.ellipse(fx, fy, 13, 13); m.cut(() => m.ellipse(fx, fy, 10, 10)); }, { bare: true });
  // The great fists.
  const far: [number, number] = [r.far[0] + 3, r.far[1] - 1];
  fist(p, body, t2 ? HIDE : PLATE, U(70, 42), far, 6.5, 3, 7.5);
  p.layer(RED, (m) => m.rect(far[0] - 6, far[1] - 2, 12, 2), { bare: true });
  const hand = r.near;
  fist(p, body, t2 ? HIDE : PLATE, U(26, 42), hand, 6.5, -4, r.pose === 'attack' ? 9.5 : 8);
  for (const dx of [-3, 0, 3]) p.dot('#ffb0b4', hand[0] + dx - 6, hand[1] - 2, 2, 2);
};
