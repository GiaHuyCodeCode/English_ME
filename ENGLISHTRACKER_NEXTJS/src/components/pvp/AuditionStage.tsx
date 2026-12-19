'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { drawHero3DToCanvas, is3DHeroId } from '@/lib/hero-3d/registry';
import { choreoJoints, choreographyFor } from '@/lib/hero-3d/choreography';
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

function DancerCanvas({ player, draw }: { player: PvpRoomPlayer; draw: (ctx: CanvasRenderingContext2D, heroId: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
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
      drawRef.current(ctx, id);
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

  const newest = a?.feed[0];
  useEffect(() => {
    if (!newest) return;
    setPops((cur) => ({ ...cur, [newest.playerId]: { text: judgmentText(newest.judgment), judgment: newest.judgment, key: newest.seq } }));
    const id = newest.playerId;
    const seq = newest.seq;
    const t = setTimeout(() => setPops((cur) => (cur[id]?.key === seq ? Object.fromEntries(Object.entries(cur).filter(([k]) => k !== id)) : cur)), 1100);
    return () => clearTimeout(t);
  }, [newest?.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  const draw = (ctx: CanvasRenderingContext2D, heroId: string) => {
    if (!is3DHeroId(heroId)) return;
    const t = songTimeSec(songStartedAt, Date.now());
    drawHero3DToCanvas(ctx, {
      warriorId: heroId, form: 1, pose: 'idle', time: t, useBake: false,
      danceJoints: choreoJoints(choreo, t, bpm),
    });
  };

  const q = view.question;
  const mine = a?.scores[selfId] ?? 0;
  const myCombo = a?.combos[selfId] ?? 0;
  const ranking = [...players].sort((x, y) => (a?.scores[y.studentId] ?? 0) - (a?.scores[x.studentId] ?? 0));
  const locked = now < view.lockUntil;
  const total = a?.rounds ?? 0;

  return (
    <div className="grid gap-3 text-white">
      <div className={styles.stage} style={{ background: theme.css }}>
        <div className={styles.row}>
          {players.map((p) => (
            <div key={p.studentId} className={styles.cell}>
              <div className={styles.pop} aria-live="polite">
                {pops[p.studentId] && (
                  <span key={pops[p.studentId].key} className={`${styles.badge} ${pops[p.studentId].judgment === 'PERFECT' ? styles.perfect : styles.good}`}>
                    {pops[p.studentId].text}
                  </span>
                )}
              </div>
              <DancerCanvas player={p} draw={draw} />
              <p className={`${styles.name} ${p.studentId === selfId ? styles.self : ''}`}>{p.name}</p>
              <p className={styles.score}>{a?.scores[p.studentId] ?? 0}</p>
            </div>
          ))}
        </div>
        <div className={styles.floor} aria-hidden="true" />
      </div>

      <div className="flex items-center justify-between gap-2 text-sm">
        <p className="font-bold">{q ? `Từ ${q.index}/${total}` : 'Chuẩn bị…'}</p>
        <p className="tabular-nums">Điểm {mine}{myCombo > 1 ? ` · Combo ${myCombo}` : ''}</p>
        <button type="button" onClick={onToggleMute} aria-pressed={muted} className="min-h-[44px] rounded-md border border-white/40 px-3 text-sm font-bold">
          {muted ? 'Bật nhạc' : 'Tắt nhạc'}
        </button>
      </div>

      <PvpAnswerPanel question={q} locked={locked} onAnswer={onAnswer} playClip={playClip} now={now} />

      {a?.lastRound && !q && <p className="text-center text-sm opacity-90">Đáp án vừa rồi: <b>{a.lastRound.answer}</b></p>}

      <ol className="grid gap-1" aria-label="Bảng điểm">
        {ranking.map((p, i) => (
          <li key={p.studentId} className="flex items-center justify-between rounded-md bg-black/30 px-3 py-2 text-sm">
            <span className="truncate"><span className="mr-2 tabular-nums opacity-70">{i + 1}</span>{p.name}{p.studentId === selfId ? ' (em)' : ''}</span>
            <span className="font-bold tabular-nums">{a?.scores[p.studentId] ?? 0}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
