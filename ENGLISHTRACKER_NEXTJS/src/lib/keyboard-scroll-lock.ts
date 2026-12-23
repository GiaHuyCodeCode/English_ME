/**
 * Holds the page still while the battle cockpit is pinned above the on-screen keyboard. `overflow: hidden` alone does
 * not stop iOS from dragging the page with a finger while the keyboard is up, so swipes are cancelled too, except
 * inside a panel that really has something to scroll. A pinch is left alone. Returns the undo.
 */
export function lockPageScroll(doc: Document, scrollable: () => Element | null) {
  const html = doc.documentElement;
  const before = { overflow: html.style.overflow, overscroll: html.style.overscrollBehavior, body: doc.body.style.overflow };
  html.style.overflow = 'hidden';
  html.style.overscrollBehavior = 'none';
  doc.body.style.overflow = 'hidden';
  const block = (event: TouchEvent) => {
    if (event.touches.length > 1 || !event.cancelable) return;
    const panel = scrollable();
    if (panel && panel.scrollHeight > panel.clientHeight && panel.contains(event.target as Node)) return;
    event.preventDefault();
  };
  doc.addEventListener('touchmove', block, { passive: false });
  return () => {
    doc.removeEventListener('touchmove', block);
    html.style.overflow = before.overflow;
    html.style.overscrollBehavior = before.overscroll;
    doc.body.style.overflow = before.body;
  };
}
