export const GAP_SECONDS = 0.45;
export const MAX_SECONDS = 360;

const QUIET = 0.004;
const LEAD = 0.05;
/** Covers the small delay MP3 encoding adds. */
const TAIL = 0.15;

function speechRange(pcm: Float32Array): [number, number] {
  let from = 0;
  let to = pcm.length;
  while (from < to && Math.abs(pcm[from]) < QUIET) from++;
  while (to > from && Math.abs(pcm[to - 1]) < QUIET) to--;
  return [from, to];
}

/** Joins the sentences into one recording with an even pause between them, and notes where each one is. */
export function assembleClips(clips: Float32Array[], rate: number): { pcm: Float32Array; cues: { start: number; end: number }[] } {
  const gap = Math.round(GAP_SECONDS * rate);
  const lead = Math.round(LEAD * rate);
  const ranges = clips.map(speechRange);
  const length = ranges.reduce((n, [a, b]) => n + (b - a) + gap, gap);
  const pcm = new Float32Array(length);
  const cues: { start: number; end: number }[] = [];
  const round = (samples: number) => Math.round((samples / rate) * 1000) / 1000;
  let at = Math.round(gap / 2);
  clips.forEach((clip, i) => {
    const [from, to] = ranges[i];
    pcm.set(clip.subarray(from, to), at);
    const end = at + (to - from);
    cues.push({ start: round(at - lead), end: round(end + TAIL * rate) });
    at = end + gap;
  });
  return { pcm, cues };
}
