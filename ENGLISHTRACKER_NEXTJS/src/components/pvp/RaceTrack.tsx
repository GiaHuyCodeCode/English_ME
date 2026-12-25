'use client';

import { Volume2, VolumeX } from 'lucide-react';
import dynamic from 'next/dynamic';
import { ScaledStage } from './ScaledStage';
import { useEffect, useMemo, useRef, useState } from 'react';
import { judgmentText } from '@/lib/pvp/audition';
import { buildRaceMap } from '@/lib/pvp/race-map';
import { lookFor, raceSeed } from '@/lib/pvp/race-look';
import { detectOvertakes, gapToNearest, isNearMiss } from '@/lib/pvp/race-fx';
import { RaceBanner } from './RaceBanner';
import { crossedLine, rankKey, unitsPerMeter, visualProgress } from '@/lib/pvp/race-visual';
import { FINISH_RUN } from '@/lib/pvp/race-motion';
import { playCheer, playWhoosh } from '@/lib/pvp/race-sfx';
import { hasWebGL } from '@/lib/pvp/webgl';
import { ITEM_TEXT, terrainForCorner, trackProgress } from '@/lib/pvp/race';
import type { PvpViewState } from '@/lib/pvp/reducer';
import { PvpAnswerPanel, type PlayClip } from './PvpAnswerPanel';
import { PinnedMatch } from './PinnedMatch';
import { PVP_THEMES } from '@/lib/pvp/themes';
import { formForStreak } from '@/lib/pvp/hero-level';
import { FormBurst, useFormChanges } from './HeroLevelFx';
import type { ReactNode } from 'react';
import styles from './RaceTrack.module.css';

const RaceScene3D = dynamic(() => import('./RaceScene3D'), { ssr: false });

const LANE_COLORS = ['#e5484d', '#2f81f7', '#f0b429', '#3fb950'];
const TERRAIN_LABEL = ['Đường nhựa', 'Mặt hồ', 'Trên mây'];

function useNow(ms: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

export function RaceTrack({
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
  playClip?: PlayClip;
  muted?: boolean;
  onToggleMute?: () => void;
}) {
  const race = view.race;
  const players = view.room?.players ?? [];
  // The race is only drawn in 3D, which needs WebGL.
  const [webgl, setWebgl] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  // On a wide screen the track keeps its 2:1 shape and is fitted to the height left over, so nothing needs scrolling.
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    setWebgl(hasWebGL());
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);
  const roomCode = view.room?.code ?? '';
  const mapCorners = view.race?.corners ?? 0;
  const themeId = view.room?.themeId;
  const songId = view.room?.song?.id;
  // One seed for this race, from what every player of the room holds: the road, the look and all that stands on it follow it.
  const [seed, stage] = useMemo(() => {
    const room = { code: roomCode, themeId, song: songId ? { id: songId } : null };
    return [raceSeed(room), lookFor(room)] as const;
  }, [roomCode, themeId, songId]);
  const map = useMemo(() => (mapCorners > 0 ? buildRaceMap(seed, mapCorners) : null), [seed, mapCorners]);
  const use3d = webgl && map !== null;
  const now = useNow(200);
  const [pops, setPops] = useState<Record<string, { text: string; tone: 'good' | 'bad' | 'item'; key: string }>>({});
  const q = view.question;
  const length = race?.trackLength ?? 1000;
  const corners = race?.corners ?? 8;
  // What the track shows is what ranks: with the 3D road, a racer still on it is placed by where they are drawn, and
  // one who has set off on the final run by when they cross the line.
  const finishS = map ? map.corners[map.corners.length - 1].exitS + FINISH_RUN : 1;
  const vis = use3d && map && race ? visualProgress(map, race, players.map((p) => p.studentId), now) : null;
  const perMeter = map && race ? unitsPerMeter(map, race.trackLength) : 1;
  const positionOf = (id: string) => (vis ? (vis[id] ?? 0) / perMeter : race?.positions[id] ?? 0);
  const progressOf = (id: string) => (vis ? Math.max(0, Math.min(1, (vis[id] ?? 0) / finishS)) : trackProgress(positionOf(id), length));
  const posMap = Object.fromEntries(players.map((p) => [p.studentId, positionOf(p.studentId)]));
  const rankOf = (id: string) => (vis && map ? rankKey(map, race?.racers[id], vis[id] ?? 0) : positionOf(id));
  const rankMap = Object.fromEntries(players.map((p) => [p.studentId, rankOf(p.studentId)]));
  const myRank = 1 + players.filter((p) => rankOf(p.studentId) > rankOf(selfId)).length;
  const locked = now < view.lockUntil;
  // Nobody waits for anybody: every racer is on their own corner, and this view follows the viewer's.
  const selfLane = race?.racers[selfId];
  const raceCorner = selfLane ? Math.min(selfLane.corner, (race?.corners ?? 1) - 1) : -1;
  const finished = Boolean(selfLane && race && selfLane.corner >= race.corners);
  // The answer box says plainly what became of the word: sent, then judged (a phone's keyboard hides the 3D feedback).
  const [sentFor, setSentFor] = useState<string | null>(null);
  const submit = (text: string) => { if (q) setSentFor(q.questionId); onAnswer(text); };
  const mineBadge = race?.badges[selfId];
  const judged = Boolean(q && mineBadge && mineBadge.corner === raceCorner);
  const status = !q ? null
    : judged && mineBadge ? `${judgmentText(mineBadge.judgment)}!`
      : race?.wrong[selfId] ? 'Sai rồi'
        : sentFor === q.questionId ? 'Đã gửi, chờ kết quả…' : null;

  const badgeKey = useMemo(() => players.map((p) => `${p.studentId}:${race?.badges[p.studentId]?.seq ?? 0}`).join('|'), [players, race?.badges]);
  const itemKey = useMemo(() => players.map((p) => `${p.studentId}:${race?.items[p.studentId]?.seq ?? 0}`).join('|'), [players, race?.items]);
  const wrongKey = Object.keys(race?.wrong ?? {}).sort().join(',');

  // Banners over the track: a right word at the last moment, and a change of order between racers.
  const [banner, setBanner] = useState<{ text: string; key: string } | null>(null);
  const [passes, setPasses] = useState(0);
  const announce = (text: string, key: string) => {
    setBanner({ text, key });
    setTimeout(() => setBanner((cur) => (cur?.key === key ? null : cur)), 1400);
  };
  const nameOf = (id: string) => players.find((p) => p.studentId === id)?.name ?? 'Đối thủ';
  useEffect(() => {
    const b = race?.badges[selfId];
    if (b && race && isNearMiss(b.elapsedMs, race.windowMs)) announce('Sát nút!', `n${b.seq}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [badgeKey]);
  const orderKey = Object.entries(rankMap).sort(([, a], [, b]) => b - a).map(([id]) => id).join(',');
  const lastOrder = useRef<Record<string, number> | null>(null);
  useEffect(() => {
    const next = { ...rankMap };
    const prev = lastOrder.current;
    lastOrder.current = next;
    if (!prev) return;
    const { passed, passedBy } = detectOvertakes(prev, next, selfId);
    if (passed.length) {
      announce(`Vượt ${nameOf(passed[0])}!`, `p${orderKey}`);
      setPasses((n) => n + 1);
      // Never over an open word: its clip may be playing.
      if (!muted && !q) playWhoosh();
    }
    else if (passedBy.length) announce(`${nameOf(passedBy[0])} vượt bạn`, `b${orderKey}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderKey]);
  const gap = race ? gapToNearest(posMap, selfId) : null;
  // The race opens on its own look, warns of the last bend, and turns the run to the line into a sprint.
  const started = Boolean(selfLane);
  const lastCorner = Boolean(selfLane && race && selfLane.corner === race.corners - 1);
  useEffect(() => { if (started && raceCorner === 0) announce(stage.lookLabel, 'look'); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [started]);
  useEffect(() => { if (lastCorner) announce('Khúc cua cuối!', 'last'); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [lastCorner]);
  useEffect(() => { if (finished) { announce('Nước rút!', 'sprint'); if (!muted) playCheer(); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [finished]);
  // Running through the line: a banner with the place, once.
  const crossed = Boolean(map && crossedLine(map, selfLane, now));
  useEffect(() => { if (crossed) { announce(`Về đích! Hạng ${myRank}`, 'finish'); if (!muted) playCheer(); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [crossed]);
  // The standings so far, shown once the viewer is home: racers still on the road are listed with how far they have got.
  const standings = players
    .map((p) => {
      const lane = race?.racers[p.studentId];
      const done = Boolean(map && crossedLine(map, lane, now));
      return { id: p.studentId, name: p.name, rank: rankOf(p.studentId), done, corner: lane ? Math.min(lane.corner + 1, corners) : 0, pct: Math.round(progressOf(p.studentId) * 100) };
    })
    .sort((a, b) => b.rank - a.rank);

  const show = (id: string, text: string, tone: 'good' | 'bad' | 'item', key: string, ms = 1300) => {
    setPops((cur) => ({ ...cur, [id]: { text, tone, key } }));
    setTimeout(() => setPops((cur) => (cur[id]?.key === key ? Object.fromEntries(Object.entries(cur).filter(([k]) => k !== id)) : cur)), ms);
  };

  useEffect(() => {
    for (const p of players) {
      const b = race?.badges[p.studentId];
      if (b) show(p.studentId, judgmentText(b.judgment), 'good', `b${b.seq}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [badgeKey]);
  useEffect(() => {
    for (const p of players) {
      const it = race?.items[p.studentId];
      if (it) show(p.studentId, ITEM_TEXT[it.item] ?? it.item, 'item', `i${it.seq}`, 1800);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemKey]);
  useEffect(() => {
    for (const id of wrongKey ? wrongKey.split(',') : []) show(id, 'Sai rồi', 'bad', `w${id}${wrongKey}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wrongKey]);

  const cornerOpen = Boolean(q);
  const moveMs = cornerOpen ? 500 : Math.max(500, race?.cruiseMs ?? 4000);
  const cornerNo = raceCorner >= 0 ? raceCorner + 1 : 0;
  const nextMystery = race ? race.mystery.includes(raceCorner) : false;

  const formChanges = useFormChanges(race?.streaks);
  const theme = PVP_THEMES.find((t) => t.id === view.room?.themeId) ?? PVP_THEMES[0];
  const stageNode = (
      <div className="relative w-full overflow-hidden rounded-xl">
      {/* The 3D view sits outside the zoomed layer: inside it the canvas would be measured and scaled twice and drift to a corner. */}
      {use3d && map && race && (
        <div className={styles.track3d}>
          <RaceScene3D map={map} players={players} selfId={selfId} race={race} reducedMotion={reducedMotion} stage={stage} seed={seed} passes={passes} />
        </div>
      )}
      <ScaledStage baseWidth={640} baseHeight={320}>
      <div className={`${styles.scene} ${use3d && map && race ? styles.sceneClear : ''}`} data-race-scene>
        <p className={styles.chip}>#{myRank}<span className={styles.chipDim}> / {players.length}</span></p>
        {gap && <p className={styles.gap}>Cách {nameOf(gap.id)} {gap.meters} m</p>}
        <RaceBanner text={banner?.text ?? null} bannerKey={banner?.key ?? ''} />
        {use3d && map && race && <div style={{ position: 'absolute', left: '50%', top: '62%', zIndex: 6 }}><FormBurst change={formChanges[selfId]} /></div>}
        {crossed && (
          <ol className={styles.live} aria-label="Bảng xếp hạng tạm thời">
            <li className={styles.liveTitle}>Bảng xếp hạng · {standings.filter((r) => r.done).length}/{standings.length} đã về đích</li>
            {standings.map((r, i) => (
              <li key={r.id} className={`${styles.liveRow} ${r.id === selfId ? styles.liveSelf : ''} ${r.done ? styles.liveDone : ''}`}>
                <b className={styles.liveRank}>{i + 1}</b>
                <span className={styles.liveName}>{r.name}</span>
                {r.done ? <span className={styles.liveTag}>Về đích</span> : <span className={styles.liveRun}><i style={{ width: `${r.pct}%` }} /><em>Khúc {r.corner}/{corners}</em></span>}
              </li>
            ))}
          </ol>
        )}
        <div className={styles.sign} aria-live="polite">
          {crossed ? 'Về đích! Chờ các hero còn lại…' : finished ? 'Nước rút về đích!' : cornerNo > 0 ? <>
            <span className={styles.wordLabel}>{cornerOpen ? 'Từ' : 'Tới từ'}</span>
            <span className={styles.roller} aria-hidden="true">
              <span className={styles.reel} style={{ transform: `translateY(${-(cornerNo - 1) * 1.4}em)` }}>
                {Array.from({ length: corners }, (_, i) => <span key={i} className={styles.reelNo}>{i + 1}</span>)}
              </span>
            </span>
            <span className={styles.wordTotal}>/{corners}</span>
            <span className="sr-only">{cornerOpen ? `Từ ${cornerNo} trên ${corners}` : `Sắp tới từ ${cornerNo} trên ${corners}`}</span>
            {nextMystery ? <span className={styles.box}>?</span> : null}
            {cornerOpen && cornerNo > 1 ? <i key={`new${cornerNo}`} className={styles.newWord} aria-hidden="true">Từ mới!</i> : null}
          </> : 'Xuất phát'}
        </div>

        <div className={styles.strip} aria-hidden="true">
          <i className={styles.zoneRoad} /><i className={styles.zoneWater} /><i className={styles.zoneSky} />
          {Array.from({ length: corners }, (_, i) => (
            <b key={i} className={race?.mystery.includes(i) ? styles.tickBox : styles.tick} style={{ left: `${((i + 1) / corners) * 100}%` }} />
          ))}
          {players.map((p, i) => (
            // The dot slides by moving a full-width rail: a transform costs Safari no layout or repaint, `left` would every frame.
            <span key={p.studentId} className={styles.rail} style={{ transform: `translateX(${progressOf(p.studentId) * 100}%)`, transitionDuration: `${moveMs}ms` }}>
              <u className={styles.dot} style={{ background: LANE_COLORS[i % 4] }} />
            </span>
          ))}
        </div>

        {use3d && map && race ? (
          pops[selfId] ? <span key={pops[selfId].key} className={`${styles.pop} ${styles.popSelf} ${pops[selfId].tone === 'good' ? styles.popGood : pops[selfId].tone === 'item' ? styles.popItem : styles.popBad}`}>{pops[selfId].text}</span> : null
        ) : (
          <p className={styles.noGl} role="alert">Thiết bị này không hỗ trợ đồ hoạ 3D (WebGL) nên không hiển thị được đường đua. Em hãy thử trình duyệt khác.</p>
        )}
        <p className={styles.terrain} aria-hidden="true">{TERRAIN_LABEL[terrainForCorner(Math.max(0, raceCorner), corners)]}</p>
      </div>
      </ScaledStage></div>
  );

  const headRow = (
    <div className="flex justify-center gap-2 text-xs font-bold">
        {onToggleMute && (
          <button type="button" onClick={onToggleMute} aria-pressed={muted} aria-label={muted ? 'Bật nhạc' : 'Tắt nhạc'} title={muted ? 'Bật nhạc' : 'Tắt nhạc'} className="inline-grid h-9 w-9 place-items-center rounded-md border border-white/30 opacity-80">{muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}</button>
        )}
    </div>
  );

  const dockNode = (
    <>
      <div className="mx-auto grid w-full max-w-[760px] gap-2 rounded-lg px-1 pb-1 lg:sticky lg:bottom-1 lg:z-30 lg:bg-black/45 lg:p-2 lg:backdrop-blur"><PvpAnswerPanel head={headRow} question={q} locked={locked} onAnswer={submit} playClip={playClip} now={now} compact sfx={!muted} learn={race?.learn ?? null} reveal={race?.lastCorner ? { answer: race.lastCorner.answer, missed: race.lastCorner.results.find((r) => r.playerId === selfId)?.judgment === 'MISS' } : null} result={judged && mineBadge ? mineBadge.judgment : null} />{/* Read out only: a visible line here would resize the dock; the answer box itself shows wrong/right. */}<p role="status" className="sr-only">{status}</p></div>
    </>
  );

  return <PinnedMatch active background={theme.css} header={header} stage={stageNode} dock={dockNode} aspect={wide ? 2 : null} />;
}
