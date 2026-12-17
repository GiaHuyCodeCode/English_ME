export interface FeedEvent { studentName: string; heroId: string; kind: 'LEGENDARY' | 'STAR4'; at: string }
export interface FeedProfile { studentId: string; studentName: string; title: string | null; frame: 'none' | 'bronze' | 'silver' | 'gold' }
export interface GachaFeed { events: FeedEvent[]; profiles: FeedProfile[] }

/** Hero names stay in English. */
export function feedMessage(e: FeedEvent, heroName: string): string {
  return e.kind === 'LEGENDARY'
    ? `${e.studentName} vừa mở được ${heroName} — hero Legendary!`
    : `${e.studentName} vừa đưa ${heroName} lên Hình thái IV!`;
}

export function frameRing(frame: FeedProfile['frame']): string {
  switch (frame) {
    case 'gold': return 'ring-2 ring-[#ffd24a]';
    case 'silver': return 'ring-2 ring-[#c9d1d9]';
    case 'bronze': return 'ring-2 ring-[#c58b5a]';
    default: return '';
  }
}

export function profileByName(profiles: readonly FeedProfile[]): Map<string, FeedProfile> {
  return new Map(profiles.map((p) => [p.studentName, p]));
}

/** The next event worth showing: the first at or after `from` that is not the viewer's own. */
export function nextFeedItem(events: readonly FeedEvent[], viewer: string, from: number): FeedEvent | null {
  for (let i = 0; i < events.length; i++) {
    const e = events[(from + i) % events.length];
    if (e.studentName !== viewer) return e;
  }
  return null;
}
