'use client';

import { useEffect, useState } from 'react';
import type { PvpViewState } from '@/lib/pvp/reducer';
import { MatchRulesView } from '@/lib/pvp/rules';
import { PvpAnswerPanel } from './PvpAnswerPanel';
import styles from './PvpArena.module.css';


function HealthBar({ name, hp, align }: { name: string; hp: number; align: 'left' | 'right' }) {
  const pct = Math.max(0, Math.min(100, hp));
  return (
    <div>
      <p className={`mb-1 truncate text-xs font-bold text-white ${align === 'right' ? 'text-right' : ''}`}>{name} · {pct}</p>
      <div className={styles.bar} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`Máu ${name}`}>
        <div className={`${styles.fill} ${pct <= 30 ? styles.fillLow : ''}`} style={{ width: `${pct}%`, marginLeft: align === 'right' ? 'auto' : 0 }} />
      </div>
    </div>
  );
}

export function PvpHud({
  view,
  selfId,
  onAnswer,
}: {
  view: PvpViewState;
  selfId: string;
  onAnswer: (text: string) => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const players = view.room?.players ?? [];
  const me = players.find((p) => p.studentId === selfId);
  const op = players.find((p) => p.studentId !== selfId);
  const q = view.question;
  const locked = now < view.lockUntil;

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, []);

  const myStreak = view.streak[selfId] ?? 0;

  return (
    <div className="grid gap-2">
      <div className={styles.bars}>
        {me && <HealthBar name={me.name} hp={view.hp[me.studentId] ?? MatchRulesView.START_HP} align="left" />}
        {op && <HealthBar name={op.name} hp={view.hp[op.studentId] ?? MatchRulesView.START_HP} align="right" />}
      </div>
      <div className={styles.pips} aria-label={`Ulti ${myStreak % MatchRulesView.ULTI_STREAK}/${MatchRulesView.ULTI_STREAK}`}>
        {Array.from({ length: MatchRulesView.ULTI_STREAK }, (_, i) => (
          <span key={i} className={`${styles.pip} ${i < myStreak % MatchRulesView.ULTI_STREAK ? styles.pipOn : ''}`} />
        ))}
      </div>

      <PvpAnswerPanel question={q} locked={locked} onAnswer={onAnswer} now={now} />
    </div>
  );
}
