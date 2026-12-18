// Effect budgets are measured on a desktop PC (see fx-budget.ts); a phone's Safari needs several times as long for the
// same pixels. This turns the PC budget into one a phone can keep up with, so an ultimate's effects are spread out
// (or thinned) instead of stacking into a frame drop.

export interface DeviceHints {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
  coarsePointer?: boolean;
}

/** A phone or tablet: iOS (iPadOS reports itself as a Mac with touch) or any device whose main pointer is a finger. */
export function isTouchFirstDevice(h: DeviceHints): boolean {
  if (/iPhone|iPad|iPod|Android/i.test(h.userAgent)) return true;
  if (h.platform === 'MacIntel' && (h.maxTouchPoints ?? 0) > 1) return true;
  return Boolean(h.coarsePointer);
}

/** Share of the PC effect budget a touch device gets. */
export const PHONE_FX_FACTOR = 0.6;
/** Least time a touch device lets a queued effect wait for room, ms (spreads effects out instead of dropping them). */
export const PHONE_STAGGER_MIN_MS = 450;

export interface FxTune {
  budgetMs?: number;
  staggerMaxMs?: number;
}

/** The mode's effect budget, adjusted for the device. A PC keeps it as it is. */
export function tuneForDevice<T extends FxTune>(fx: T, touchFirst: boolean): T {
  if (!touchFirst) return fx;
  return {
    ...fx,
    ...(fx.budgetMs !== undefined && { budgetMs: Math.max(3, Math.round(fx.budgetMs * PHONE_FX_FACTOR * 10) / 10) }),
    staggerMaxMs: Math.max(fx.staggerMaxMs ?? 0, PHONE_STAGGER_MIN_MS),
  };
}

let cached: boolean | null = null;
export function touchFirstNow(): boolean {
  if (cached !== null) return cached;
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  cached = isTouchFirstDevice({
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
    coarsePointer: window.matchMedia?.('(pointer: coarse)').matches,
  });
  return cached;
}

/**
 * Safari or any iOS browser (all of them run on WebKit). Moving the whole arena (the screen shake) there makes WebKit
 * re-composite every live canvas inside it each frame, which stalls the frames of an ultimate's first blows.
 */
export function isWebKitBrowser(userAgent: string): boolean {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return true;
  return /Safari\//.test(userAgent) && !/Chrome\/|Chromium\/|CriOS|FxiOS|Edg\/|Android/i.test(userAgent);
}

let webkit: boolean | null = null;
/** True when the screen shake must stay off: the arena is never moved on WebKit. */
export function noScreenShakeNow(): boolean {
  if (webkit !== null) return webkit;
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  webkit = isWebKitBrowser(ua) || (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints ?? 0) > 1);
  return webkit;
}
