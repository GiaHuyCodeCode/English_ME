/**
 * Keeps background music out of the way of listening questions: while any spoken clip plays the music fades to a
 * low level (or silence) and it fades back once every clip has ended. The element is anything with a `volume`.
 */
export interface VolumeTarget { volume: number }

export interface MusicDirectorOptions {
  base?: number;
  ducked?: number;
  /** Time a full 0→1 sweep takes; shorter moves take proportionally less. */
  fadeMsPerFullScale?: number;
}

export interface MusicDirector {
  beginVoice(id: string): void;
  endVoice(id: string): void;
  setMuted(muted: boolean): void;
  targetVolume(): number;
  /** Advance the fade by `dtMs`; call it from a timer or animation frame. */
  tick(dtMs: number): void;
}

export function createMusicDirector(audio: VolumeTarget, opts: MusicDirectorOptions = {}): MusicDirector {
  const base = opts.base ?? 0.6;
  const ducked = opts.ducked ?? 0;
  const sweep = opts.fadeMsPerFullScale ?? 350;
  const voices = new Set<string>();
  let muted = false;

  const target = () => (muted ? 0 : voices.size > 0 ? Math.min(ducked, base) : base);
  audio.volume = target();

  return {
    beginVoice: (id) => { voices.add(id); },
    endVoice: (id) => { voices.delete(id); },
    setMuted: (m) => { muted = m; },
    targetVolume: target,
    tick(dtMs) {
      const goal = target();
      const step = Math.max(0, dtMs) / sweep;
      const diff = goal - audio.volume;
      audio.volume = Math.abs(diff) <= step ? goal : audio.volume + Math.sign(diff) * step;
    },
  };
}

interface ClipLike {
  addEventListener(name: string, fn: () => void): void;
  play(): Promise<unknown>;
}

/** Plays a spoken clip and ducks the music for exactly as long as it is audible; failures release the duck. */
export async function playVoiceClip(
  director: MusicDirector,
  id: string,
  url: string,
  Clip: new (url: string) => ClipLike = Audio as unknown as new (url: string) => ClipLike,
): Promise<void> {
  const clip = new Clip(url);
  const release = () => director.endVoice(id);
  director.beginVoice(id);
  clip.addEventListener('ended', release);
  clip.addEventListener('error', release);
  clip.addEventListener('pause', release);
  try {
    await clip.play();
  } catch {
    release();
  }
}
