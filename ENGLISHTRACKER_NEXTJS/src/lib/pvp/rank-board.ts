export interface RankRow {
  id: string;
  name: string;
  score: number;
  /** 1-based position by score. */
  rank: number;
  self: boolean;
}

/**
 * The rows of the live rank list: the top `limit` players plus the viewer when they are further down. Equal scores keep
 * the order players joined in, so rows never swap places just because of a tie.
 */
export function rankBoard(
  players: { id: string; name: string }[],
  scores: Record<string, number>,
  selfId: string,
  limit = 3,
): RankRow[] {
  const all = players
    .map((p, order) => ({ ...p, order, score: scores[p.id] ?? 0 }))
    .sort((x, y) => y.score - x.score || x.order - y.order)
    .map((p, i): RankRow => ({ id: p.id, name: p.name, score: p.score, rank: i + 1, self: p.id === selfId }));
  const top = all.slice(0, limit);
  const me = all.find((r) => r.self);
  return me && !top.includes(me) ? [...top, me] : top;
}
