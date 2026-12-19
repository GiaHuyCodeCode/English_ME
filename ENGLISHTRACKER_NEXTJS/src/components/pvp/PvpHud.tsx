'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { PvpViewState } from '@/lib/pvp/reducer';
import { MatchRulesView } from '@/lib/pvp/rules';
import styles from './PvpArena.module.css';

const KIND_LABEL: Record<string, string> = {
  EXAMPLE_BLANK: 'Ví dụ',
  SYNONYMS: 'Đồng nghĩa',
  MEANING: 'Nghĩa',
  PRONUNCIATION: 'Phiên âm',
  PHONETIC: 'Phiên âm',
  AUDIO: 'Nghe',
};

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
  const [text, setText] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const played = useRef(new Set<string>());
  const players = view.room?.players ?? [];
  const me = players.find((p) => p.studentId === selfId);
  const op = players.find((p) => p.studentId !== selfId);
  const q = view.question;
  const locked = now < view.lockUntil;

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { setText(''); }, [q?.questionId]);

  // Auto-play each pronunciation clip once.
  useEffect(() => {
    for (const h of q?.hints ?? []) {
      if (h.audioUrl && !played.current.has(`${h.questionId}:${h.tier}`)) {
        played.current.add(`${h.questionId}:${h.tier}`);
        void new Audio(h.audioUrl).play().catch(() => undefined);
      }
    }
  }, [q?.hints]);

  const elapsed = q ? now - q.startedAt : 0;
  const timeLeftPct = q ? Math.max(0, 100 - (elapsed / q.timeoutMs) * 100) : 0;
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

      {q && <div className={styles.timer} aria-hidden="true"><div className={styles.timerFill} style={{ width: `${timeLeftPct}%` }} /></div>}

      <div className={styles.hints} aria-live="polite">
        {(q?.hints ?? []).map((h) => (
          <div key={`${h.questionId}:${h.tier}`} className={styles.hint}>
            <span className="mr-2 text-xs font-bold opacity-80">{KIND_LABEL[h.kind] ?? h.kind}</span>
            {h.text}
            {h.audioUrl && (
              <button type="button" aria-label="Phát âm" className="ml-2 inline-grid h-8 w-8 place-items-center rounded-full border"
                onClick={() => void new Audio(h.audioUrl!).play().catch(() => undefined)}>
                <Volume2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>

      {q && q.choices.length > 0 ? (
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Chọn đáp án">
          {q.choices.map((c) => (
            <button key={c} type="button" disabled={locked}
              onClick={() => onAnswer(c)}
              className="tower-cta min-h-[52px] rounded-md border px-3 text-base font-bold disabled:opacity-50">
              {c}
            </button>
          ))}
        </div>
      ) : (
      <form onSubmit={(e) => { e.preventDefault(); if (!locked && text.trim()) { onAnswer(text); setText(''); } }} className="flex gap-2">
        <input
          value={text} onChange={(e) => setText(e.target.value)} disabled={!q || locked}
          inputMode="text" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false}
          aria-label="Gõ từ" placeholder={locked ? 'Sai rồi — chờ 1 giây…' : 'Gõ từ tiếng Anh'}
          className="min-h-[48px] w-full rounded-md border bg-white/90 px-3 text-lg text-black disabled:opacity-60"
        />
        <button type="submit" disabled={!q || locked || !text.trim()} className="tower-cta min-h-[48px] rounded-md border px-5 font-bold disabled:opacity-50">Gửi</button>
      </form>
      )}
    </div>
  );
}
