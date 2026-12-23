/** What a hero does on the ranking screen: places one and two dance to the song, everyone below shakes their head. */
export function resultMood(place: number): 'dance' | 'shame' {
  return place <= 2 ? 'dance' : 'shame';
}

/**
 * Splits the ranking into the three podium blocks, left to right (second, first, third), and everyone below them.
 * Seats go by order rather than by place, because tied players share a place and must all still be shown.
 */
export function podiumSeats<T extends { place: number }>(ranking: T[]): { podium: Array<T | null>; rest: T[] } {
  const sorted = [...ranking].sort((a, b) => a.place - b.place);
  return { podium: [1, 0, 2].map((i) => sorted[i] ?? null), rest: sorted.slice(3) };
}
