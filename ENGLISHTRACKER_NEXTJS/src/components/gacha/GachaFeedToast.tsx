'use client';

import { useEffect, useState } from 'react';
import { gachaApi } from '@/lib/gacha/api';
import { feedMessage, nextFeedItem, type FeedEvent } from '@/lib/gacha/feed-view';
import { heroEntry } from './HeroCard';
import { MascotBadge } from '@/components/ui/MascotBadge';

/** A line at a time about a classmate's Legendary pull or ★4 hero; rotates every 8 s and never shows the viewer's own. */
export function GachaFeedToast({ currentStudentName }: { currentStudentName: string }) {
  const [events, setEvents] = useState<FeedEvent[]>([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    let alive = true;
    gachaApi.feed().then((f) => { if (alive) setEvents(f.events); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (events.length <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % events.length), 8000);
    return () => clearInterval(t);
  }, [events.length]);

  const item = nextFeedItem(events, currentStudentName, idx);
  if (!item) return null;
  const name = heroEntry(item.heroId)?.name ?? item.heroId;
  return (
    <div role="status" className="fixed bottom-4 right-4 z-40 flex max-w-sm items-center gap-3 rounded-lg border border-border bg-card px-3 py-2 shadow-overlay">
      <MascotBadge name={item.studentName} size={28} />
      <p className="text-xs text-foreground">{feedMessage(item, name)}</p>
    </div>
  );
}
