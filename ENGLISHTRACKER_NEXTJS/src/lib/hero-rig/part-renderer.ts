import type { RigSocket } from './skeleton';

export interface PartMeta {
  src: string;
  w: number;
  h: number;
  /** Anchor pivot in pixels inside the part PNG (rotates & attaches at the socket point). */
  pivotX: number;
  pivotY: number;
}

const imageCache = new Map<string, HTMLImageElement>();
const pendingListeners = new Set<() => void>();
let preloadStarted = false;

export function onHeroPartsLoaded(cb: () => void): () => void {
  pendingListeners.add(cb);
  return () => pendingListeners.delete(cb);
}

function notifyLoaded() {
  pendingListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // ignore listener errors
    }
  });
}

export function getCachedPartImage(src: string): HTMLImageElement | null {
  const img = imageCache.get(src);
  if (img && img.complete && img.naturalWidth > 0) return img;
  if (!img && typeof Image !== 'undefined') {
    const next = new Image();
    next.onload = () => notifyLoaded();
    next.src = src;
    imageCache.set(src, next);
  }
  return null;
}

export function preloadHeroParts(srcs: readonly string[]): Promise<void> {
  if (typeof Image === 'undefined') return Promise.resolve();
  preloadStarted = true;
  const tasks = srcs.map(
    (src) =>
      new Promise<void>((resolve) => {
        const existing = imageCache.get(src);
        if (existing?.complete && existing.naturalWidth > 0) {
          resolve();
          return;
        }
        const img = existing ?? new Image();
        img.onload = () => {
          notifyLoaded();
          resolve();
        };
        img.onerror = () => resolve();
        if (!existing) {
          img.src = src;
          imageCache.set(src, img);
        }
      })
  );
  return Promise.all(tasks).then(() => undefined);
}

export function isPreloadStarted(): boolean {
  return preloadStarted;
}

/**
 * Zero-Drift Pivot-Socket draw:
 * Translates to the socket joint, rotates around the joint, and draws the PNG offset by (-pivotX, -pivotY).
 */
export function drawSocketPart(
  ctx: CanvasRenderingContext2D,
  part: PartMeta | undefined,
  socket: RigSocket,
  options?: { flipX?: boolean; extraAngle?: number }
): boolean {
  if (!part) return false;
  const img = getCachedPartImage(part.src);
  if (!img) return false;

  ctx.save();
  ctx.translate(Math.round(socket.x), Math.round(socket.y));
  const angle = socket.angle + (options?.extraAngle ?? 0);
  if (angle !== 0) ctx.rotate(angle);
  if (options?.flipX) ctx.scale(-1, 1);
  ctx.drawImage(img, -part.pivotX, -part.pivotY, part.w, part.h);
  ctx.restore();
  return true;
}
