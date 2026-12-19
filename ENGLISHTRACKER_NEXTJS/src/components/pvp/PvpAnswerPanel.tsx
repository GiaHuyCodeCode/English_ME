'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { PvpQuestionView } from '@/lib/pvp/reducer';
import styles from './PvpArena.module.css';

export const KIND_LABEL: Record<string, string> = {
  EXAMPLE_BLANK: 'Ví dụ',
  SYNONYMS: 'Đồng nghĩa',
  MEANING: 'Nghĩa',
  PRONUNCIATION: 'Phiên âm',
  PHONETIC: 'Phiên âm',
  AUDIO: 'Nghe',
};

export type PlayClip = (url: string, id: string) => void;

const defaultPlay: PlayClip = (url) => { void new Audio(url).play().catch(() => undefined); };

/** Timer bar, revealed hints and the answer box (or the choice buttons) for the current word. */
export function PvpAnswerPanel({
  question,
  locked,
  onAnswer,
  playClip = defaultPlay,
  now,
}: {
  question: PvpQuestionView | null;
  locked: boolean;
  onAnswer: (text: string) => void;
  playClip?: PlayClip;
  now: number;
}) {
  const [text, setText] = useState('');
  const played = useRef(new Set<string>());
  const inputRef = useRef<HTMLInputElement>(null);
  const q = question;

  useEffect(() => { setText(''); }, [q?.questionId]);

  // A disabled input drops focus, so after the one-second lock that follows a wrong answer (and for each new word)
  // put the cursor back for the player.
  useEffect(() => {
    if (q && !locked) inputRef.current?.focus({ preventScroll: true });
  }, [locked, q?.questionId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-play each pronunciation clip once.
  useEffect(() => {
    for (const h of q?.hints ?? []) {
      const key = `${h.questionId}:${h.tier}`;
      if (h.audioUrl && !played.current.has(key)) {
        played.current.add(key);
        playClip(h.audioUrl, key);
      }
    }
  }, [q?.hints, playClip]);

  const elapsed = q ? now - q.startedAt : 0;
  const timeLeftPct = q ? Math.max(0, 100 - (elapsed / q.timeoutMs) * 100) : 0;

  return (
    <>
      {q && <div className={styles.timer} aria-hidden="true"><div className={styles.timerFill} style={{ width: `${timeLeftPct}%` }} /></div>}

      <div className={styles.hints} aria-live="polite">
        {(q?.hints ?? []).map((h) => (
          <div key={`${h.questionId}:${h.tier}`} className={styles.hint}>
            <span className="mr-2 text-xs font-bold opacity-80">{KIND_LABEL[h.kind] ?? h.kind}</span>
            {h.text}
            {h.audioUrl && (
              <button type="button" aria-label="Phát âm" className="ml-2 inline-grid h-8 w-8 place-items-center rounded-full border"
                onClick={() => playClip(h.audioUrl!, `${h.questionId}:${h.tier}:again`)}>
                <Volume2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>

      {q && q.choices.length > 0 ? (
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Chọn đáp án">
          {q.choices.map((c) => (
            <button key={c} type="button" disabled={locked} onClick={() => onAnswer(c)}
              className="tower-cta min-h-[52px] rounded-md border px-3 text-base font-bold disabled:opacity-50">
              {c}
            </button>
          ))}
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (!locked && text.trim()) { onAnswer(text); setText(''); } }} className="flex gap-2">
          <input
            ref={inputRef}
            value={text} onChange={(e) => setText(e.target.value)} disabled={!q || locked}
            inputMode="text" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false}
            aria-label="Gõ từ" placeholder={locked ? 'Sai rồi — chờ 1 giây…' : 'Gõ từ tiếng Anh'}
            className="min-h-[48px] w-full rounded-md border bg-white/90 px-3 text-lg text-black disabled:opacity-60 lg:min-h-[60px] lg:text-2xl"
          />
          <button type="submit" disabled={!q || locked || !text.trim()} className="tower-cta min-h-[48px] rounded-md border px-5 font-bold disabled:opacity-50 lg:min-h-[60px] lg:px-8 lg:text-lg">Gửi</button>
        </form>
      )}
    </>
  );
}
