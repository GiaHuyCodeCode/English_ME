import type { Vehicle } from '@/lib/pvp/race';
import { flameFor, trimFor, type BodyStyle } from '@/lib/pvp/vehicle-form';
import { buildParts, type Built, type Part } from './race-parts';

const P = Math.PI;
const DARK = '#1f2433';
const CHROME = '#d7dce8';

/** Three bodies for each kind of vehicle. Low behind the hero (z < 0), who is a picture seated in the middle. */
function body(vehicle: Vehicle, style: BodyStyle, c: string): Part[] {
  const box = (color: string, x: number, y: number, z: number, w: number, h: number, d: number, r?: Part['r'], lit = 0): Part => ({ g: 'box', c: color, p: [x, y, z], s: [w, h, d], r, lit });
  if (vehicle === 'kart') {
    const lights = [box('#ff4a3c', -0.5, 0.6, -1.36, 0.3, 0.14, 0.06, undefined, 1.2), box('#ff4a3c', 0.5, 0.6, -1.36, 0.3, 0.14, 0.06, undefined, 1.2)];
    if (style === 0) return [ // formula: a needle nose, side pods and a front wing
      box(c, 0, 0.5, -0.35, 1.15, 0.42, 1.95), { g: 'pyr', c, p: [0, 0.46, 1.35], s: [0.95, 1.7, 0.6], r: [P / 2, 0, 0] },
      box(c, -0.62, 0.42, 0, 0.42, 0.34, 1.1), box(c, 0.62, 0.42, 0, 0.42, 0.34, 1.1), box(DARK, 0, 0.3, 1.75, 1.9, 0.08, 0.42), box(c, -0.95, 0.4, 1.75, 0.08, 0.28, 0.46), box(c, 0.95, 0.4, 1.75, 0.08, 0.28, 0.46),
      box(DARK, 0, 0.73, 0.1, 0.8, 0.06, 1), box('#ffffff', 0, 0.735, -0.95, 0.5, 0.04, 0.5), ...lights,
    ];
    if (style === 1) return [ // buggy: a stubby tub with bull bars, big lamps and a spare wheel on the back
      box(c, 0, 0.62, 0, 1.45, 0.5, 2.3), box(DARK, 0, 0.3, 0, 1.2, 0.2, 2.7), box(CHROME, 0, 0.55, 1.42, 1.5, 0.1, 0.1), box(CHROME, 0, 0.8, 1.42, 1.1, 0.1, 0.1),
      { g: 'sph', c: '#fff6cf', p: [-0.45, 0.72, 1.25], s: [0.4, 0.4, 0.3], lit: 1.1 }, { g: 'sph', c: '#fff6cf', p: [0.45, 0.72, 1.25], s: [0.4, 0.4, 0.3], lit: 1.1 },
      { g: 'cyl', c: '#161a26', p: [0, 0.72, -1.3], s: [0.8, 0.26, 0.8], r: [P / 2, 0, 0] }, { g: 'cyl', c: CHROME, p: [0, 0.72, -1.4], s: [0.36, 0.12, 0.36], r: [P / 2, 0, 0] },
      box(c, -0.85, 0.78, 1, 0.42, 0.1, 0.9), box(c, 0.85, 0.78, 1, 0.42, 0.1, 0.9), box(c, -0.85, 0.78, -1, 0.42, 0.1, 0.9), box(c, 0.85, 0.78, -1, 0.42, 0.1, 0.9), ...lights,
    ];
    return [ // classic: round boot, swept wings over the wheels and a chrome grille
      box(c, 0, 0.55, 0.1, 1.2, 0.46, 2.2), { g: 'sph', c, p: [0, 0.55, -0.95], s: [1.35, 0.85, 1.3] }, { g: 'sph', c, p: [0, 0.55, 1.15], s: [1.1, 0.7, 1.2] },
      ...[[-0.85, 1], [0.85, 1], [-0.85, -1], [0.85, -1]].map(([x, z]): Part => ({ g: 'sph', c, p: [x, 0.62, z], s: [0.5, 0.46, 1.1] })),
      box(CHROME, 0, 0.55, 1.72, 0.7, 0.4, 0.12), box(CHROME, 0, 0.32, -1.58, 1.5, 0.12, 0.12), box('#ffffff', 0, 0.92, -0.95, 0.34, 0.1, 0.9), ...lights,
    ];
  }
  if (vehicle === 'boat') {
    if (style === 0) return [ // speedboat
      box(c, 0, 0.45, -0.2, 1.7, 0.6, 2.7), { g: 'pyr', c, p: [0, 0.5, 1.75], s: [1.7, 1.7, 0.75], r: [P / 2, 0, 0] }, box('#ffffff', 0, 0.76, -0.2, 1.76, 0.12, 2.74), box(DARK, 0, 0.7, -1.7, 0.5, 0.7, 0.4), box(CHROME, 0, 0.2, -1.85, 0.14, 0.7, 0.14),
      { g: 'box', c: '#bfe8ff', p: [0, 1, 1.05], s: [1.3, 0.45, 0.06], r: [-0.5, 0, 0], a: 0.55 },
    ];
    if (style === 1) return [ // duck: a fat round hull with a tail, a bill and wings
      { g: 'sph', c, p: [0, 0.5, -0.1], s: [2, 1.05, 3.3] }, { g: 'cone', c, p: [0, 0.95, -1.65], s: [0.8, 0.9, 0.4], r: [-0.7, 0, 0] }, { g: 'sph', c, p: [0, 1.5, 1.45], s: [1, 1, 1] }, { g: 'box', c: '#ff9a3c', p: [0, 1.4, 2], s: [0.5, 0.18, 0.5] },
      { g: 'sph', c: '#10131f', p: [0.34, 1.7, 1.75], s: [0.16, 0.2, 0.16] }, { g: 'sph', c: '#10131f', p: [-0.34, 1.7, 1.75], s: [0.16, 0.2, 0.16] }, { g: 'sph', c: '#ffffff', p: [-0.98, 0.7, -0.3], s: [0.3, 0.6, 1.5] }, { g: 'sph', c: '#ffffff', p: [0.98, 0.7, -0.3], s: [0.3, 0.6, 1.5] },
    ];
    return [ // longboat: both ends sweep up, shields along the side
      box('#8b5a2b', 0, 0.42, 0, 1.5, 0.55, 2.8), box(c, 0, 0.72, 0, 1.62, 0.14, 2.84), { g: 'pyr', c: '#8b5a2b', p: [0, 0.75, 1.7], s: [1, 1.5, 0.8], r: [0.75, 0, 0] }, { g: 'pyr', c: '#8b5a2b', p: [0, 0.7, -1.65], s: [0.9, 1.2, 0.8], r: [-0.75, 0, 0] },
      { g: 'sph', c: '#ffd166', p: [0, 1.4, 2.2], s: [0.4, 0.4, 0.4], lit: 0.4 },
      ...[-0.9, 0, 0.9].flatMap((z): Part[] => [-1, 1].map((d) => ({ g: 'cyl', c: z === 0 ? '#ffffff' : c, p: [d * 0.82, 0.6, z], s: [0.55, 0.1, 0.55], r: [0, 0, P / 2] }))),
    ];
  }
  const y = 0.9; // a plane's own middle
  if (style === 0) return [ // biplane
    { g: 'cyl', c, p: [0, y, 0], s: [1.1, 3, 1.1], r: [P / 2, 0, 0] }, { g: 'sph', c: DARK, p: [0, y, 1.6], s: [1, 1, 0.7] }, box(c, 0, y - 0.35, 0.3, 4.8, 0.12, 0.95), box(c, 0, y + 0.5, 0.5, 4.8, 0.12, 0.8),
    box(DARK, -1.9, y + 0.08, 0.4, 0.08, 0.8, 0.08), box(DARK, 1.9, y + 0.08, 0.4, 0.08, 0.8, 0.08), box(c, 0, y + 0.55, -1.5, 0.12, 0.9, 0.7), box(c, 0, y + 0.1, -1.5, 1.8, 0.1, 0.6), box('#ffffff', -1.6, y - 0.28, 0.3, 0.5, 0.04, 0.97), box('#ffffff', 1.6, y - 0.28, 0.3, 0.5, 0.04, 0.97),
  ];
  if (style === 1) return [ // jet: swept wings, twin tails, glowing nozzle
    { g: 'cyl', c, p: [0, y, -0.2], s: [1.1, 2.8, 1.1], r: [P / 2, 0, 0] }, { g: 'cone', c, p: [0, y, 2.1], s: [1.1, 1.8, 1.1], r: [P / 2, 0, 0] }, box(c, -1.35, y, -0.3, 2.3, 0.1, 1, [0, -0.5, 0]), box(c, 1.35, y, -0.3, 2.3, 0.1, 1, [0, 0.5, 0]),
    box(c, -0.5, y + 0.5, -1.4, 0.1, 0.9, 0.7, [0, 0, 0.3]), box(c, 0.5, y + 0.5, -1.4, 0.1, 0.9, 0.7, [0, 0, -0.3]), { g: 'cyl', c: DARK, p: [0, y, -1.7], s: [0.9, 0.3, 0.9], r: [P / 2, 0, 0] }, { g: 'cyl', c: '#ffb35c', p: [0, y, -1.84], s: [0.62, 0.08, 0.62], r: [P / 2, 0, 0], lit: 1.5 },
    box('#ffffff', -2.1, y + 0.01, -0.75, 0.5, 0.12, 0.7, [0, -0.5, 0]), box('#ffffff', 2.1, y + 0.01, -0.75, 0.5, 0.12, 0.7, [0, 0.5, 0]),
  ];
  return [ // seaplane: one high wing with tips turned up, two floats
    { g: 'sph', c, p: [0, y, 0], s: [1.3, 1.2, 3.8] }, box(c, 0, y + 0.1, 0.3, 5, 0.12, 1), box('#ffffff', -2.5, y + 0.3, 0.3, 0.1, 0.5, 1), box('#ffffff', 2.5, y + 0.3, 0.3, 0.1, 0.5, 1), box(c, 0, y + 0.6, -1.6, 0.14, 1, 0.7), box('#ffffff', 0, y + 1, -1.6, 1.9, 0.1, 0.6),
    { g: 'sph', c: '#ffffff', p: [-1, y - 0.8, 0.2], s: [0.42, 0.42, 2.4] }, { g: 'sph', c: '#ffffff', p: [1, y - 0.8, 0.2], s: [0.42, 0.42, 2.4] }, box(DARK, -1, y - 0.45, 0.2, 0.08, 0.7, 0.08), box(DARK, 1, y - 0.45, 0.2, 0.08, 0.7, 0.08),
  ];
}

/**
 * What each hero form adds, dressed for the chase camera that looks from behind and above: 2 twin stripes and a
 * tail-light bar, 3 a rear wing, twin exhaust flames and a neon underglow, 4 a gold double wing, side lights, a halo
 * framing the hero and long flames.
 */
function decor(vehicle: Vehicle, form: number): Part[] {
  if (form < 2) return [];
  const trim = trimFor(form);
  const flame = flameFor(form);
  const plane = vehicle === 'plane';
  const up = plane ? 0.9 : 0;
  // tail: z of the back end; top: height of the back's upper edge; half: half the width of the back.
  const m = vehicle === 'kart' ? { tail: -1.45, top: 0.85, half: 0.75, len: 2.4 } : vehicle === 'boat' ? { tail: -1.6, top: 0.86, half: 0.85, len: 2.6 } : { tail: -1.8, top: 0.5, half: 0.55, len: 2.8 };
  const wing = plane ? 2.6 : 2;
  const box = (c: string, x: number, y: number, z: number, w: number, h: number, d: number, lit = 0): Part => ({ g: 'box', c, p: [x, y + up, z], s: [w, h, d], lit });
  const out = [...[-0.22, 0.22].map((x) => box(trim, x, m.top + 0.08, 0, 0.1, 0.04, m.len, form >= 3 ? 1.1 : 0.4)), box('#ff2a2a', 0, m.top - 0.15, m.tail - 0.02, m.half * 2 + 0.1, 0.12, 0.06, 1.3)];
  if (form >= 3) {
    const len = form >= 4 ? 1.8 : 1;
    out.push(box(DARK, -m.half + 0.1, m.top + 0.3, m.tail + 0.1, 0.08, 0.6, 0.08), box(DARK, m.half - 0.1, m.top + 0.3, m.tail + 0.1, 0.08, 0.6, 0.08), box(trim, 0, m.top + 0.62, m.tail + 0.1, wing, 0.08, 0.5, 0.9), box(trim, -wing / 2, m.top + 0.55, m.tail + 0.1, 0.06, 0.28, 0.55, 0.9), box(trim, wing / 2, m.top + 0.55, m.tail + 0.1, 0.06, 0.28, 0.55, 0.9));
    for (const x of [-0.4, 0.4]) out.push(
      { g: 'sph', c: flame, p: [x, m.top - 0.45 + up, m.tail], s: [0.4, 0.4, 0.4], lit: 1.1 },
      { g: 'cone', c: flame, p: [x, m.top - 0.45 + up, m.tail - len / 2], s: [0.32, len, 0.32], r: [-P / 2, 0, 0], lit: 1.1, a: 0.85 },
    );
    out.push({ g: 'cyl', c: trim, p: [0, 0.05 + up * 0.4, 0], s: [plane ? 4.2 : 3.7, 0.01, plane ? 4.2 : 3.7], lit: 1, a: 0.3 });
  }
  if (form >= 4) {
    out.push(box('#fbbf24', 0, m.top + 0.95, m.tail + 0.25, wing * 0.8, 0.07, 0.4, 1), box(trim, -m.half - 0.15, m.top - 0.25, 0, 0.07, 0.07, m.len, 1.3), box(trim, m.half + 0.15, m.top - 0.25, 0, 0.07, 0.07, m.len, 1.3));
    out.push({ g: 'tor', c: '#fde68a', p: [0, plane ? 1.9 : 1.9, 0.5], s: [3, 3, 3], lit: 1.1, a: 0.65 });
  }
  return out;
}

/** Every dressed vehicle seen so far. A race meets a few dozen at most, a few kilobytes each. */
const cache = new Map<string, Built>();

/** A whole vehicle but its turning parts: one mesh, plus one for its see-through pieces. */
export function vehicleMesh(vehicle: Vehicle, style: BodyStyle, color: string, form: number): Built {
  const key = `${vehicle}${style}${color}${form}`;
  let b = cache.get(key);
  if (!b) cache.set(key, (b = buildParts([...body(vehicle, style, color), ...decor(vehicle, form)])));
  return b;
}

/** Whether a plane has a propeller to turn (the jet has none). */
export const hasPropeller = (style: BodyStyle): boolean => style !== 1;
