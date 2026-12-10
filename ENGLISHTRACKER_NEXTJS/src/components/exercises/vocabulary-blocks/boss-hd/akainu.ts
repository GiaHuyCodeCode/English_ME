// Akainu (magma_demon): shoulders like a wall, the marine cap over the eyes, one fist of cracked magma.
import { type Pt, type Ramp } from './painter';
import { headAt, upper } from './rig';
import { arm, limb2, SKIN, type BossPainter } from './parts';

const SUIT: Ramp = ['#2c0709', '#5e1115', '#8f2023', '#c83f33'];
const COAT: Ramp = ['#7c8298', '#bcc2d4', '#e9ecf5', '#ffffff'];
const BLACK: Ramp = ['#08070a', '#17141a', '#2d2831', '#5a525f'];
const ROCK: Ramp = ['#150b09', '#32190f', '#522a16', '#8a4a22'];
const MAGMA: Ramp = ['#8f2403', '#ea580c', '#fbbf24', '#fff3b0'];
const GOLD: Ramp = ['#7a5610', '#c99a24', '#f5d45a', '#fff6c2'];

export const akainu: BossPainter = (p, r, { phase, damage }) => {
  const U = (x: number, y: number) => upper(r, x, y);
  const H = (x: number, y: number) => headAt(r, x, y);
  const blown = r.flare * 3;

  // The coat flies behind him.
  p.layer(COAT, (m) => m.poly([
    U(30, 26), U(70, 24), [84 + blown + r.sway, 52], [80 + blown, 66], [73 + r.sway, 56], [70, 68],
    [63 - r.sway, 58], [58, 62], U(40, 44),
  ]));
  p.line('#7c8298', U(62, 32), [74 + blown, 56]);
  p.line('#7c8298', U(54, 40), [64, 58]);

  // Legs planted wide, black boots.
  limb2(p, SUIT, U(43, 48), [38, 58], [35, 65], 6.5, 5, 4.5);
  limb2(p, SUIT, U(57, 48), [63, 58], [66, 65], 6.5, 5, 4.5);
  p.layer(BLACK, (m) => m.poly([[28, 69], [29, 63], [40, 63], [40, 69]]));
  p.layer(BLACK, (m) => m.poly([[61, 69], [61, 63], [72, 64], [73, 69]]));

  // Far arm and fist.
  const far: Pt = [r.far[0] + 2, r.far[1]];
  arm(p, SUIT, U(68, 31), far, 7, 6, 5, 7);
  p.layer(SKIN, (m) => m.ellipse(far[0] + 1, far[1] + 3, 5, 5));
  p.line('#7d4a38', [far[0] - 2, far[1] + 3], [far[0] + 4, far[1] + 3]);

  // Barrel chest, open shirt and the scar across it.
  p.layer(SUIT, (m) => m.poly([U(25, 27), U(37, 22), U(61, 22), U(74, 28), U(64, 50), U(36, 50)]));
  p.layer(SKIN, (m) => m.poly([U(41, 25), U(57, 25), U(49, 43)]), { bare: true });
  p.line('#7d4a38', U(49, 27), U(49, 40));
  p.line('#8f2023', U(43, 28), U(55, 37));
  p.line('#ffb4a2', U(43, 29), U(55, 38));
  p.line('#2c0709', U(41, 25), U(49, 44), U(57, 25));
  p.layer(BLACK, (m) => m.poly([U(36, 47), U(64, 47), U(63, 52), U(37, 52)]));
  p.dot('#f5d45a', ...U(47, 47), 4, 4);

  // The red rose on the lapel.
  const [rx, ry] = U(60, 31);
  p.dot('#15803d', rx - 1, ry + 2, 1, 3);
  p.layer(['#7f1d1d', '#dc2626', '#f87171', '#fecaca'], (m) => m.ellipse(rx, ry, 2.5, 2.5));

  // Coat on the shoulders, gold fringed epaulettes.
  const shoulder = (points: Pt[], fringe: Pt) => {
    p.layer(COAT, (m) => m.poly(points));
    for (let i = 0; i < 5; i++) p.dot('#f5d45a', fringe[0] + i * 2, fringe[1], 1, 3);
  };
  if (damage < 2) shoulder([U(20, 31), U(25, 22), U(36, 20), U(38, 28)], U(23, 29));
  shoulder([U(61, 20), U(74, 22), U(81, 31), U(65, 28)], U(68, 28));
  p.layer(GOLD, (m) => m.ellipse(...U(29, 24), 3, 2), { bare: true });
  p.layer(GOLD, (m) => m.ellipse(...U(70, 24), 3, 2), { bare: true });

  // Phase 2: the near half of the body has turned to molten rock.
  if (phase === 2) {
    p.layer(ROCK, (m) => m.poly([U(25, 27), U(40, 22), U(49, 26), U(46, 36), U(50, 50), U(36, 50), U(31, 38)]));
    p.layer(MAGMA, (m) => {
      m.poly([U(29, 28), U(37, 29), U(41, 36), U(34, 37)]);
      m.poly([U(37, 40), U(46, 42), U(44, 49), U(36, 47)]);
    });
    p.line('#ea580c', U(30, 30), U(38, 33), U(36, 40), U(43, 44), U(42, 49));
    p.line('#fbbf24', U(38, 33), U(46, 28));
    p.line('#fbbf24', U(36, 40), U(30, 44));
    p.dot('#fff3b0', ...U(37, 33), 3, 2);
    // Flames licking off the molten shoulder.
    for (let i = 0; i < 4; i++) {
      const flick = (r.frame + i * 3) % 4;
      const [x, y] = U(24 + i * 6, 25 - (i & 1) * 2);
      p.layer(MAGMA, (m) => m.poly([[x - 3, y], [x + flick - 2, y - 8 - flick * 2], [x + 3, y]]));
    }
  }

  // Head: clenched jaw, the eyes burning under the brim.
  const [hx, hy] = H(48, 18);
  p.layer(SKIN, (m) => {
    m.ellipse(hx, hy, 7, 8);
    m.poly([H(41, 19), H(55, 19), H(52, 27), H(45, 27)]);
  });
  p.dot('#3f231c', ...H(41, 14), 14, 4);
  p.line('#7d4a38', H(55, 17), H(55, 23));
  if (r.face === 'dazed') {
    p.line('#fbbf24', H(43, 16), H(45, 18));
    p.line('#fbbf24', H(50, 16), H(52, 18));
  } else if (r.face !== 'blink') {
    p.eye('#ffb020', ...H(43, 17), 2, r.face === 'hurt' ? 1 : 2);
    p.eye('#ffb020', ...H(50, 17), 2, r.face === 'hurt' ? 1 : 2);
  }
  p.line('#3f231c', H(41, 15), H(47, 17));
  p.line('#3f231c', H(49, 17), H(55, 14));
  const gape = r.face === 'roar' || r.face === 'laugh' ? 4 : 2;
  p.dot('#2c0709', ...H(43, 22), 10, gape);
  for (let i = 0; i < 5; i++) p.dot('#f2ede0', ...H(43 + i * 2, 22), 1, gape > 2 ? 1 : 2);
  if (gape > 2) p.dot('#ea580c', ...H(45, 24), 6, 2);
  if (phase === 2) {
    p.layer(MAGMA, (m) => m.poly([H(40, 17), H(45, 18), H(43, 27), H(41, 24)]), { bare: true });
    p.line('#fff3b0', H(41, 18), H(44, 21), H(42, 24), H(45, 26));
  }

  // The marine cap and its brim.
  p.layer(COAT, (m) => m.poly([H(40, 14), H(41, 6), H(48, 3), H(56, 6), H(57, 14)]));
  p.layer(['#10204a', '#1e3a7a', '#3b63b8', '#8fb0f0'], (m) => m.poly([H(40, 11), H(57, 11), H(57, 14), H(40, 14)]), { bare: true });
  p.layer(BLACK, (m) => m.poly([H(36, 14), H(51, 12), H(53, 15), H(37, 16)]));
  p.dot('#f5d45a', ...H(46, 6), 4, 3);

  // The magma fist: bigger than his head, cracked and glowing.
  const hand = r.near;
  arm(p, phase === 2 ? ROCK : SUIT, U(31, 31), [hand[0] + 5, hand[1] - 1], 8, 7, 6, -7);
  p.layer(ROCK, (m) => {
    m.ellipse(hand[0], hand[1], 10, 9);
    m.ellipse(hand[0] - 5, hand[1] - 3, 5, 4);
    m.ellipse(hand[0] - 6, hand[1] + 3, 5, 4);
  });
  p.layer(MAGMA, (m) => m.ellipse(hand[0] - 2, hand[1], 3.5, 3), { bare: true });
  for (const [dx, dy] of [[-10, -4], [-8, 5], [2, -8], [7, -3], [4, 7]] as const) p.line('#fbbf24', [hand[0] - 2, hand[1]], [hand[0] + dx / 2, hand[1] + dy / 2 + 1], [hand[0] + dx, hand[1] + dy]);
  p.dot('#fff3b0', hand[0] - 3, hand[1] - 1, 2, 2);

  // Lava dripping off it, pooling on the floor.
  for (let i = 0; i < 3; i++) {
    const t = (r.frame + i * 3) % 8;
    const x = hand[0] - 6 + i * 5;
    const y = Math.min(68, hand[1] + 9 + t * 3);
    if (y > hand[1] + 9) p.dot(t < 4 ? '#fbbf24' : '#ea580c', x, y, 1, 2);
    p.dot('#ea580c', x - 1, 68, 3, 1);
  }
};
