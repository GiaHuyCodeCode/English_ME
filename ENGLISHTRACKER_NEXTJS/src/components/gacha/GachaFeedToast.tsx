'use client';

import { useEffect, useState } from 'react';
import { gachaApi } from '@/lib/gacha/api';
import { feedMessage, nextFeedItem, type FeedEvent } from '@/lib/gacha/feed-view';
import { heroEntry } from './HeroCard';
import { MascotBadge } from '@/components/ui/MascotBadge';

const SHOW_MS = 6000;
const GAP_MS = 20000;

/**
 * A line at a time about a classmate's Legendary pull or form-IV hero (never the viewer's own). Each line shows for 6 s and
 * then disappears; the next one appears 20 s later. With a single event it shows once.
 */
export function GachaFeedToast({ currentStudentName }: { currentStudentName: string }) {
  const [events, setEvents] = useState<FeedEvent[]>([]);
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let alive = true;
    gachaApi.feed().then((f) => { if (alive) setEvents(f.events); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (events.length === 0) return;
    let hide: ReturnType<typeof setTimeout> | undefined;
    let next: ReturnType<typeof setTimeout> | undefined;
    const show = () => {
      setVisible(true);
      hide = setTimeout(() => setVisible(false), SHOW_MS);
      if (events.length > 1) {
        next = setTimeout(() => { setIdx((i) => (i + 1) % events.length); show(); }, GAP_MS);
      }
    };
    show();
    return () => { clearTimeout(hide); clearTimeout(next); };
  }, [events]);

  const item = nextFeedItem(events, currentStudentName, idx);
  if (!item || !visible) return null;
  const name = heroEntry(item.heroId)?.name ?? item.heroId;
  return (
    <div role="status" className="fixed bottom-4 right-4 z-40 flex max-w-sm items-center gap-2 rounded-lg border border-border bg-card py-2 pl-3 pr-1 shadow-overlay">
      <MascotBadge name={item.studentName} size={28} />
      <p className="text-xs text-foreground">{feedMessage(item, name)}</p>
      <button type="button" onClick={() => setVisible(false)} aria-label="Đóng thông báo" className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-foreground/10 hover:text-foreground">×</button>
    </div>
  );
}
