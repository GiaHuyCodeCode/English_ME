'use client';

import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { drawHero3DToCanvas, is3DHeroId } from '@/lib/hero-3d/registry';
import { choreoJoints, choreographyFor } from '@/lib/hero-3d/choreography';
import { cheerJoints, shameJoints } from '@/lib/hero-3d/dances-3d';
import { judgmentText, songTimeSec } from '@/lib/pvp/audition';
import { formationSlots } from '@/lib/pvp/formation';
import { formForStreak } from '@/lib/pvp/hero-level';
import { FormBurst, useFormChanges } from './HeroLevelFx';
import { rankBoard } from '@/lib/pvp/rank-board';
import { playGood, playMiss, playPerfect } from '@/lib/pvp/answer-sfx';
import type { PvpRoomPlayer } from '@/lib/pvp/protocol';
import type { PvpViewState } from '@/lib/pvp/reducer';
import { PVP_THEMES } from '@/lib/pvp/themes';
import { PvpAnswerPanel, type PlayClip } from './PvpAnswerPanel';
import { RankBoard } from './RankBoard';
import { seedFor } from '@/lib/pvp/seed';
import { StageDecor } from './StageDecor';
import { StageFireworks } from './StageFireworks';
import { PinnedMatch } from './PinnedMatch';
import type { ReactNode } from 'react';
import styles from './AuditionStage.module.css';

/** Held poses and quick snaps need more than 30 frames a second to read as crisp, so the hero is redrawn at 60 when the device keeps up. */
const FAST_MS = 1000 / 60;
const SLOW_MS = 1000 / 30;
/** A redraw costing more than this (averaged) drops the hero to the slower rate. */
const SLOW_DOWN_AT_MS = 7;

/**
 * One hero, redrawn at a steady 30 frames a second. The hero stays where it stands in the V and only dances: sliding
 * it across the stage on top of the redraw made every hero smear and tremble, so the stage no longer moves heroes.
 */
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
    let cost = 0; // moving average of what one redraw takes, ms
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      // A little under the frame time, so the redraw lands on a whole number of screen frames instead of drifting
      // between two rates, which shows as judder.
      const frame = cost > SLOW_DOWN_AT_MS ? SLOW_MS : FAST_MS;
      if (t - last < frame - 4 || document.hidden) return;
      last = t;
      const t0 = performance.now();
      drawRef.current(ctx, playerRef.current);
      cost = cost * 0.9 + (performance.now() - t0) * 0.1;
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
  header,
}: {
  header?: ReactNode;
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
  // The routine covers the whole show (words, the half-way rest and the closing dance), not just one play of the song:
  // a show longer than the song plays the song again, and the moves keep coming without repeating.
  const showSec = a ? Math.max(room?.song?.durationSec ?? 90, (a.leadInMs + a.rounds * a.windowMs + a.breakMs + a.outroMs) / 1000) : (room?.song?.durationSec ?? 90);
  const choreo = useMemo(
    () => choreographyFor(seedFor(room?.code ?? ''), showSec, bpm),
    [room?.code, showSec, bpm],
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
  // A hero who just typed the word right celebrates on their own, whatever the group is dancing.
  const cheerRef = useRef<Record<string, { at: number; perfect: boolean }>>({});
  useEffect(() => {
    if (newest && newest.judgment !== 'MISS') cheerRef.current[newest.playerId] = { at: Date.now(), perfect: newest.judgment === 'PERFECT' };
  }, [newest?.seq]); // eslint-disable-line react-hooks/exhaustive-deps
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

  // When a word ends, its answer is shown to everyone for a few seconds, even over the next word; a player who typed
  // nothing (or too late) gets it spelled out, as in the race.
  const [reveal, setReveal] = useState<{ key: string; answer: string; missed: boolean } | null>(null);
  const lastRound = a?.lastRound ?? null;
  useEffect(() => {
    if (!lastRound) return;
    const mineResult = lastRound.results.find((r) => r.playerId === selfId);
    setReveal({ key: lastRound.questionId, answer: lastRound.answer, missed: !mineResult || mineResult.judgment === 'MISS' });
    const t = setTimeout(() => setReveal(null), 3500);
    return () => clearTimeout(t);
  }, [lastRound?.questionId]); // eslint-disable-line react-hooks/exhaustive-deps

  // A new word opening ends the old word's answer at once, so it is never seen over the next word.
  useEffect(() => { if (view.question) setReveal(null); }, [view.question?.questionId]); // eslint-disable-line react-hooks/exhaustive-deps
  // While the answer is up, the label still names the word that just ended.
  const lastIndex = useRef(0);
  if (view.question) lastIndex.current = view.question.index;

  const wrongRef = useRef<Record<string, true>>({});
  wrongRef.current = a?.wrong ?? {};
  const formChanges = useFormChanges(a?.streaks);
  const streakRef = useRef<Record<string, number>>({});
  streakRef.current = a?.streaks ?? {};
  const draw = (ctx: CanvasRenderingContext2D, player: PvpRoomPlayer) => {
    const heroId = player.heroId;
    if (!is3DHeroId(heroId)) return;
    const t = songTimeSec(songStartedAt, Date.now());
    drawHero3DToCanvas(ctx, {
      warriorId: heroId, form: formForStreak(streakRef.current[player.studentId] ?? 0), pose: 'idle', time: t, useBake: false, noWeapon: true,
      danceJoints: ((): ReturnType<typeof choreoJoints> => {
        if (wrongRef.current[player.studentId]) return shameJoints(t);
        const base = choreoJoints(choreo, t, bpm);
        const cheer = cheerRef.current[player.studentId];
        return cheer ? cheerJoints(base, (Date.now() - cheer.at) / 1000, cheer.perfect) : base;
      })(),
    });
  };

  const q = view.question;
  const myCombo = a?.combos[selfId] ?? 0;
  const board = rankBoard(players.map((p) => ({ id: p.studentId, name: p.name })), a?.scores ?? {}, selfId);
  const rankOf = new Map(rankBoard(players.map((p) => ({ id: p.studentId, name: p.name })), a?.scores ?? {}, selfId, players.length).map((r) => [r.id, r.rank]));
  const slots = formationSlots(players.length);
  const locked = now < view.lockUntil;
  const total = a?.rounds ?? 0;
  const resting = Boolean(a?.breakUntil && now < a.breakUntil && !q);
  const restLeft = resting && a?.breakUntil ? Math.max(0, Math.ceil((a.breakUntil - now) / 1000)) : 0;
  const finale = Boolean(a?.outroUntil && now < a.outroUntil && !q);

  const stageNode = (
      <div className="w-full">
        <div data-stage className={styles.stage} style={{ ['--beat' as string]: `${Math.round(60000 / bpm)}ms` }}>
          <StageDecor theme={theme.id} />
          <i className={styles.dim} aria-hidden="true" />
          <StageFireworks seq={a?.fireworks ?? 0} />
          {resting && <p key="rest" className={styles.banner} role="status">Nghỉ giữa hiệp · nhảy cùng cả nhóm{restLeft > 0 ? ` · ${restLeft}s` : ''}</p>}
          {finale && <p key="finale" className={`${styles.banner} ${styles.bannerGold}`} role="status">Xong rồi! Cả nhóm ăn mừng…</p>}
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
                {rank === 1 && <><i className={styles.spotlight} aria-hidden="true" /><i className={styles.pedestal} /></>}
                <div className={styles.cell}>
                  {rank === 1 && <svg className={styles.crown} viewBox="0 0 24 14" aria-hidden="true"><path d="M1 13 L3 3 L8 8 L12 1 L16 8 L21 3 L23 13 Z" fill="#fbbf24" stroke="#1a1330" strokeWidth="1.2" strokeLinejoin="round" /></svg>}
                  <div className={styles.pop} aria-live="polite">
                    {pop && (
                      <span key={pop.key} className={`${styles.badge} ${pop.judgment === 'PERFECT' ? styles.perfect : pop.judgment === 'GOOD' ? styles.good : styles.oops}`}>{pop.text}</span>
                    )}
                  </div>
                  {pop?.judgment === 'PERFECT' && self && <i key={`ring-${pop.key}`} className={styles.ring} />}
                  <FormBurst change={formChanges[p.studentId]} />
                  <DancerCanvas player={p} draw={draw} />
                  <p className={`${styles.name} ${self ? styles.selfName : ''}`}>{p.name}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
  );

  const headRow = (
    <div className="flex items-center justify-between gap-2 text-sm">
      <p className="shrink-0 font-bold">{q ? `Từ ${q.index}/${total}` : reveal && lastIndex.current > 0 && !resting ? `Từ ${lastIndex.current}/${total}` : resting ? 'Nghỉ giữa hiệp' : finale ? 'Về đích!' : 'Chuẩn bị…'}</p>
      <button type="button" onClick={onToggleMute} aria-pressed={muted} aria-label={muted ? 'Bật nhạc' : 'Tắt nhạc'} title={muted ? 'Bật nhạc' : 'Tắt nhạc'} className="inline-grid h-11 w-11 place-items-center rounded-md border border-white/40">{muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}</button>
    </div>
  );

  const dockNode = (
      <div className="mx-auto grid w-full max-w-[720px] gap-2 rounded-lg px-1 pb-1 lg:sticky lg:bottom-1 lg:z-30 lg:bg-black/45 lg:p-2 lg:backdrop-blur">
        <PvpAnswerPanel head={headRow} question={q} locked={locked} onAnswer={onAnswer} playClip={playClip} now={now} timeBar sfx={!muted} learn={a?.learn ?? null} reveal={q ? null : reveal ?? (a?.lastRound ? { answer: a.lastRound.answer, missed: Boolean(a.wrong[selfId]) } : null)} result={mine && mine.q === q?.questionId ? mine.j : !q && (reveal?.missed || selfWrong) ? 'MISS' : null} />
      </div>
  );

  return <PinnedMatch active background={theme.css} header={header} stage={stageNode} dock={dockNode} aspect={[640 / 520, 640 / 340]} />;
}
