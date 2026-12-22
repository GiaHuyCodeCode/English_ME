'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { playVictorySfx } from '@/lib/game-sfx';
import type { AuditionStanding } from '@/lib/pvp/protocol';
import { RacePodium } from './RacePodium';

/** `showScore` is off for a race: it is ranked by who got home first, so points beside the places would only confuse. */
export function AuditionResult({ ranking, selfId, showScore = true, heroes }: { ranking: AuditionStanding[]; selfId: string; showScore?: boolean; heroes?: Record<string, string | null> }) {
  const mine = ranking.find((r) => r.playerId === selfId);
  useEffect(() => { if (mine?.place === 1) playVictorySfx(); }, [mine?.place]);
  return (
    <section className="grid gap-4 rounded-xl bg-black/50 p-5 text-white" aria-live="polite">
      <h1 className="text-center text-2xl font-black">
        {mine ? (mine.place === 1 ? 'Em đứng nhất!' : `Em về hạng ${mine.place}`) : 'Kết thúc bài hát'}
      </h1>
      {heroes && <RacePodium ranking={ranking} heroes={heroes} selfId={selfId} />}
      <ol className="grid gap-2">
        {ranking.map((r) => (
          <li key={r.playerId} className={`grid grid-cols-[28px_1fr_auto] items-center gap-2 rounded-md px-3 py-2 ${r.playerId === selfId ? 'bg-white/20' : 'bg-white/10'}`}>
            <span className="text-lg font-black tabular-nums">{r.place}</span>
            <span className="min-w-0">
              <span className="block truncate font-bold">{r.name}</span>
              <span className="block text-xs opacity-80">Perfect {r.perfects} · Good {r.goods} · Miss {r.misses}</span>
            </span>
            {showScore && <span className="text-lg font-black tabular-nums">{r.score}</span>}
          </li>
        ))}
      </ol>
      <Link href="/student/pvp" className="tower-cta inline-flex min-h-[48px] items-center justify-center rounded-md border px-6 font-bold">
        Về sảnh
      </Link>
    </section>
  );
}
