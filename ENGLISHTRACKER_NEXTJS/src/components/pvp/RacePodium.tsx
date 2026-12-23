'use client';

import { useMemo, useRef } from 'react';
import { touchFirstNow } from '@/components/exercises/vocabulary-blocks/device-tier';
import { loopFrame } from '@/lib/pvp/race-hero-frames';
import { choreoJoints, choreographyFor } from '@/lib/hero-3d/choreography';
import { shameJoints } from '@/lib/hero-3d/dances-3d';
import { drawHero3DToCanvas, is3DHeroId } from '@/lib/hero-3d/registry';
import { songTimeSec } from '@/lib/pvp/audition';
import type { AuditionStanding } from '@/lib/pvp/protocol';
import { podiumSeats, resultMood } from '@/lib/pvp/result-show';
import { DancerCanvas } from './DancerCanvas';

const HEIGHT: Record<number, string> = { 1: 'h-24', 2: 'h-[72px]', 3: 'h-14' };

/** A phone paints one loop of each pose and replays it: 8 beats of the dance, one head shake. */
const DANCE_SLOTS = 16;
const SHAKE_SEC = 1 / 2.2;
const SHAKE_SLOTS = 4;
const PHONE_GAP_MS = 120;

export interface PodiumShow {
  heroes: Record<string, string | null>;
  /** The song the heroes dance to: when it began (Date.now() time), its tempo and its length before it loops. */
  startedAt: number;
  bpm: number;
  durationSec: number;
  seed: number;
}

/**
 * The top three standing on blocks, the winner in the middle, and everyone else in a row below. The first two places
 * dance to the song that is still playing; the others shake their heads.
 */
export function RacePodium({ ranking, selfId, heroes, startedAt, bpm, durationSec, seed }: PodiumShow & { ranking: AuditionStanding[]; selfId: string }) {
  const { podium, rest } = podiumSeats(ranking);
  const choreo = useMemo(() => choreographyFor(seed, durationSec, bpm), [seed, durationSec, bpm]);

  // Phones: the poses already painted, the one each canvas shows, and when the last one was painted.
  const painted = useRef(new Map<string, HTMLCanvasElement>());
  const shown = useRef(new WeakMap<CanvasRenderingContext2D, HTMLCanvasElement>());
  const paintedAt = useRef(0);

  const paint = (ctx: CanvasRenderingContext2D, heroId: string, dances: boolean, t: number) => {
    drawHero3DToCanvas(ctx, {
      warriorId: heroId, form: 1, pose: 'idle', time: t, useBake: false, noWeapon: true,
      // The routine starts over with the song each time it loops.
      danceJoints: dances ? choreoJoints(choreo, t % durationSec, bpm) : shameJoints(t),
    });
  };

  const draw = (ctx: CanvasRenderingContext2D, { heroId, place }: { heroId: string | null; place: number }) => {
    if (!is3DHeroId(heroId)) return;
    const t = songTimeSec(startedAt, Date.now());
    const dances = resultMood(place) === 'dance';
    if (!touchFirstNow()) { paint(ctx, heroId, dances, t); return; }
    const f = dances ? loopFrame(t, (8 * 60) / bpm, DANCE_SLOTS) : loopFrame(t, SHAKE_SEC, SHAKE_SLOTS);
    const key = `${heroId}:${dances}:${f.slot}`;
    let pose = painted.current.get(key);
    if (!pose) {
      const wall = performance.now();
      if (wall - paintedAt.current < PHONE_GAP_MS) return;
      paintedAt.current = wall;
      pose = document.createElement('canvas');
      pose.width = 192; pose.height = 144;
      const pctx = pose.getContext('2d');
      if (!pctx) return;
      paint(pctx, heroId, dances, f.time);
      painted.current.set(key, pose);
    }
    if (shown.current.get(ctx) === pose) return;
    shown.current.set(ctx, pose);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.drawImage(pose, 0, 0, ctx.canvas.width, ctx.canvas.height);
  };
  const hero = (r: AuditionStanding) => (
    <>
      <DancerCanvas player={{ heroId: heroes[r.playerId] ?? null, place: r.place }} draw={draw} className="block aspect-[4/3] h-auto w-full" />
      <span className={`max-w-full truncate text-xs font-bold ${r.playerId === selfId ? 'underline underline-offset-2' : ''}`}>{r.name}</span>
    </>
  );

  return (
    <div className="mx-auto grid w-full max-w-md gap-3">
      <ol className="grid grid-cols-3 items-end gap-2" aria-label="Bục vinh danh">
        {podium.map((r, i) => (
          <li key={r?.playerId ?? `empty${i}`} className="grid min-w-0 justify-items-center gap-1">
            {r && hero(r)}
            <span className={`grid w-full place-items-center rounded-t-md text-xl font-black tabular-nums ${r ? HEIGHT[r.place] : 'h-0'} ${r?.place === 1 ? 'bg-[#f0b429] text-[#10131f]' : 'bg-white/20'}`}>
              {r?.place}
            </span>
          </li>
        ))}
      </ol>
      {rest.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-2" aria-label="Các hạng còn lại">
          {rest.map((r) => <li key={r.playerId} className="grid w-24 min-w-0 justify-items-center gap-1">{hero(r)}</li>)}
        </ul>
      )}
    </div>
  );
}
