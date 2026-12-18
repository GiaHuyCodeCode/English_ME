'use client';

import { useEffect, useRef, useState } from 'react';
import { gachaApi } from '@/lib/gacha/api';
import { feedKey, feedMessage, freshFeedEvents, type FeedEvent } from '@/lib/gacha/feed-view';
import { heroEntry } from './HeroCard';
import { MascotBadge } from '@/components/ui/MascotBadge';

const SEEN_KEY = 'gacha-feed-seen';
const SHOW_MS = 6000;
const GAP_MS = 20000;

function loadSeen(): Set<string> {
  try { return new Set<string>(JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]')); } catch { return new Set(); }
}
function saveSeen(keys: Set<string>) {
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(Array.from(keys).slice(-200))); } catch { /* storage full or blocked */ }
}

/**
 * A line at a time about a classmate's Legendary pull or form-IV hero (never the viewer's own). Each line shows for 6 s and
 * then disappears; the next one appears 20 s later. A pull is news for 15 minutes only, and once shown or closed with × it never returns.
 */
export function GachaFeedToast({ currentStudentName }: { currentStudentName: string }) {
  const [queue, setQueue] = useState<FeedEvent[]>([]);
  const [item, setItem] = useState<FeedEvent | null>(null);
  const shown = useRef(0);

  useEffect(() => {
    let alive = true;
    gachaApi.feed().then((f) => {
      if (!alive) return;
      // Never the viewer's own pull; only the last 15 minutes; nothing already shown or closed.
      setQueue(freshFeedEvents(f.events, Date.now(), loadSeen()).filter((e) => e.studentName !== currentStudentName));
    }).catch(() => {});
    return () => { alive = false; };
  }, [currentStudentName]);

  // Take the head of the queue, show it for 6 s, remember it as seen, then wait 20 s for the next.
  useEffect(() => {
    if (item || queue.length === 0) return;
    const timer = setTimeout(() => {
      const [head, ...rest] = queue;
      if (freshFeedEvents([head], Date.now(), loadSeen()).length === 0) { setQueue(rest); return; }
      const seen = loadSeen();
      seen.add(feedKey(head));
      saveSeen(seen);
      setQueue(rest);
      shown.current += 1;
      setItem(head);
    }, shown.current === 0 ? 0 : GAP_MS);
    return () => clearTimeout(timer);
  }, [queue, item]);

  useEffect(() => {
    if (!item) return;
    const hide = setTimeout(() => setItem(null), SHOW_MS);
    return () => clearTimeout(hide);
  }, [item]);

  if (!item) return null;
  const name = heroEntry(item.heroId)?.name ?? item.heroId;
  return (
    <div role="status" className="fixed bottom-4 right-4 z-40 flex max-w-sm items-center gap-2 rounded-lg border border-border bg-card py-2 pl-3 pr-1 shadow-overlay">
      <MascotBadge name={item.studentName} size={28} />
      <p className="text-xs text-foreground">{feedMessage(item, name)}</p>
      <button type="button" onClick={() => setItem(null)} aria-label="Đóng thông báo" className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-foreground/10 hover:text-foreground">×</button>
    </div>
  );
}
