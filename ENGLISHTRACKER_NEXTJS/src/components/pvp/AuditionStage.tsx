'use client';

import { Volume2, VolumeX } from 'lucide-react';
import { ScaledStage } from './ScaledStage';
import { useEffect, useMemo, useRef, useState } from 'react';
import { drawHero3DToCanvas, is3DHeroId } from '@/lib/hero-3d/registry';
import { choreoJoints, choreographyFor, travelAt } from '@/lib/hero-3d/choreography';
import { shameJoints } from '@/lib/hero-3d/dances-3d';
import { judgmentText, songTimeSec } from '@/lib/pvp/audition';
import { formationSlots } from '@/lib/pvp/formation';
import { rankBoard } from '@/lib/pvp/rank-board';
import { playGood, playMiss, playPerfect } from '@/lib/pvp/answer-sfx';
import type { PvpRoomPlayer } from '@/lib/pvp/protocol';
import type { PvpViewState } from '@/lib/pvp/reducer';
import { PVP_THEMES } from '@/lib/pvp/themes';
import { PvpAnswerPanel, type PlayClip } from './PvpAnswerPanel';
import { RankBoard } from './RankBoard';
import { StageDecor } from './StageDecor';
import styles from './AuditionStage.module.css';

const FRAME_MS = 1000 / 30;

function seedFor(code: string): number {
  let h = 7;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) | 0;
  return h;
}

function DancerCanvas({ player, draw, travel }: { player: PvpRoomPlayer; draw: (ctx: CanvasRenderingContext2D, player: PvpRoomPlayer) => void; travel: (el: HTMLCanvasElement, player: PvpRoomPlayer) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const playerRef = useRef(player);
  playerRef.current = player;
  const travelRef = useRef(travel);
  travelRef.current = travel;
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
      if (ref.current) travelRef.current(ref.current, playerRef.current);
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

  // The viewer hears their own result: a chime on PERFECT, a buzz on a MISS or a wrong word.
  useEffect(() => {
    if (!newest || newest.playerId !== selfId || muted) return;
    if (newest.judgment === 'PERFECT') playPerfect(newest.combo); else if (newest.judgment === 'GOOD') playGood(); else playMiss();
  }, [newest?.seq]); // eslint-disable-line react-hooks/exhaustive-deps
  const [mine, setMine] = useState<{ q: string | undefined; j: 'PERFECT' | 'GOOD' | 'MISS' } | null>(null);
  useEffect(() => {
    if (newest && newest.playerId === selfId) setMine({ q: view.question?.questionId, j: newest.judgment });
  }, [newest?.seq]); // eslint-disable-line react-hooks/exhaustive-deps
  const selfWrong = a?.wrong[selfId] === true;
  useEffect(() => { if (selfWrong && !muted) playMiss(); }, [selfWrong]); // eslint-disable-line react-hooks/exhaustive-deps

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

  // The dance carries each hero across the stage; a hero who is sulking after a wrong word or a Miss stays put.
  const travel = (el: HTMLCanvasElement, player: PvpRoomPlayer) => {
    const still = wrongRef.current[player.studentId] || (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const t = still ? { x: 0, y: 0 } : travelAt(choreo, songTimeSec(songStartedAt, Date.now()), bpm);
    // A crowded V has less room to sweep sideways.
    const room = players.length >= 5 ? 0.6 : players.length >= 3 ? 0.85 : 1;
    const cell = el.parentElement;
    if (cell) cell.style.translate = `${t.x * room}cqw ${t.y}cqw`;
  };

  const q = view.question;
  const myCombo = a?.combos[selfId] ?? 0;
  const board = rankBoard(players.map((p) => ({ id: p.studentId, name: p.name })), a?.scores ?? {}, selfId);
  const rankOf = new Map(rankBoard(players.map((p) => ({ id: p.studentId, name: p.name })), a?.scores ?? {}, selfId, players.length).map((r) => [r.id, r.rank]));
  const slots = formationSlots(players.length);
  const locked = now < view.lockUntil;
  const total = a?.rounds ?? 0;
  const zone = a?.zone ?? { from: 63, to: 78, marker: 5 };

  return (
    <div className="mx-auto grid w-full max-w-[1200px] gap-3 text-white">
      <div className="mx-auto w-full lg:max-w-[max(640px,calc((100vh-420px)*1.88))]"><ScaledStage baseWidth={640} baseHeight={340}>
        <div className={styles.stage} style={{ ['--beat' as string]: `${Math.round(60000 / bpm)}ms` }}>
          <StageDecor theme={theme.id} />
          <div className={styles.board}>
            <RankBoard rows={board} />
            {myCombo > 1 && <p className={styles.combo}>Combo x{myCombo}</p>}
          </div>
          {players.map((p) => {
            const rank = rankOf.get(p.studentId) ?? players.length;
            const slot = slots.find((x) => x.rank === rank) ?? slots[0];
            const pop = pops[p.studentId];
            const self = p.studentId === selfId;
            return (
              <div
                key={p.studentId}
                className={styles.spot}
                style={{ ['--dx' as string]: slot.dx, ['--depth' as string]: slot.depth, zIndex: 10 - slot.depth }}
              >
                {rank === 1 && <i className={styles.pedestal} />}
                <div className={styles.cell}>
                  {rank === 1 && <svg className={styles.crown} viewBox="0 0 24 14" aria-hidden="true"><path d="M1 13 L3 3 L8 8 L12 1 L16 8 L21 3 L23 13 Z" fill="#fbbf24" stroke="#1a1330" strokeWidth="1.2" strokeLinejoin="round" /></svg>}
                  <div className={styles.pop} aria-live="polite">
                    {pop && pop.judgment !== 'PERFECT' && (
                      <span key={pop.key} className={`${styles.badge} ${pop.judgment === 'GOOD' ? styles.good : styles.oops}`}>{pop.text}</span>
                    )}
                  </div>
                  {pop?.judgment === 'PERFECT' && self && <i key={`ring-${pop.key}`} className={styles.ring} />}
                  <DancerCanvas player={p} draw={draw} travel={travel} />
                  <p className={`${styles.name} ${self ? styles.selfName : ''}`}>{p.name}</p>
                </div>
              </div>
            );
          })}
        </div>
      </ScaledStage></div>

      <div className="mx-auto grid w-full max-w-[560px] gap-2 lg:max-w-[640px]">
        <div className="flex items-center justify-between gap-2 text-sm">
          <p className="font-bold">{q ? `Từ ${q.index}/${total}` : 'Chuẩn bị…'}</p>
          <button type="button" onClick={onToggleMute} aria-pressed={muted} aria-label={muted ? 'Bật nhạc' : 'Tắt nhạc'} title={muted ? 'Bật nhạc' : 'Tắt nhạc'} className="inline-grid h-11 w-11 place-items-center rounded-md border border-white/40">{muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}</button>
        </div>
        <PvpAnswerPanel question={q} locked={locked} onAnswer={onAnswer} playClip={playClip} now={now} zone={zone} sfx={!muted} result={mine && mine.q === q?.questionId ? mine.j : null} />
        {a?.lastRound && !q && <p className="text-center text-sm opacity-90">Đáp án vừa rồi: <b>{a.lastRound.answer}</b></p>}
      </div>
    </div>
  );
}
