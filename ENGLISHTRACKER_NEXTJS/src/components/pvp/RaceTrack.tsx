'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { judgmentText } from '@/lib/pvp/audition';
import { ITEM_TEXT, terrainAt, trackProgress, vehicleFor } from '@/lib/pvp/race';
import type { PvpViewState } from '@/lib/pvp/reducer';
import { PvpAnswerPanel, type PlayClip } from './PvpAnswerPanel';
import { RaceRider } from './RaceVehicles';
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
  const hurt = (id: string) => {
    const corner = race?.corner ?? -1;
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
    for (const r of race?.lastCorner?.results ?? []) if (r.judgment === 'MISS') hurt(r.playerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastKey]);

  // A right word makes the vehicle drift through the corner.
  const [drift, setDrift] = useState<Record<string, number>>({});
  useEffect(() => {
    for (const p of players) {
      const b = race?.badges[p.studentId];
      if (!b) continue;
      setDrift((cur) => ({ ...cur, [p.studentId]: b.seq }));
      setTimeout(() => setDrift((cur) => (cur[p.studentId] === b.seq ? Object.fromEntries(Object.entries(cur).filter(([k]) => k !== p.studentId)) : cur)), 1700);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [badgeKey]);

  const cornerOpen = Boolean(q);
  const crashing = Object.keys(crash).length > 0;
  // The wall stands just past the leader when the corner opens and stays put until the next cruise.
  const wallRef = useRef({ corner: -2, pos: 0 });
  if (race && wallRef.current.corner !== race.corner) {
    const lead = Math.max(0, ...players.map((p) => positionOf(p.studentId)));
    wallRef.current = { corner: race.corner, pos: Math.min(length, lead + 110) };
  }
  const wallProg = trackProgress(wallRef.current.pos, length);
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
          <div className={styles.ground} aria-hidden="true">
            <i className={styles.zoneRoad} /><i className={styles.zoneWater} /><i className={styles.zoneSky} />
          </div>
          <i className={`${styles.dashes} ${cornerOpen ? '' : styles.rolling}`} aria-hidden="true" />
          <i className={styles.finish} aria-hidden="true" />
          {(cornerOpen || crashing) && (
            <i key={`wall${race?.corner}`} className={`${styles.wall} ${crashing ? styles.wallHit : ''}`} style={{ left: `calc(${wallProg} * (100% - 120px) + 52px)` }} aria-hidden="true" />
          )}
          {players.map((p, i) => {
            const pos = positionOf(p.studentId);
            const vehicle = vehicleFor(terrainAt(pos, length));
            const home = trackProgress(pos, length);
            const c = crash[p.studentId];
            const progress = c ? (c.phase === 'hit' ? wallProg : Math.max(0, home - 0.06)) : home;
            const ms = c ? (c.phase === 'hit' ? HIT_MS : BACK_MS) : moveMs;
            const pop = pops[p.studentId];
            const wrong = Boolean(race?.wrong[p.studentId]);
            return (
              <div key={p.studentId} className={`${styles.racer} ${c ? styles.crashed : ''}`} style={{ left: `calc(${progress} * (100% - 120px))`, top: 18 + i * 36, zIndex: 10 + i, transitionDuration: `${ms}ms`, transitionTimingFunction: c ? (c.phase === 'hit' ? 'ease-in' : 'ease-out') : 'linear' }}>
                {pop && <span key={pop.key} className={`${styles.pop} ${pop.tone === 'good' ? styles.popGood : pop.tone === 'item' ? styles.popItem : styles.popBad}`}>{pop.text}</span>}
                <RaceRider vehicle={vehicle} color={LANE_COLORS[i % 4]} heroId={p.heroId ?? ''} crashed={wrong || Boolean(c)} drifting={drift[p.studentId] !== undefined} />
                <span className={`${styles.name} ${p.studentId === selfId ? styles.self : ''}`}>{p.name}</span>
              </div>
            );
          })}
        </div>
        <p className={styles.terrain} aria-hidden="true">{TERRAIN_LABEL[terrainAt(positionOf(selfId), length)]}</p>
      </div>

      <PvpAnswerPanel question={q} locked={locked} onAnswer={onAnswer} playClip={playClip} now={now} />
      {race?.lastCorner && !q && <p className="text-center text-sm opacity-90">Đáp án vừa rồi: <b>{race.lastCorner.answer}</b></p>}
    </div>
  );
}
