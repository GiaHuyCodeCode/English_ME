export interface MusicTrack {
  id: string;
  title: string;
  /** File name inside public/music. */
  file: string;
  url: string;
  bpm: number;
  durationSec: number;
  credit: string;
}

const SAFE_FILE = /^[\w][\w .()-]*\.(mp3|ogg|m4a|wav)$/i;

/** Reads public/music/manifest.json, keeping only tracks that are complete and point inside the music folder. */
export function parseMusicManifest(raw: unknown): MusicTrack[] {
  const list = (raw as { tracks?: unknown } | null)?.tracks;
  if (!Array.isArray(list)) return [];
  const out: MusicTrack[] = [];
  for (const t of list as Array<Record<string, unknown>>) {
    if (!t || typeof t.id !== 'string' || !t.id || typeof t.title !== 'string' || typeof t.file !== 'string') continue;
    if (!SAFE_FILE.test(t.file)) continue;
    const bpm = Number(t.bpm);
    const durationSec = Number(t.durationSec);
    if (!(bpm >= 40 && bpm <= 240) || !(durationSec > 0)) continue;
    out.push({
      id: t.id, title: t.title, file: t.file, url: `/music/${encodeURIComponent(t.file).replace(/%20/g, ' ')}`,
      bpm, durationSec, credit: typeof t.credit === 'string' ? t.credit : '',
    });
  }
  return out;
}
