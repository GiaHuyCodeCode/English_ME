/** A right word typed with a quarter of the window or less still left: close enough to feel it. */
export function isNearMiss(elapsedMs: number, windowMs: number): boolean {
  if (windowMs <= 0 || elapsedMs < 0 || elapsedMs > windowMs) return false;
  return windowMs - elapsedMs <= windowMs * 0.25;
}

/** Who the viewer passed and who passed the viewer between two readings of the positions. Ties and absent ids are ignored. */
export function detectOvertakes(
  prev: Record<string, number>,
  next: Record<string, number>,
  selfId: string,
): { passed: string[]; passedBy: string[] } {
  const out = { passed: [] as string[], passedBy: [] as string[] };
  if (prev[selfId] === undefined || next[selfId] === undefined) return out;
  for (const id of Object.keys(next)) {
    if (id === selfId || prev[id] === undefined) continue;
    if (prev[id] > prev[selfId] && next[selfId] > next[id]) out.passed.push(id);
    else if (prev[selfId] > prev[id] && next[id] > next[selfId]) out.passedBy.push(id);
  }
  return out;
}

/** The racer closest to the viewer along the track, with the distance rounded to whole metres. Null when alone. */
export function gapToNearest(positions: Record<string, number>, selfId: string): { id: string; meters: number } | null {
  const me = positions[selfId];
  if (me === undefined) return null;
  let best: { id: string; d: number } | null = null;
  for (const [id, pos] of Object.entries(positions)) {
    if (id === selfId) continue;
    const d = Math.abs(pos - me);
    if (best === null || d < best.d) best = { id, d };
  }
  return best ? { id: best.id, meters: Math.round(best.d) } : null;
}
