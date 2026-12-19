'use client';

import { ScaledStage } from './ScaledStage';
import { useEffect, useMemo, useRef, useState } from 'react';
import { drawHero3DToCanvas, is3DHeroId } from '@/lib/hero-3d/registry';
import { choreoJoints, choreographyFor } from '@/lib/hero-3d/choreography';
import { shameJoints } from '@/lib/hero-3d/dances-3d';
import { judgmentText, songTimeSec } from '@/lib/pvp/audition';
import type { PvpRoomPlayer } from '@/lib/pvp/protocol';
import type { PvpViewState } from '@/lib/pvp/reducer';
import { PVP_THEMES } from '@/lib/pvp/themes';
import { PvpAnswerPanel, type PlayClip } from './PvpAnswerPanel';
import styles from './AuditionStage.module.css';

const FRAME_MS = 1000 / 30;

function seedFor(code: string): number {
  let h = 7;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) | 0;
  return h;
}

function DancerCanvas({ player, draw }: { player: PvpRoomPlayer; draw: (ctx: CanvasRenderingContext2D, player: PvpRoomPlayer) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const playerRef = useRef(player);
  playerRef.current = player;
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx || !player.heroId) return;
    const id = player.heroId;
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < FRAME_MS) return;
      last = t;
      drawRef.current(ctx, playerRef.current);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [player.heroId]);
  return <canvas ref={ref} width={256} height={192} className={styles.dancer} aria-hidden="true" />;
}

export function AuditionStage({
  view,
  selfId,
  onAnswer,
  playClip,
  muted,
  onToggleMute,
}: {
  view: PvpViewState;
  selfId: string;
  onAnswer: (text: string) => void;
  playClip: PlayClip;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const room = view.room;
  const a = view.audition;
  const players = room?.players ?? [];
  const bpm = room?.song?.bpm ?? 100;
  const [now, setNow] = useState(() => Date.now());
  const [pops, setPops] = useState<Record<string, { text: string; judgment: string; key: number }>>({});
  const theme = PVP_THEMES.find((t) => t.id === room?.themeId) ?? PVP_THEMES[0];
  const choreo = useMemo(
    () => choreographyFor(seedFor(room?.code ?? ''), room?.song?.durationSec ?? 90, bpm),
    [room?.code, room?.song?.durationSec, bpm],
  );
  const songStartedAt = a?.songStartedAt ?? null;

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, []);

  const wrongKey = Object.keys(a?.wrong ?? {}).sort().join(',');
  useEffect(() => {
    const ids = wrongKey ? wrongKey.split(',') : [];
    if (ids.length === 0) return;
    setPops((cur) => {
      const next = { ...cur };
      for (const id of ids) if (!next[id] || next[id].judgment !== 'WRONG') next[id] = { text: 'Sai rồi', judgment: 'WRONG', key: -Date.now() };
      return next;
    });
  }, [wrongKey]);

  const newest = a?.feed[0];
  useEffect(() => {
    if (!newest) return;
    setPops((cur) => ({ ...cur, [newest.playerId]: { text: judgmentText(newest.judgment), judgment: newest.judgment, key: newest.seq } }));
    const id = newest.playerId;
    const seq = newest.seq;
    const t = setTimeout(() => setPops((cur) => (cur[id]?.key === seq ? Object.fromEntries(Object.entries(cur).filter(([k]) => k !== id)) : cur)), 1100);
    return () => clearTimeout(t);
  }, [newest?.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  const wrongRef = useRef<Record<string, true>>({});
  wrongRef.current = a?.wrong ?? {};
  const draw = (ctx: CanvasRenderingContext2D, player: PvpRoomPlayer) => {
    const heroId = player.heroId;
    if (!is3DHeroId(heroId)) return;
    const t = songTimeSec(songStartedAt, Date.now());
    drawHero3DToCanvas(ctx, {
      warriorId: heroId, form: 1, pose: 'idle', time: t, useBake: false, noWeapon: true,
      danceJoints: wrongRef.current[player.studentId] ? shameJoints(t) : choreoJoints(choreo, t, bpm),
    });
  };

  const q = view.question;
  const mine = a?.scores[selfId] ?? 0;
  const myCombo = a?.combos[selfId] ?? 0;
  const ranked = [...players].sort((x, y) => (a?.scores[y.studentId] ?? 0) - (a?.scores[x.studentId] ?? 0));
  const locked = now < view.lockUntil;
  const total = a?.rounds ?? 0;

  return (
    <div className="grid gap-3 text-white lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)] lg:items-start lg:gap-x-6">
      <div className="lg:row-span-3"><ScaledStage baseWidth={640} baseHeight={340}>
      <div className={styles.stage} style={{ ['--beat' as string]: `${Math.round(60000 / bpm)}ms` }}>
        <ol className={styles.chip} aria-label="Điểm từng người">
          {ranked.map((p) => (
            <li key={p.studentId} className={p.studentId === selfId ? styles.self : ''}>
              <span className={styles.chipName}>{p.name}</span>
              <b>{a?.scores[p.studentId] ?? 0}</b>
              {p.studentId === selfId && myCombo > 1 ? <i> x{myCombo}</i> : null}
            </li>
          ))}
        </ol>
        <div className={styles.curtainL} aria-hidden="true" />
        <div className={styles.curtainR} aria-hidden="true" />
        <div className={styles.truss} aria-hidden="true" />
        <div className={styles.lights} aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => <span key={i} className={styles.lamp} />)}
        </div>
        <div className={styles.screen} aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => <span key={i} className={styles.eq} />)}
        </div>
        <div className={`${styles.speaker} ${styles.speakerL}`} aria-hidden="true"><i /><i /></div>
        <div className={`${styles.speaker} ${styles.speakerR}`} aria-hidden="true"><i /><i /></div>
        <div className={styles.floor} aria-hidden="true" />
        <div className={styles.row}>
          {players.map((p, i) => {
            const pop = pops[p.studentId];
            return (
              <div key={p.studentId} className={`${styles.cell} ${i % 2 === 1 ? styles.back : ''}`}>
                <div className={styles.pop} aria-live="polite">
                  {pop && (
                    <span key={pop.key} className={`${styles.badge} ${pop.judgment === 'PERFECT' ? styles.perfect : pop.judgment === 'GOOD' ? styles.good : styles.oops}`}>
                      {pop.text}
                    </span>
                  )}
                </div>
                <DancerCanvas player={p} draw={draw} />
                <p className={`${styles.name} ${p.studentId === selfId ? styles.self : ''}`}>{p.name}</p>
              </div>
            );
          })}
        </div>
      </div>
      </ScaledStage></div>

      <div className="flex items-center justify-between gap-2 text-sm lg:col-start-2 lg:row-start-2">
        <p className="font-bold">{q ? `Từ ${q.index}/${total}` : 'Chuẩn bị…'}</p>
        <button type="button" onClick={onToggleMute} aria-pressed={muted} className="min-h-[44px] rounded-md border border-white/40 px-3 text-sm font-bold">
          {muted ? 'Bật nhạc' : 'Tắt nhạc'}
        </button>
      </div>

      <div className="lg:col-start-2 lg:row-start-1"><PvpAnswerPanel question={q} locked={locked} onAnswer={onAnswer} playClip={playClip} now={now} /></div>

      {a?.lastRound && !q && <p className="text-center text-sm opacity-90 lg:col-start-2">Đáp án vừa rồi: <b>{a.lastRound.answer}</b></p>}
    </div>
  );
}
