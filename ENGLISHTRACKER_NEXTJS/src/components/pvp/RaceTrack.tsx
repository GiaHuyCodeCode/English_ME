'use client';

import { useEffect, useMemo, useState } from 'react';
import { HeroSprite } from '@/components/gacha/HeroSprite';
import { judgmentText } from '@/lib/pvp/audition';
import { ITEM_TEXT, terrainAt, trackProgress, vehicleFor } from '@/lib/pvp/race';
import type { PvpViewState } from '@/lib/pvp/reducer';
import { PvpAnswerPanel, type PlayClip } from './PvpAnswerPanel';
import { VehicleArt } from './RaceVehicles';
import styles from './RaceTrack.module.css';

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

  const cornerOpen = Boolean(q);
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

        <div className={styles.lanes}>
          {players.map((p, i) => {
            const pos = positionOf(p.studentId);
            const terrain = terrainAt(pos, length);
            const vehicle = vehicleFor(terrain);
            const progress = trackProgress(pos, length);
            const pop = pops[p.studentId];
            const wrong = Boolean(race?.wrong[p.studentId]);
            return (
              <div key={p.studentId} className={styles.lane} style={{ ['--s' as string]: String(0.86 + i * 0.05), top: 86 + i * 60 }}>
                <div className={styles.ground} aria-hidden="true">
                  <i className={styles.zoneRoad} /><i className={styles.zoneWater} /><i className={styles.zoneSky} />
                </div>
                <div className={styles.racer} style={{ left: `calc(${progress} * (100% - 74px))`, transitionDuration: `${moveMs}ms` }}>
                  {pop && <span key={pop.key} className={`${styles.pop} ${pop.tone === 'good' ? styles.popGood : pop.tone === 'item' ? styles.popItem : styles.popBad}`}>{pop.text}</span>}
                  <span className={`${styles.hero} ${wrong ? styles.sulk : ''}`}><HeroSprite heroId={p.heroId ?? ''} form={1} scale={0.75} label="" /></span>
                  <span className={styles.vehicle}><VehicleArt vehicle={vehicle} color={LANE_COLORS[i % 4]} /></span>
                </div>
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
