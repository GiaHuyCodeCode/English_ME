/**
 * One shared <audio> element for the room's song. Safari (and every browser on iPhone) only lets a page start sound
 * from inside a tap, and an element that was started by a tap may be played again later. The match music begins a
 * few seconds after the last tap (the countdown), so the element is "unlocked" by the first tap or key press on the
 * page and reused for the song. Safari on iPhone also ignores `volume`, so quiet means `muted` there.
 */
let element: HTMLAudioElement | null = null;
let clip: HTMLAudioElement | null = null;
let unlocked = false;
let listening = false;

/** A tenth of a second of silence, so unlocking never makes a sound. */
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

export function musicElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!element) {
    element = new Audio();
    element.preload = 'auto';
    element.setAttribute('playsinline', '');
  }
  return element;
}

/** The element spoken clips (pronunciation) play on; it is unlocked the same way as the song's. */
export function clipElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!clip) {
    clip = new Audio();
    clip.setAttribute('playsinline', '');
  }
  return clip;
}

/** Stands in for `new Audio(url)` so clips use the unlocked element instead of a fresh, blocked one. */
export function SharedClip(url: string): HTMLAudioElement {
  const el = clipElement() ?? new Audio();
  el.muted = false;
  el.src = url;
  return el;
}

function unlockOne(el: HTMLAudioElement | null): void {
  if (!el || el.getAttribute('src')) return;
  el.src = SILENCE;
  el.muted = true;
  void el.play().then(() => { el.pause(); el.muted = false; }).catch(() => { el.removeAttribute('src'); });
}

function unlock(): void {
  if (unlocked) return;
  unlocked = true;
  unlockOne(musicElement());
  unlockOne(clipElement());
}

/** Call once from the room page: the first tap, click or key press unlocks sound for the rest of the visit. */
export function armMusicUnlock(): void {
  if (typeof window === 'undefined' || listening) return;
  listening = true;
  for (const type of ['pointerdown', 'touchend', 'click', 'keydown'] as const) {
    window.addEventListener(type, unlock, { passive: true });
  }
}

/** `volume` that also works on iPhone, where it cannot be set: silence is expressed by muting the element. */
export function volumeTarget(el: HTMLAudioElement): { volume: number } {
  let level = 1;
  return {
    get volume() { return level; },
    set volume(v: number) {
      const next = Math.min(1, Math.max(0, v));
      // The fade timer writes 20 times a second: leave the media element alone while nothing changes.
      if (next === level && el.muted === next <= 0.001) return;
      level = next;
      el.muted = level <= 0.001;
      try { el.volume = level; } catch { /* read-only on iPhone */ }
    },
  };
}

/** Sets the song and starts it where a song that began at `startedAt` (Date.now() time) has got to, once the file knows its length (Safari ignores an earlier seek). */
export function startSong(el: HTMLAudioElement, url: string, startedAt: number): Promise<void> {
  el.loop = true;
  el.src = url;
  el.load();
  return new Promise((resolve) => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      // The song loops while the room is still going, so a late joiner lands where the loop has got to.
      const into = Math.max(0, (Date.now() - startedAt) / 1000);
      const at = Number.isFinite(el.duration) && el.duration > 0 ? into % el.duration : into;
      try { el.currentTime = at; } catch { /* not seekable yet */ }
      void el.play().catch(() => {
        // Blocked: try again at the next tap.
        const retry = () => { void el.play().catch(() => undefined); window.removeEventListener('pointerdown', retry); window.removeEventListener('touchend', retry); window.removeEventListener('keydown', retry); };
        window.addEventListener('pointerdown', retry, { once: true });
        window.addEventListener('touchend', retry, { once: true });
        window.addEventListener('keydown', retry, { once: true });
      });
      resolve();
    };
    if (el.readyState >= 1) go();
    else {
      el.addEventListener('loadedmetadata', go, { once: true });
      setTimeout(go, 3000);
    }
  });
}
