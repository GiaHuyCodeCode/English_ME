'use client';

import { HeroSprite } from '@/components/gacha/HeroSprite';
import type { AuditionStanding } from '@/lib/pvp/protocol';

const HEIGHT: Record<number, string> = { 1: 'h-24', 2: 'h-[72px]', 3: 'h-14' };

/** The top three of a race standing on blocks, the winner in the middle. Fewer than three just leaves the sides empty. */
export function RacePodium({ ranking, heroes, selfId }: { ranking: AuditionStanding[]; heroes: Record<string, string | null>; selfId: string }) {
  const top = ranking.filter((r) => r.place >= 1 && r.place <= 3).sort((a, b) => a.place - b.place);
  const order = [2, 1, 3].map((place) => top.find((r) => r.place === place) ?? null);
  return (
    <ol className="mx-auto grid w-full max-w-md grid-cols-3 items-end gap-2" aria-label="Bục vinh danh">
      {order.map((r, i) => (
        <li key={r?.playerId ?? `empty${i}`} className="grid min-w-0 justify-items-center gap-1">
          {r && (
            <>
              <span className="grid h-16 place-items-end">
                {heroes[r.playerId] ? <HeroSprite heroId={heroes[r.playerId] as string} form={1} scale={1.4} label="" /> : null}
              </span>
              <span className={`max-w-full truncate text-xs font-bold ${r.playerId === selfId ? 'underline underline-offset-2' : ''}`}>{r.name}</span>
            </>
          )}
          <span className={`grid w-full place-items-center rounded-t-md text-xl font-black tabular-nums ${r ? HEIGHT[r.place] : 'h-0'} ${r?.place === 1 ? 'bg-[#f0b429] text-[#10131f]' : 'bg-white/20'}`}>
            {r?.place}
          </span>
        </li>
      ))}
    </ol>
  );
}
