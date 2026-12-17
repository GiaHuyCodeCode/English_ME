// Kaido, chibi: swept dragon horns, a braided mane, a broad scarred chest, blue scales and a spiked club the size of a pillar.
import type { Ramp } from '../painter';
import type { BossPainter } from '../parts';
import { SKIN } from '../parts';
import { ctxOf, face, fist, head, legs, torso, type Chibi } from './kit';

const HAIR: Ramp = ['#06050a', '#14111d', '#2a2438', '#574d70'];
const HORN: Ramp = ['#4a3b2c', '#a08460', '#d8bc94', '#fff0d4'];
const SCALE: Ramp = ['#06313a', '#0e6a7e', '#22b0b8', '#a5f3e8'];
const IRON: Ramp = ['#0b0d13', '#2a3040', '#4a566e', '#aab6cc'];
const PANTS: Ramp = ['#170c28', '#2e1850', '#4a2a7a', '#8a5cc4'];
const C: Chibi = { skin: SKIN, cloth: PANTS, trim: SCALE, boots: IRON, eye: '#ffd84a' };

export const kaido: BossPainter = (p, r, { phase, damage }) => {
  const { U, H } = ctxOf(r);
  const s = r.sway;
  // Phase 2 dragon tail and a crackling halo.
  if (phase === 2) {
    p.layer(SCALE, (m) => { m.limb(64, 56, 84, 62 + s, 8, 6); m.limb(84, 62 + s, 92, 46 + s, 6, 3); });
    for (const [x, y] of [[72, 52], [82, 56], [90, 50]] as const) p.layer(HORN, (m) => m.poly([[x - 2, y + 3 + s], [x + 2, y - 5 + s], [x + 3, y + 3 + s]]));
    p.line('#ffe27a', [10, 20], [18, 14], [14, 10], [24, 6]); p.line('#ffe27a', [86, 20], [78, 14], [82, 10], [72, 6]);
  }
  // Mane and braids behind.
  p.layer(HAIR, (m) => m.poly([H(40, 8), H(58, 8), H(72, 18), [86 + r.flare * 3 + s, 34], [76 + s, 34], [84 + s, 52], [66, 44], H(56, 30), H(40, 30), [22 - s, 40], H(34, 16)]));
  legs(p, r, C, 3);
  // Bare broad chest crossed with scars, scale tattoo along the shoulder.
  torso(p, r, { ...C, cloth: SKIN }, 15, 36);
  p.layer(PANTS, (m) => m.poly([U(30, 52), U(66, 52), U(70, 58), U(26, 58)]), { bare: true });
  p.line('#7d4a38', U(36, 40), U(60, 52)); p.line('#7d4a38', U(60, 40), U(36, 52));
  for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) { const [x, y] = U(58 + i * 4 + (row & 1) * 2, 40 + row * 3); p.dot('#1f6f9a', x, y, 2, 1); p.dot('#1f6f9a', x + 1, y + 1, 1, 1); }
  p.layer(SCALE, (m) => { m.poly([U(16, 44), U(18, 32), U(30, 30), U(38, 38), U(34, 44)]); m.poly([U(58, 38), U(66, 30), U(78, 32), U(80, 44), U(62, 44)]); });
  // Head: big horns, a roaring mouth, gold eyes.
  const [hx, hy] = head(p, r, C, 13, 11.5);
  p.layer(HAIR, (m) => { m.ellipse(hx, hy - 5, 14, 8); m.poly([[hx - 14, hy - 3], [hx - 18, hy + 9], [hx - 11, hy + 3]]); });
  p.layer(HORN, (m) => { m.poly([[hx - 12, hy - 8], [hx - 22, hy - 14], [hx - 20, hy - 26], [hx - 8, hy - 12]]); if (damage < 2) m.poly([[hx + 12, hy - 8], [hx + 22, hy - 14], [hx + 20, hy - 26], [hx + 8, hy - 12]]); });
  face(p, r, C, hx, hy + 1, { eyeW: 4, fang: true });
  // Far hand on the hip, near hand swinging the spiked club.
  const far: [number, number] = [r.far[0] + 3, r.far[1] - 1];
  fist(p, SKIN, SKIN, U(70, 42), far, 6, 4, 5.4);
  const hand = r.near;
  if (r.pose === 'windup' || r.pose === 'attack' || r.pose === 'flex') p.layer(SCALE, (m) => { m.ellipse(r.near[0], r.near[1], 17, 17); m.cut(() => m.ellipse(r.near[0], r.near[1], 12, 12)); }, { bare: true });
  const sw = ({ attack: [-1.1, 1], windup: [.5, -1], flex: [0, -1] } as Record<string, [number, number]>)[r.pose] ?? [-.15, -1];
  const L = r.pose === 'attack' ? 34 : 30;
  const tx = hand[0] + sw[0] * L, ty = Math.max(6, hand[1] + sw[1] * L);
  p.layer(IRON, (m) => { m.limb(hand[0], hand[1], tx, ty, 3, 5.4); });
  for (const t of [.55, .75, .95]) for (const k of [-1, 1]) p.layer(['#1a1f2a', '#d0d8e8', '#ffffff', '#ffffff'], (m) => m.ellipse(hand[0] + (tx - hand[0]) * t + k * 4, hand[1] + (ty - hand[1]) * t - k * 3, 1.8, 1.8), { bare: true });
  p.layer(ROPE_OR(SCALE), (m) => m.rect(hand[0] - 5, hand[1] - 2, 10, 3));
  fist(p, SKIN, SKIN, U(28, 42), hand, 6, -4, 5.4);
  if (phase === 2) for (let i = 0; i < 4; i++) p.dot('#ffe27a', tx - 3 + ((i * 5 + r.frame * 2) % 8), ty - 2 + ((i * 3) % 6), 2, 2);
};
const ROPE_OR = (x: Ramp) => x;
