'use client';

import { useEffect, useRef, useState } from 'react';
import { usePlayerHero } from '@/components/gacha/PlayerHero';
import { HeroSprite } from '@/components/gacha/HeroSprite';
import { drawHero3DToCanvas, is3DHeroId } from '@/lib/hero-3d/registry';
import { gesture, type Mood, type Side } from '@/lib/town/gestures';
import { SCENES, YOU, type SceneId } from '@/lib/town/scene';

/** Where the floor is under each hero, in percent of the picture (measured by scripts/town-scenes/build.mjs). */
const FLOOR: Record<Side, { left: number; top: number; height: number }> = {
  npc: { left: 59, top: 75, height: 60 },
  you: { left: 17, top: 91, height: 70 },
};
/** The share of a hero canvas above its feet. */
const FEET = 0.885;
const FRAME_MS = 1000 / 24;

function StageHero({ heroId, form, side, mood, frozen }: { heroId: string; form: number; side: Side; mood: Mood; frozen: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ mood, frozen });
  live.current = { mood, frozen };
  const [still, setStill] = useState(!is3DHeroId(heroId));
  const at = FLOOR[side];

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || !is3DHeroId(heroId)) return setStill(true);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let last = 0;
    let drawn: Mood | null = null;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const { mood: m, frozen: stop } = live.current;
      // A still hero is drawn once per mood: the microphone must not share the phone with the renderer.
      if (document.hidden || now - last < FRAME_MS || ((stop || calm) && drawn === m)) return;
      last = now;
      const g = gesture(stop || calm ? 'idle' : m, stop || calm ? 0 : now / 1000, side);
      const ok = drawHero3DToCanvas(ctx, {
        warriorId: heroId, form, pose: 'idle', time: now / 1000, useBake: false, noWeapon: true, hiRes: true,
        danceJoints: g.joints, mouthOpen: g.mouthOpen,
      });
      if (ok) drawn = m;
      else setStill(true);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [heroId, form, side, still]);

  const style = { left: `${at.left}%`, top: `${at.top}%`, height: `${at.height}%`, transform: `translate(-50%, -${FEET * 100}%)` };
  return (
    <div aria-hidden="true" className="pointer-events-none absolute aspect-[4/3]" style={style}>
      <span className="absolute left-1/2 h-[6%] w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-black/35 blur-[3px]" style={{ top: `${FEET * 100}%` }} />
      {still
        ? <span className="absolute inset-0 grid place-items-end justify-center pb-[8%]"><HeroSprite heroId={heroId} form={form} scale={1.6} label="" /></span>
        : <canvas ref={canvas} width={512} height={384} className="relative h-full w-full" />}
    </div>
  );
}

/** The place, the character the learner talks to, and the learner's own hero. Decoration: the words are outside it. */
export function SceneStage({ scene, speaker, mood = 'talk', frozen = false, bubble, fill = false, overlay }: {
  scene: SceneId;
  /** Whose mood `mood` is; the other one listens. */
  speaker: Side | null;
  mood?: Mood;
  frozen?: boolean;
  /** What is being said, shown over the speaker. */
  bubble?: React.ReactNode;
  /** Takes the room it is given, both ways, and keeps its shape: for a screen with the keyboard up. */
  fill?: boolean;
  /** Shown on the wall above the heads, so the picture never has to shrink for it. */
  overlay?: React.ReactNode;
}) {
  const player = usePlayerHero();
  const moodOf = (side: Side): Mood => (speaker === side ? mood : speaker ? 'listen' : 'idle');
  const { npc, npcName, label } = SCENES[scene];
  return (
    <figure
      className={fill ? 'grid h-full min-h-0 w-full place-items-center [container-type:size]' : 'mx-auto w-full max-w-3xl'}
      aria-label={`Cảnh ${label}, nói chuyện với ${npcName}`}>
      {/* On a phone the picture stays within a third of the screen, so the keyboard does not hide the box. */}
      <div className={`relative mx-auto aspect-video overflow-hidden rounded-lg border border-border ${fill ? 'w-[min(100cqw,calc(100cqh*16/9))]' : 'w-full max-w-[calc(33vh*16/9)] sm:max-w-none'}`}>
        <img src={`/town/${scene}-back.webp`} alt="" className="absolute inset-0 h-full w-full" />
        <StageHero heroId={npc} form={1} side="npc" mood={moodOf('npc')} frozen={frozen} />
        <img src={`/town/${scene}-front.webp`} alt="" className="pointer-events-none absolute inset-0 h-full w-full" />
        <StageHero heroId={player.hero.id} form={player.form} side="you" mood={moodOf('you')} frozen={frozen} />
        <span className="absolute right-2 top-2 rounded bg-black/65 px-2 py-0.5 text-xs font-semibold text-white">{npcName}</span>
        <span className="absolute left-2 top-2 rounded bg-black/65 px-2 py-0.5 text-xs font-semibold text-white">{YOU}</span>
        {overlay && <div className="absolute inset-x-1 top-1 max-h-[46%] overflow-y-auto" data-scroll>{overlay}</div>}
      </div>
      {bubble && (
        <figcaption className={`relative mt-2 rounded-lg border border-border bg-card p-3 text-center ${speaker === 'you' ? 'sm:mr-24' : speaker === 'npc' ? 'sm:ml-24' : ''}`}>
          <span className="block text-xs font-semibold text-muted-foreground">{speaker === 'you' ? YOU : speaker === 'npc' ? npcName : label}</span>
          {bubble}
        </figcaption>
      )}
    </figure>
  );
}
