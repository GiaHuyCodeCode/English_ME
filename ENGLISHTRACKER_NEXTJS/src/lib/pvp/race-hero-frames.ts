import type { Vehicle } from './race';

/**
 * A phone paints each pose of a seated hero once and then only swaps pictures: painting one is a second WebGL render,
 * a read-back into a 2D canvas and a texture upload, which WebKit cannot afford several times a second.
 */

/** One loop of each vehicle's idle motion (its slowest sway, see seated.ts) and the pictures it is cut into. */
const LOOP: Record<Vehicle, { hz: number; slots: number }> = {
  kart: { hz: 0.3, slots: 6 },
  boat: { hz: 0.7, slots: 4 },
  plane: { hz: 0.55, slots: 2 },
};
/** The head shake after a wrong word. */
const CRASH_LOOP = { hz: 2.2, slots: 2 };
const TURNS = 8;

/** The step of a repeating motion at this moment, and the time within the loop to paint it at. */
export function loopFrame(timeSec: number, periodSec: number, slots: number): { slot: number; time: number } {
  const into = (((timeSec / periodSec) % 1) + 1) % 1;
  const slot = Math.floor(into * slots);
  return { slot, time: (slot / slots) * periodSec };
}

export interface SeatedFrame {
  key: string;
  /** The values to paint with: snapped, so the picture matches its key whenever it was asked for. */
  time: number;
  steer: number;
  turn: number;
}

/**
 * The painting that stands for this moment. `steer` is -1..1, `turn` the flat spin of the vehicle in radians.
 * A `rival` is small on screen: half the steps of the idle motion (one at least) and no turned wheel.
 */
export function seatedFrame(vehicle: Vehicle, timeSec: number, crashed: boolean, steer: number, turn: number, rival = false): SeatedFrame {
  const step = (Math.PI * 2) / TURNS;
  const turned = ((Math.round(turn / step) % TURNS) + TURNS) % TURNS;
  // A spinning vehicle is over too fast to see the idle motion or the wheel: one picture for each way it faces.
  if (turned !== 0) return { key: `${vehicle}:turn:${turned}`, time: 0, steer: 0, turn: turned * step };
  const loop = crashed ? CRASH_LOOP : LOOP[vehicle];
  const f = loopFrame(timeSec, 1 / loop.hz, rival ? Math.max(1, loop.slots / 2) : loop.slots);
  const wheel = rival ? 0 : Math.round(Math.max(-1, Math.min(1, steer)));
  return { key: `${vehicle}:${crashed ? 'crash' : 'go'}:${wheel}:${f.slot}`, time: f.time, steer: wheel, turn: 0 };
}

/** A small least-recently-used store; what falls out is passed to `free`. */
export class FrameCache<T> {
  private readonly map = new Map<string, T>();
  constructor(private readonly max: number, private readonly free: (value: T) => void) {}

  get(key: string): T | undefined {
    const v = this.map.get(key);
    if (v !== undefined) { this.map.delete(key); this.map.set(key, v); }
    return v;
  }

  set(key: string, value: T): void {
    this.map.set(key, value);
    if (this.map.size <= this.max) return;
    const [oldest, gone] = this.map.entries().next().value as [string, T];
    this.map.delete(oldest);
    this.free(gone);
  }

  clear(): void {
    this.map.forEach((v) => this.free(v));
    this.map.clear();
  }
}
