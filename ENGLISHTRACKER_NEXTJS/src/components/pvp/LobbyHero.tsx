'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { HeroSprite } from '@/components/gacha/HeroSprite';
import { choreoJoints, choreographyFor } from '@/lib/hero-3d/choreography';
import { drawHero3DToCanvas, is3DHeroId } from '@/lib/hero-3d/registry';
import { DancerCanvas } from './DancerCanvas';

/** The routine is this long, then starts over. */
const ROUTINE_SEC = 180;

/** A hero dancing in the waiting room, to the tempo of the room's song; each seat has a routine of its own. */
export function LobbyHero({ heroId, seat, bpm }: { heroId: string; seat: number; bpm: number }) {
  const choreo = useMemo(() => choreographyFor(seat * 7919 + 13, ROUTINE_SEC, bpm), [seat, bpm]);
  const startedAt = useRef(Date.now());
  const [still, setStill] = useState(false);
  useEffect(() => { setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  if (still) return <HeroSprite heroId={heroId} form={1} scale={1.5} label="" />;
  const draw = (ctx: CanvasRenderingContext2D) => {
    if (!is3DHeroId(heroId)) return;
    const t = (Date.now() - startedAt.current) / 1000;
    drawHero3DToCanvas(ctx, {
      warriorId: heroId, form: 1, pose: 'idle', time: t, useBake: false, noWeapon: true,
      danceJoints: choreoJoints(choreo, t % ROUTINE_SEC, bpm),
    });
  };
  return <DancerCanvas player={{ heroId }} draw={draw} className="block aspect-[4/3] h-full w-auto" />;
}
