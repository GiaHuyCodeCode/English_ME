import { isOffline } from '../offline';

/** The one song of the offline games: the smallest file in public/music, values from its manifest. */
export const SOLO_SONG = { id: 'ateez-bad-color-coded-lyrics-han-rom-eng', bpm: 124, durationSec: 156 };

let warmed = false;

/** While online, asks for the song list and the offline song so the service worker stores them. */
export async function warmSoloAssets(): Promise<void> {
  if (warmed || isOffline() || typeof navigator === 'undefined' || !navigator.serviceWorker?.controller) return;
  warmed = true;
  try {
    for (const url of ['/music/manifest.json', `/music/${SOLO_SONG.id}.mp3`]) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(url);
      await res.arrayBuffer();
    }
  } catch {
    warmed = false;
  }
}
