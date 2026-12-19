'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { judgmentText } from '@/lib/pvp/audition';
import { ITEM_TEXT, terrainForCorner, trackProgress, vehicleFor, zoneFractions } from '@/lib/pvp/race';
import type { PvpViewState } from '@/lib/pvp/reducer';
import { PvpAnswerPanel, type PlayClip } from './PvpAnswerPanel';
import { RaceRider } from './RaceVehicles';
import { RaceCorner } from './RaceCorner';
import styles from './RaceTrack.module.css';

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
}: {
  view: PvpViewState;
  selfId: string;
  onAnswer: (text: string) => void;
  playClip?: PlayClip;
}) {
  const race = view.race;
  const players = view.room?.players ?? [];
  const now = useNow(200);
  const [pops, setPops] = useState<Record<string, { text: string; tone: 'good' | 'bad' | 'item'; key: string }>>({});
  const q = view.question;
  const length = race?.trackLength ?? 1000;
  const corners = race?.corners ?? 8;
  const positionOf = (id: string) => race?.positions[id] ?? 0;
  const myRank = 1 + players.filter((p) => positionOf(p.studentId) > positionOf(selfId)).length;
  const locked = now < view.lockUntil;

  const badgeKey = useMemo(() => players.map((p) => `${p.studentId}:${race?.badges[p.studentId]?.seq ?? 0}`).join('|'), [players, race?.badges]);
  const itemKey = useMemo(() => players.map((p) => `${p.studentId}:${race?.items[p.studentId]?.seq ?? 0}`).join('|'), [players, race?.items]);
  const wrongKey = Object.keys(race?.wrong ?? {}).sort().join(',');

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
  const hurt = (id: string, corner = race?.corner ?? -1) => {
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
  const lastKey = race?.lastCorner ? `${race.lastCorner.corner}` : '';
  useEffect(() => {
    for (const r of race?.lastCorner?.results ?? []) if (r.judgment === 'MISS') hurt(r.playerId, race?.lastCorner?.corner);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastKey]);

  // A right word drifts the vehicle round the bend; it stays gone from the queue until the corner is over.
  const [passed, setPassed] = useState<Record<string, number>>({});
  const seenSeq = useRef<Record<string, number>>({});
  useEffect(() => {
    for (const p of players) {
      const b = race?.badges[p.studentId];
      if (!b || seenSeq.current[p.studentId] === b.seq) continue;
      seenSeq.current[p.studentId] = b.seq;
      const corner = race?.corner ?? -1;
      setPassed((cur) => ({ ...cur, [p.studentId]: corner }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [badgeKey]);

  const cornerOpen = Boolean(q);
  const viewCorner = q ? (race?.corner ?? 0) : (race?.lastCorner?.corner ?? race?.corner ?? 0);
  const crashing = Object.keys(crash).length > 0;
  const inCorner = cornerOpen || crashing;
  const zones = zoneFractions(corners);
  const vehicle = vehicleFor(terrainForCorner(Math.max(0, race?.corner ?? 0), corners));
  const moveMs = cornerOpen ? 500 : Math.max(500, race?.cruiseMs ?? 4000);
  const cornerNo = race && race.corner >= 0 ? race.corner + 1 : 0;
  const nextMystery = race ? race.mystery.includes(race.corner) : false;

  return (
    <div className="grid gap-3 text-white">
      <div className={styles.scene}>
        <p className={styles.chip}>#{myRank}<span className={styles.chipDim}> / {players.length}</span></p>
        <div className={styles.sign} aria-live="polite">
          {cornerOpen ? <><b>Khúc cua {cornerNo}/{corners}</b>{nextMystery ? <span className={styles.box}>?</span> : null}</> : cornerNo > 0 ? `Tới khúc cua ${cornerNo}/${corners}` : 'Xuất phát'}
        </div>

        <div className={styles.strip} aria-hidden="true">
          <i className={styles.zoneRoad} /><i className={styles.zoneWater} /><i className={styles.zoneSky} />
          {Array.from({ length: corners }, (_, i) => (
            <b key={i} className={race?.mystery.includes(i) ? styles.tickBox : styles.tick} style={{ left: `${((i + 1) / corners) * 100}%` }} />
          ))}
          {players.map((p, i) => (
            <u key={p.studentId} className={styles.dot} style={{ left: `${trackProgress(positionOf(p.studentId), length) * 100}%`, background: LANE_COLORS[i % 4], transitionDuration: `${moveMs}ms` }} />
          ))}
        </div>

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
              {players.map((p, i) => {
                const progress = trackProgress(positionOf(p.studentId), length);
                const pop = pops[p.studentId];
                return (
                  <div key={p.studentId} className={styles.racer} style={{ left: `calc(${progress} * (100% - 120px))`, top: 18 + i * 36, zIndex: 10 + i, transitionDuration: `${moveMs}ms` }}>
                    {pop && <span key={pop.key} className={`${styles.pop} ${pop.tone === 'good' ? styles.popGood : pop.tone === 'item' ? styles.popItem : styles.popBad}`}>{pop.text}</span>}
                    <RaceRider vehicle={vehicle} color={LANE_COLORS[i % 4]} heroId={p.heroId ?? ''} />
                    <span className={`${styles.name} ${p.studentId === selfId ? styles.self : ''}`}>{p.name}</span>
                  </div>
                );
              })}
            </>
          )}
        </div>
        <p className={styles.terrain} aria-hidden="true">{TERRAIN_LABEL[terrainForCorner(Math.max(0, race?.corner ?? 0), corners)]}</p>
      </div>

      <PvpAnswerPanel question={q} locked={locked} onAnswer={onAnswer} playClip={playClip} now={now} />
      {race?.lastCorner && !q && <p className="text-center text-sm opacity-90">Đáp án vừa rồi: <b>{race.lastCorner.answer}</b></p>}
    </div>
  );
}
