'use client';

import { useEffect } from 'react';

let locks = 0;
let savedY = 0;
const saved: Partial<Record<'position' | 'top' | 'left' | 'right' | 'width' | 'overflow', string>> = {};

function lock() {
  if (locks++ > 0) return;
  const b = document.body;
  savedY = window.scrollY;
  Object.assign(saved, { position: b.style.position, top: b.style.top, left: b.style.left, right: b.style.right, width: b.style.width, overflow: b.style.overflow });
  // `overflow: hidden` alone does not stop the page behind from scrolling in iOS Safari; pinning the body does.
  b.style.position = 'fixed';
  b.style.top = `-${savedY}px`;
  b.style.left = '0';
  b.style.right = '0';
  b.style.width = '100%';
  b.style.overflow = 'hidden';
}

function unlock() {
  if (--locks > 0) return;
  locks = 0;
  const b = document.body;
  b.style.position = saved.position ?? '';
  b.style.top = saved.top ?? '';
  b.style.left = saved.left ?? '';
  b.style.right = saved.right ?? '';
  b.style.width = saved.width ?? '';
  b.style.overflow = saved.overflow ?? '';
  window.scrollTo(0, savedY);
}

/** While `active`, the page behind a modal cannot be scrolled (counted, so stacked modals are fine). */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    lock();
    return unlock;
  }, [active]);
}
