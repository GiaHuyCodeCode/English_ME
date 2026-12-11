import { isOffline } from './offline';

const MAX_WARM_PAGES = 30;
const warmed = new Set<string>();

/**
 * While online, asks the service worker to store these pages (and the scripts they need) so they open offline.
 * Next.js link clicks never fetch full pages, so without this only reloaded pages would be cached.
 */
export async function warmOfflinePractice(hrefs: string[]): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return;
  const todo = hrefs.filter((h) => h.startsWith('/') && !warmed.has(h)).slice(0, MAX_WARM_PAGES);
  for (const href of todo) {
    if (isOffline()) return;
    warmed.add(href);
    try {
      await fetch(href, { headers: { 'x-et-warm': '1' }, credentials: 'same-origin' });
    } catch {
      warmed.delete(href);
    }
  }
}
