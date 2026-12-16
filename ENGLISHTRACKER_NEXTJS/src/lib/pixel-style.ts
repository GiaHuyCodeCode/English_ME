'use client';

import { useSyncExternalStore } from 'react';

/** 'new' = chibi sheets, 'old' = the built-in pixel sprites. */
export type PixelStyle = 'new' | 'old';
const KEY = 'me_pixel_style';
const EVENT = 'me-pixel-style';
const DEFAULT: PixelStyle = process.env.NEXT_PUBLIC_CHIBI_SHEETS === 'false' || process.env.NEXT_PUBLIC_CHIBI_SHEETS === '0' ? 'old' : 'new';

export function getPixelStyle(): PixelStyle {
  if (typeof window === 'undefined') return DEFAULT;
  try {
    const v = window.localStorage.getItem(KEY);
    return v === 'old' || v === 'new' ? v : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

export function setPixelStyle(style: PixelStyle): void {
  try { window.localStorage.setItem(KEY, style); } catch { /* storage unavailable: the change lasts until reload */ }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('storage', cb); };
}

export function usePixelStyle(): PixelStyle {
  return useSyncExternalStore(subscribe, getPixelStyle, () => DEFAULT);
}
