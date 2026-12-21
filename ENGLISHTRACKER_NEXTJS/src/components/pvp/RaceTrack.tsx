'use client';

import { Volume2, VolumeX } from 'lucide-react';
import dynamic from 'next/dynamic';
import { ScaledStage } from './ScaledStage';
import { useEffect, useMemo, useRef, useState } from 'react';
import { judgmentText } from '@/lib/pvp/audition';
import { buildRaceMap } from '@/lib/pvp/race-map';
import { seedFor } from '@/lib/pvp/seed';
import { stageFor } from '@/lib/pvp/race-stage';
import { detectOvertakes, gapToNearest, isNearMiss } from '@/lib/pvp/race-fx';
import { RaceBanner } from './RaceBanner';
import { crossedLine, unitsPerMeter, visualProgress } from '@/lib/pvp/race-visual';
import { FINISH_RUN } from '@/lib/pvp/race-motion';
import { hasWebGL } from '@/lib/pvp/webgl';
import { ITEM_TEXT, cornerTransition, terrainForCorner, trackProgress, vehicleFor, zoneFractions } from '@/lib/pvp/race';
import type { PvpViewState } from '@/lib/pvp/reducer';
import { PvpAnswerPanel, type PlayClip } from './PvpAnswerPanel';
import { RaceRider } from './RaceVehicles';
import { RaceCorner } from './RaceCorner';
import { PinnedMatch } from './PinnedMatch';
import { PVP_THEMES } from '@/lib/pvp/themes';
import { formForStreak } from '@/lib/pvp/hero-level';
import { FormBurst, useFormChanges } from './HeroLevelFx';
import type { ReactNode } from 'react';
import styles from './RaceTrack.module.css';

const RaceScene3D = dynamic(() => import('./RaceScene3D'), { ssr: false });

const HIT_MS = 380;
const BACK_MS = 650;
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
  // Corners can be watched from above (default) or from the side; the choice is remembered on this device.
  const [angle, setAngle] = useState<'top' | 'side'>('top');
  useEffect(() => { if (window.localStorage.getItem('race-angle') === 'side') setAngle('side'); }, []);
  const pickAngle = (a: 'top' | 'side') => { setAngle(a); window.localStorage.setItem('race-angle', a); };
  const players = view.room?.players ?? [];
  // The chase-cam 3D track needs WebGL; without it the flat corner views below stay in use.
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
  const map = useMemo(() => (mapCorners > 0 ? buildRaceMap(seedFor(roomCode), mapCorners) : null), [roomCode, mapCorners]);
  const stage = useMemo(() => stageFor(view.room?.themeId, seedFor(roomCode)), [view.room?.themeId, roomCode]);
  const use3d = webgl && map !== null;
  const now = useNow(200);
  const [pops, setPops] = useState<Record<string, { text: string; tone: 'good' | 'bad' | 'item'; key: string }>>({});
  const q = view.question;
  const length = race?.trackLength ?? 1000;
  const corners = race?.corners ?? 8;
  // What the track shows is what ranks: with the 3D road, every racer's place comes from where they are drawn, not from
  // the server's checkpoint count alone (which can disagree with the picture for a moment).
  const finishS = map ? map.corners[map.corners.length - 1].exitS + FINISH_RUN : 1;
  const vis = use3d && map && race ? visualProgress(map, race, players.map((p) => p.studentId), now) : null;
  const perMeter = map && race ? unitsPerMeter(map, race.trackLength) : 1;
  const positionOf = (id: string) => (vis ? (vis[id] ?? 0) / perMeter : race?.positions[id] ?? 0);
  const progressOf = (id: string) => (vis ? Math.max(0, Math.min(1, (vis[id] ?? 0) / finishS)) : trackProgress(positionOf(id), length));
  const posMap = Object.fromEntries(players.map((p) => [p.studentId, positionOf(p.studentId)]));
  const myRank = 1 + players.filter((p) => positionOf(p.studentId) > positionOf(selfId)).length;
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
  const orderKey = Object.entries(posMap).sort(([, a], [, b]) => b - a).map(([id]) => id).join(',');
  const lastOrder = useRef<Record<string, number> | null>(null);
  useEffect(() => {
    const next = { ...posMap };
    const prev = lastOrder.current;
    lastOrder.current = next;
    if (!prev) return;
    const { passed, passedBy } = detectOvertakes(prev, next, selfId);
    if (passed.length) announce(`Vượt ${nameOf(passed[0])}!`, `p${orderKey}`);
    else if (passedBy.length) announce(`${nameOf(passedBy[0])} vượt bạn`, `b${orderKey}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderKey]);
  const gap = race ? gapToNearest(posMap, selfId) : null;
  // Running through the line: a banner with the place, once.
  const crossed = Boolean(map && crossedLine(map, selfLane, now));
  useEffect(() => { if (crossed) announce(`Về đích! Hạng ${myRank}`, 'finish'); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [crossed]);
  // The standings so far, shown once the viewer is home: racers still on the road are listed with how far they have got.
  const standings = players
    .map((p) => {
      const lane = race?.racers[p.studentId];
      const done = Boolean(lane && race && lane.corner >= race.corners);
      return { id: p.studentId, name: p.name, pos: positionOf(p.studentId), done, corner: lane ? Math.min(lane.corner + 1, corners) : 0, pct: Math.round(progressOf(p.studentId) * 100) };
    })
    .sort((a, b) => b.pos - a.pos);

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

  // A wrong word (or a missed one) sends the vehicle straight into the wall of the corner, which throws it back.
  const [crash, setCrash] = useState<Record<string, { key: number; phase: 'hit' | 'back' }>>({});
  const crashedAt = useRef<Record<string, number>>({});
  const hurt = (id: string, corner = race?.racers[id]?.corner ?? -1) => {
    if (crashedAt.current[id] === corner) return;
    crashedAt.current[id] = corner;
    const key = Date.now();
    setCrash((cur) => ({ ...cur, [id]: { key, phase: 'hit' } }));
    setTimeout(() => setCrash((cur) => (cur[id]?.key === key ? { ...cur, [id]: { key, phase: 'back' } } : cur)), HIT_MS);
    setTimeout(() => setCrash((cur) => (cur[id]?.key === key ? Object.fromEntries(Object.entries(cur).filter(([k]) => k !== id)) : cur)), HIT_MS + BACK_MS + 900);
  };
  useEffect(() => {
    for (const id of wrongKey ? wrongKey.split(',') : []) hurt(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wrongKey]);
  const crashKey = players.map((p) => `${p.studentId}:${race?.racers[p.studentId]?.crashAt ?? 0}`).join('|');
  useEffect(() => {
    for (const p of players) if ((race?.racers[p.studentId]?.crashAt ?? 0) > 0) hurt(p.studentId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crashKey]);

  // A right word drifts the vehicle round the bend; it stays gone from the queue until the corner is over.
  const [passed, setPassed] = useState<Record<string, number>>({});
  const [drift, setDrift] = useState<Record<string, number>>({});
  const seenSeq = useRef<Record<string, number>>({});
  useEffect(() => {
    for (const p of players) {
      const b = race?.badges[p.studentId];
      if (!b || seenSeq.current[p.studentId] === b.seq) continue;
      seenSeq.current[p.studentId] = b.seq;
      const corner = race?.racers[p.studentId]?.corner ?? -1;
      setPassed((cur) => ({ ...cur, [p.studentId]: corner }));
      const id = p.studentId;
      const seq = b.seq;
      setDrift((cur) => ({ ...cur, [id]: seq }));
      setTimeout(() => setDrift((cur) => (cur[id] === seq ? Object.fromEntries(Object.entries(cur).filter(([k]) => k !== id)) : cur)), 1700);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [badgeKey]);

  const cornerOpen = Boolean(q);
  const viewCorner = Math.max(0, q ? raceCorner : (race?.lastCorner?.corner ?? raceCorner));
  const crashing = Object.keys(crash).length > 0;
  const inCorner = angle === 'top' && (cornerOpen || crashing);
  const sideWall = angle === 'side' && (cornerOpen || crashing);
  // Side view: the wall stands just past the leader when the corner opens and stays put until the next cruise.
  const wallRef = useRef({ corner: -2, pos: 0 });
  if (race && wallRef.current.corner !== raceCorner) {
    const lead = Math.max(0, ...players.map((p) => positionOf(p.studentId)));
    wallRef.current = { corner: raceCorner, pos: Math.min(length, lead + 110) };
  }
  const wallProg = trackProgress(wallRef.current.pos, length);
  const zones = zoneFractions(corners);
  const bend = cornerTransition(viewCorner, corners);
  const vehicle = vehicleFor(sideWall && q ? bend.to : terrainForCorner(Math.max(0, raceCorner), corners));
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
          <RaceScene3D map={map} players={players} selfId={selfId} race={race} reducedMotion={reducedMotion} stage={stage} seed={seedFor(roomCode)} />
        </div>
      )}
      <ScaledStage baseWidth={640} baseHeight={320}>
      <div className={`${styles.scene} ${use3d && map && race ? styles.sceneClear : ''}`} data-race-scene>
        <p className={styles.chip}>#{myRank}<span className={styles.chipDim}> / {players.length}</span></p>
        {gap && <p className={styles.gap}>Cách {nameOf(gap.id)} {gap.meters} m</p>}
        <RaceBanner text={banner?.text ?? null} bannerKey={banner?.key ?? ''} />
        {use3d && map && race && <div style={{ position: 'absolute', left: '50%', top: '62%', zIndex: 6 }}><FormBurst change={formChanges[selfId]} /></div>}
        {finished && (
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
          {finished ? 'Về đích! Chờ các hero còn lại…' : cornerNo > 0 ? <>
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
            <u key={p.studentId} className={styles.dot} style={{ left: `${progressOf(p.studentId) * 100}%`, background: LANE_COLORS[i % 4], transitionDuration: `${moveMs}ms` }} />
          ))}
        </div>

        {use3d && map && race ? (
          pops[selfId] ? <span key={pops[selfId].key} className={`${styles.pop} ${styles.popSelf} ${pops[selfId].tone === 'good' ? styles.popGood : pops[selfId].tone === 'item' ? styles.popItem : styles.popBad}`}>{pops[selfId].text}</span> : null
        ) : (
        <div className={styles.track}>
          {inCorner ? (
            <RaceCorner
              key={`corner${viewCorner}`}
              players={players} selfId={selfId} positions={race?.positions ?? {}} corner={viewCorner} corners={corners}
              crash={crash} passed={passed} pops={pops} wrong={race?.wrong ?? {}} wallHit={crashing}
            />
          ) : (
            <>
              <div className={styles.ground} aria-hidden="true">
                <i className={styles.zoneRoad} style={{ flex: zones[0] }} /><i className={styles.zoneWater} style={{ flex: zones[1] }} /><i className={styles.zoneSky} style={{ flex: zones[2] }} />
              </div>
              <i className={`${styles.dashes} ${styles.rolling}`} aria-hidden="true" />
              <i className={styles.finish} aria-hidden="true" />
              {sideWall && (
                <i key={`wall${raceCorner}`} className={`${styles.wall} ${crashing ? styles.wallHit : ''}`} style={{ left: `calc(${wallProg} * (100% - 120px) + 52px)` }} aria-hidden="true" />
              )}
              {players.map((p, i) => {
                const home = trackProgress(positionOf(p.studentId), length);
                const c = angle === 'side' ? crash[p.studentId] : undefined;
                const progress = c ? (c.phase === 'hit' ? wallProg : Math.max(0, home - 0.06)) : home;
                const ms = c ? (c.phase === 'hit' ? HIT_MS : BACK_MS) : moveMs;
                const pop = pops[p.studentId];
                const wrongNow = Boolean(race?.wrong[p.studentId]);
                return (
                  <div key={p.studentId} className={`${styles.racer} ${c ? styles.crashed : ''}`} style={{ left: `calc(${progress} * (100% - 120px))`, top: 18 + i * 36, zIndex: 10 + i, transitionDuration: `${ms}ms`, transitionTimingFunction: c ? (c.phase === 'hit' ? 'ease-in' : 'ease-out') : 'linear' }}>
                    <FormBurst change={formChanges[p.studentId]} />
                    {pop && <span key={pop.key} className={`${styles.pop} ${pop.tone === 'good' ? styles.popGood : pop.tone === 'item' ? styles.popItem : styles.popBad}`}>{pop.text}</span>}
                    <RaceRider vehicle={vehicle} color={LANE_COLORS[i % 4]} heroId={p.heroId ?? ''} form={formForStreak(race?.streaks[p.studentId] ?? 0)} crashed={angle === 'side' && (wrongNow || Boolean(c))} drifting={angle === 'side' && drift[p.studentId] !== undefined} />
                    <span className={`${styles.name} ${p.studentId === selfId ? styles.self : ''}`}>{p.name}</span>
                  </div>
                );
              })}
            </>
          )}
        </div>
        )}
        <p className={styles.terrain} aria-hidden="true">{TERRAIN_LABEL[terrainForCorner(Math.max(0, raceCorner), corners)]}</p>
      </div>
      </ScaledStage></div>
  );

  const headRow = (
    <div role="group" aria-label="Góc nhìn khúc cua" className="flex justify-center gap-2 text-xs font-bold">
        {!use3d && (['top', 'side'] as const).map((a) => (
          <button key={a} type="button" aria-pressed={angle === a} onClick={() => pickAngle(a)}
            className={`min-h-[36px] rounded-md border px-3 ${angle === a ? 'border-white bg-white/20' : 'border-white/30 opacity-80'}`}>
            {a === 'top' ? 'Khúc cua nhìn từ trên' : 'Khúc cua nhìn nghiêng'}
          </button>
        ))}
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
