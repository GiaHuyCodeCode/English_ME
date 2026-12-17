'use client';

import { useSyncExternalStore } from 'react';

/** 'new' = chibi sheets, 'old' = the built-in pixel sprites. */
export type PixelStyle = 'new' | 'old';
const KEY = 'me_pixel_style_cache';
const EVENT = 'me-pixel-style';
const DEFAULT: PixelStyle = process.env.NEXT_PUBLIC_CHIBI_SHEETS === 'false' || process.env.NEXT_PUBLIC_CHIBI_SHEETS === '0' ? 'old' : 'new';

let current: PixelStyle | null = null;

/** The teacher's choice as the server last told us. The device only caches it, so the first paint before the data loads already matches. */
export function getPixelStyle(): PixelStyle {
  if (current) return current;
  if (typeof window === 'undefined') return DEFAULT;
  try {
    const v = window.localStorage.getItem(KEY);
    return v === 'old' || v === 'new' ? v : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

/** Applies the server's value (bootstrap, or the teacher's own save). Students cannot call this on their own: it has no UI. */
export function applyPixelStyle(style: unknown): void {
  const next: PixelStyle = style === 'old' || style === 'new' ? style : DEFAULT;
  if (next === getPixelStyle() && current === next) return;
  current = next;
  if (typeof window === 'undefined') return;
  try { window.localStorage.setItem(KEY, next); } catch { /* cache only */ }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

export function usePixelStyle(): PixelStyle {
  return useSyncExternalStore(subscribe, getPixelStyle, () => DEFAULT);
}
