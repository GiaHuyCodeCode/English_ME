import { mulberry32, type RaceMap } from './race-map';
import type { LookId, Terrain } from './race-stage';

/** Things that happen beside or over the road while the racers run to the next word. They touch nobody. */
export type EventKind = 'gulls' | 'dolphins' | 'whale' | 'deer' | 'penguins' | 'lanterns' | 'dragon' | 'comets' | 'blimp';

const TABLE: Record<LookId, Record<Terrain, EventKind[]>> = {
  sunset: { 0: ['gulls', 'blimp'], 1: ['dolphins', 'whale'], 2: ['gulls', 'blimp'] },
  festival: { 0: ['dragon', 'lanterns'], 1: ['lanterns', 'dolphins'], 2: ['dragon', 'lanterns'] },
  lagoon: { 0: ['gulls', 'blimp'], 1: ['dolphins', 'whale'], 2: ['gulls', 'blimp'] },
  mist: { 0: ['deer', 'gulls'], 1: ['dolphins', 'gulls'], 2: ['dragon', 'gulls'] },
  autumn: { 0: ['deer', 'blimp'], 1: ['gulls', 'dolphins'], 2: ['blimp', 'gulls'] },
  firefly: { 0: ['deer', 'lanterns'], 1: ['lanterns', 'whale'], 2: ['dragon', 'comets'] },
  night: { 0: ['deer', 'comets'], 1: ['whale', 'penguins'], 2: ['comets', 'dragon'] },
  dawn: { 0: ['penguins', 'deer'], 1: ['penguins', 'whale'], 2: ['blimp', 'gulls'] },
  crystal: { 0: ['comets', 'deer'], 1: ['whale', 'comets'], 2: ['dragon', 'comets'] },
};

/** How many of each take part, so one mesh with this many copies draws the whole event. */
export const EVENT_COUNT: Record<EventKind, number> = { gulls: 7, dolphins: 4, whale: 1, deer: 3, penguins: 5, lanterns: 14, dragon: 12, comets: 5, blimp: 1 };

export interface RaceEvent { kind: EventKind; side: 1 | -1 }

/** What happens on the straight that leads to `corner`: the same in the whole room, and never twice running on one terrain. */
export function eventFor(look: LookId, terrain: Terrain, corner: number, seed: number): RaceEvent {
  const list = TABLE[look][terrain];
  const first = mulberry32(seed ^ 0xe7e47 ^ terrain)() < 0.5 ? 0 : 1;
  const side = mulberry32(seed ^ Math.imul(corner + 1, 0x51ab))() < 0.5 ? 1 : -1;
  return { kind: list[(first + corner) % list.length], side };
}

/** The stretch of a straight over which its event plays, measured from the bend before. */
export const EVENT_RUN = 66;
/** Where on the straight it takes place: ahead of the viewer for the whole of EVENT_RUN. */
export const EVENT_AT = 74;

/** Progress 0..1 of the event of `corner` for a viewer at `s`, or -1 when it is not playing. */
export function eventProgress(map: RaceMap, corner: number, s: number): number {
  if (corner < 0 || corner >= map.corners.length) return -1;
  const from = corner > 0 ? map.corners[corner - 1].exitS : 0;
  const k = (s - from) / EVENT_RUN;
  return k > 0 && k < 1 ? k : -1;
}

/** One copy's place, relative to the road where the event stands: x across, y up, z along; angles in radians. */
export interface EventPose { x: number; y: number; z: number; yaw: number; pitch: number; scale: number }

const TAU = Math.PI * 2;

/** Where copy `i` is at progress `k`. A plain function of both, so it plays the same however fast frames come. */
export function eventPose(kind: EventKind, i: number, k: number, side: 1 | -1, out: EventPose): EventPose {
  out.pitch = 0;
  out.scale = 1;
  out.z = 0;
  // Facing the way it crosses: local +z turned to point across the road.
  out.yaw = (-side * Math.PI) / 2;
  const across = side * (1 - 2 * k);
  switch (kind) {
    case 'gulls': {
      const wing = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
      out.x = across * 38 + side * Math.abs(wing) * 1.8;
      out.y = 7.5 + Math.sin(k * TAU * 3 + i) * 0.5;
      out.z = wing * 2;
      break;
    }
    case 'dolphins': case 'penguins': {
      // They leap along the road on one side of it, one after another.
      const t = k * 3.2 - i * 0.17;
      const hop = t - Math.floor(t);
      out.x = side * (9.5 + (i % 2) * 2.6);
      out.z = -44 + t * 16;
      out.y = (kind === 'dolphins' ? 3.4 : 1.7) * Math.sin(Math.PI * hop) - (kind === 'dolphins' ? 0.9 : 0);
      out.pitch = -Math.cos(Math.PI * hop) * 0.9;
      out.yaw = 0;
      break;
    }
    case 'whale': {
      out.x = side * 17;
      out.z = -14;
      out.y = -4.5 + 8 * Math.sin(Math.PI * k);
      out.pitch = -0.9 + 1.5 * k;
      out.yaw = -side * 0.5;
      break;
    }
    case 'deer': {
      // Over the road and gone well before the racers get there.
      const t = Math.min(1, k * 1.7);
      out.x = side * (24 - 48 * t) + i * side * 3.4;
      out.y = Math.abs(Math.sin(t * TAU * 2.5 + i)) * 1.3;
      out.z = i * 1.6;
      break;
    }
    case 'lanterns': {
      const a = i * 2.399;
      out.x = Math.cos(a) * (7 + (i % 5) * 2.6);
      out.z = Math.sin(a) * 14 - 10;
      out.y = -2 + k * (11 + (i % 4) * 3);
      out.scale = 0.8 + (i % 3) * 0.25;
      out.yaw = a;
      break;
    }
    case 'dragon': {
      const t = k - i * 0.022;
      out.x = side * (30 - 60 * t);
      out.y = 9 + Math.sin(t * TAU * 2.2) * 2.4;
      out.z = Math.sin(t * TAU * 1.4) * 7;
      // The head leads, the tail tapers off.
      out.scale = i === 0 ? 1.5 : 1.15 - i * 0.07;
      break;
    }
    case 'comets': {
      const t = (k * 1.6 + i * 0.23) % 1;
      out.x = side * (34 - 60 * t);
      out.y = 22 - 15 * t + (i % 3) * 2;
      out.z = i * 5 - 6;
      out.pitch = 0.42;
      out.scale = Math.sin(Math.PI * t);
      break;
    }
    case 'blimp': {
      out.x = across * 30;
      out.y = 11 + Math.sin(k * TAU) * 0.5;
      out.z = 8;
      break;
    }
  }
  return out;
}
