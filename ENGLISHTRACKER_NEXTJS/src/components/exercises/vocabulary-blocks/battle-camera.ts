// The battle camera (cinematic mode): where it looks, how it eases there, and the shake of real blows. Pure maths;
// VocabularyScene writes the result as one transform on the arena's world layer (the HUD is outside it).

export type ShotKind = 'rest' | 'duel' | 'parry' | 'counter' | 'break' | 'strike' | 'combo' | 'gather' | 'ulti' | 'blast' | 'hurt';

export interface Shot {
  zoom: number;
  /** What the shot centres on, as a share of the arena's width. */
  x: number;
  /** How fast it gets there, per second. */
  speed: number;
}

/** Past this the boss's head runs into the HP readout on a phone. */
export const MAX_ZOOM = 1.25;

export function shotFor(kind: ShotKind, heroX: number, bossX: number, hits = 0): Shot {
  const mid = (heroX + bossX) / 2;
  switch (kind) {
    case 'duel': return { zoom: 1.06, x: 0.5, speed: 2.5 };
    // Decision moments: framed once and held, so nothing moves while the word is typed.
    case 'parry': return { zoom: 1.15, x: 0.5, speed: 7 };
    case 'counter': return { zoom: 1.12, x: 0.55, speed: 7 };
    case 'break': return { zoom: 1.15, x: 0.64, speed: 7 };
    // The short act that turns the moment into a blow.
    case 'strike': return { zoom: 1.22, x: mid, speed: 12 };
    case 'combo': return { zoom: Math.min(1.15, 1.08 + hits * 0.01), x: mid, speed: 7 };
    case 'gather': return { zoom: 1.22, x: heroX, speed: 6 };
    case 'ulti': return { zoom: 1.12, x: mid, speed: 6 };
    // The heaviest blow snaps back so the whole arena shows it.
    case 'blast': return { zoom: 1, x: 0.5, speed: 14 };
    case 'hurt': return { zoom: 1.05, x: mid, speed: 5 };
    default: return { zoom: 1, x: 0.5, speed: 5 };
  }
}

export interface CameraState { zoom: number; x: number; shakeAt: number; shakePx: number; shakeMs: number }
export const newCamera = (): CameraState => ({ zoom: 1, x: 0.5, shakeAt: -Infinity, shakePx: 0, shakeMs: 1 });

export function easeCamera(cam: CameraState, shot: Shot, dtMs: number): void {
  const k = 1 - Math.exp(-shot.speed * Math.min(100, Math.max(0, dtMs)) / 1000);
  cam.zoom += (Math.min(MAX_ZOOM, Math.max(1, shot.zoom)) - cam.zoom) * k;
  cam.x += (shot.x - cam.x) * k;
  // Settled: stop writing transforms.
  if (Math.abs(shot.zoom - cam.zoom) < 0.0008) cam.zoom = shot.zoom;
  if (Math.abs(shot.x - cam.x) < 0.0008) cam.x = shot.x;
}

/** Shake strength in px on a 190 px tall (phone) arena. */
export const SHAKE = { hit: 1, finisher: 4, ulti: 7, hurt: 3, slam: 3, bossUlti: 6 } as const;

/** A weaker blow never cuts a stronger shake short. */
export function shakeCamera(cam: CameraState, px: number, now: number): void {
  if (shakeLeft(cam, now) > px) return;
  cam.shakeAt = now;
  cam.shakePx = px;
  cam.shakeMs = 160 + px * 35;
}

function shakeLeft(cam: CameraState, now: number): number {
  const t = (now - cam.shakeAt) / cam.shakeMs;
  return t >= 0 && t < 1 ? cam.shakePx * (1 - t) ** 2 : 0;
}

/** The world's transform (origin top left). The world always covers the arena: no edge ever shows. */
export function cameraTransform(cam: CameraState, width: number, height: number, now: number): string {
  if (width <= 0 || height <= 0) return 'none';
  const amp = shakeLeft(cam, now) * Math.min(1.8, height / 190);
  const zoom = Math.max(cam.zoom, 1 + (2 * amp) / Math.min(width, height));
  if (zoom === 1) return 'none';
  const t = now - cam.shakeAt;
  const sx = amp ? amp * Math.sin(t * 0.11) : 0;
  const sy = amp ? amp * Math.cos(t * 0.135) : 0;
  const cover = (v: number, size: number) => Math.min(0, Math.max(size - size * zoom, v));
  const x = cover(cover(width / 2 - cam.x * width * zoom, width) + sx, width);
  const y = cover((height - height * zoom) / 2 + sy, height);
  return `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${zoom.toFixed(4)})`;
}
