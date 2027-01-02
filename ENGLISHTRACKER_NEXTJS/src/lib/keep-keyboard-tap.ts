import type { MouseEvent, PointerEvent, RefObject, TouchEvent } from 'react';

/**
 * Props for a button that must not close the on-screen keyboard (Gợi ý, Kiểm tra). On iOS a tap on a button
 * blurs the input and the keyboard drops; cancelling the touch's default keeps the focus where it is, and the
 * action runs straight from the touch instead of from the (now suppressed) click.
 */
export function keepKeyboardTap(
  inputRef: RefObject<HTMLElement | null>,
  tapStart: { current: { x: number; y: number } | null },
  action: () => void,
) {
  const typing = () => document.activeElement === inputRef.current;
  return {
    onTouchStart: (event: TouchEvent<HTMLButtonElement>) => {
      const touch = event.touches[0];
      tapStart.current = touch && typing() ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchEnd: (event: TouchEvent<HTMLButtonElement>) => {
      const start = tapStart.current;
      tapStart.current = null;
      const touch = event.changedTouches[0];
      if (!start || !touch || event.currentTarget.disabled || !typing()) return;
      if (Math.abs(touch.clientX - start.x) > 10 || Math.abs(touch.clientY - start.y) > 10) return;
      event.preventDefault();
      action();
    },
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (typing()) event.preventDefault();
    },
    onMouseDown: (event: MouseEvent<HTMLButtonElement>) => {
      if (typing()) event.preventDefault();
    },
    onClick: action,
  };
}
