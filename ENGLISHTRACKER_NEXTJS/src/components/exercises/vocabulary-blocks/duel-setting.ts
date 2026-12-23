// The "Trận động" switch: whether the fighters go on fighting between two answers. Kept on the device; on unless switched off.
// A device that cannot keep up loses it until the page is reloaded, without touching the student's own choice.
import { useSyncExternalStore } from 'react';

const KEY = 'me_battle_duel';
let on: boolean | null = null;
let heavy = false;
const listeners = new Set<() => void>();
const publish = () => listeners.forEach((l) => l());

function read(): boolean {
  if (on !== null) return on;
  try {
    on = typeof window === 'undefined' || window.localStorage.getItem(KEY) !== '0';
  } catch {
    on = true;
  }
  return on;
}

export function setDuelOn(next: boolean): void {
  on = next;
  // Asked for again by hand: give the device another chance.
  if (next) heavy = false;
  try {
    window.localStorage.setItem(KEY, next ? '1' : '0');
  } catch {
    // storage blocked: kept for this page only
  }
  publish();
}

/** The loop's own verdict: this device drops frames while the fighters move. */
export function reportDuelTooHeavy(): void {
  if (heavy) return;
  heavy = true;
  publish();
}

/** Under this much memory the extra painted frames are not worth it, GB. */
const MIN_MEMORY = 2;
export const enoughMemory = (gb: number | undefined): boolean => gb === undefined || gb > MIN_MEMORY;

const playable = () => read() && !heavy && enoughMemory((navigator as Navigator & { deviceMemory?: number }).deviceMemory);
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** `on`: the switch as shown. `playing`: on, and the device can take it. */
export function useDuelSetting() {
  return { on: useSyncExternalStore(subscribe, read, () => true), playing: useSyncExternalStore(subscribe, playable, () => false) };
}
