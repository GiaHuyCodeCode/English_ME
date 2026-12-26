'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import type { PvpQuestionView } from '@/lib/pvp/reducer';
import { playEnter } from '@/lib/pvp/answer-sfx';
import { speakClip } from '@/lib/pvp/speak-clip';
import { RhythmBar } from './RhythmBar';
import { LearnSlides } from './LearnSlides';
import type { AuditionLearn } from '@/lib/pvp/protocol';
import styles from './PvpArena.module.css';
import { LANGUAGE } from '@/lib/language';

export const KIND_LABEL: Record<string, string> = {
  EXAMPLE_BLANK: 'Ví dụ',
  SYNONYMS: 'Đồng nghĩa',
  MEANING: 'Nghĩa',
  PRONUNCIATION: 'Phiên âm',
  PHONETIC: 'Phiên âm',
  AUDIO: 'Nghe',
};

export type PlayClip = (url: string, id: string) => void;

const defaultPlay: PlayClip = (url) => { if (!speakClip(url)) void new Audio(url).play().catch(() => undefined); };

/** Timer bar, revealed hints and the answer box (or the choice buttons) for the current word. */
export function PvpAnswerPanel({
  question,
  locked,
  onAnswer,
  playClip = defaultPlay,
  now,
  timeBar = false,
  sfx = false,
  compact: compactProp = false,
  result = null,
  learn = null,
  reveal = null,
  head = null,
}: {
  question: PvpQuestionView | null;
  locked: boolean;
  onAnswer: (text: string) => void;
  playClip?: PlayClip;
  now: number;
  /** When set, the panel is the compact stage version: a prompt box, the rhythm bar and a small answer box. */
  timeBar?: boolean;
  /** Play the Enter tick when an answer is sent. */
  sfx?: boolean;
  /** The compact look without a rhythm bar (Racing). */
  compact?: boolean;
  /** How this player's answer to the open word was judged, once it was. */
  result?: 'PERFECT' | 'GOOD' | 'MISS' | null;
  /** The rest of the word's card once it was typed right: the box locks and slides about the word appear above it. */
  learn?: AuditionLearn | null;
  /** The word that just ended: its answer is written in the prompt box itself, where the hints were, so nothing resizes. */
  reveal?: { answer: string; missed: boolean } | null;
  /** A row shown above the prompt box (the word counter and the sound button): the cover below spreads over it too. */
  head?: ReactNode;
}) {
  const [text, setText] = useState('');
  const [lastTry, setLastTry] = useState('');
  const played = useRef(new Set<string>());
  const inputRef = useRef<HTMLInputElement>(null);
  const q = question;
  // The prompt box never gets shorter than it has been, so the hints, the slides and the answer swap inside it
  // without the stage above having to resize.
  const promptRef = useRef<HTMLDivElement>(null);
  const [promptMin, setPromptMin] = useState(0);
  useLayoutEffect(() => {
    const h = promptRef.current?.offsetHeight ?? 0;
    if (h > promptMin) setPromptMin(h);
  });
  // The card stays up after the word closes (the racer's corner ends at once), until the next word clears it.
  const solved = Boolean(learn && (!q || learn.questionId === q.questionId));
  // A wrong try is answered in the prompt box too: for the second the box is locked it shows what was typed, struck out.
  const wrongNow = Boolean((compactProp || timeBar) && q && locked && !solved);
  const shownKind = q?.hints[0]?.kind ?? null;

  // A word left half typed when the time ran out is thrown away with it.
  useEffect(() => { setText(''); }, [q?.questionId]);
  useEffect(() => { if (!q) setText(''); }, [q]);

  // The box is never disabled: a disabled input drops focus, and on a phone that closes the keyboard, so the player
  // would have to tap it again after every word. It stays focused through the lock after a wrong answer, the corner
  // between two words and the next word; a try sent while there is nothing to answer is simply not sent.
  useEffect(() => {
    const el = inputRef.current;
    if (el && document.activeElement !== el) el.focus({ preventScroll: true });
  }, [locked, q?.questionId]);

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

  const compact = compactProp || timeBar;
  const send = () => {
    if (!q || locked || solved || !text.trim()) return;
    if (sfx) playEnter();
    setLastTry(text.trim());
    onAnswer(text);
    setText('');
  };

  const promptEl = (
      <div ref={promptRef} style={compact && promptMin > 0 ? { minHeight: promptMin } : undefined} className={compact ? styles.prompt : styles.hints} aria-live="polite">
        {(q?.hints ?? []).map((h) => (
          <div key={`${h.questionId}:${h.tier}`} className={compact ? styles.promptLine : styles.hint}>
            <span className={compact ? styles.promptLabel : 'mr-2 text-xs font-bold opacity-80'}>{KIND_LABEL[h.kind] ?? h.kind}</span>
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
  );
  // The answer, a wrong try or the slides about the word cover the whole head of the panel, the counter row included,
  // so showing them adds no block above or below and nothing on the page resizes.
  const cover = !compact ? null
    : solved && learn ? <div className={styles.cover} data-tone="slides"><LearnSlides learn={learn} skip={shownKind} play={(url) => playClip(url, `${learn.questionId}:learn`)} /></div>
    : wrongNow ? <div role="status" className={styles.cover} data-tone="wrong"><span className={styles.wrongMark} aria-hidden="true">✗</span>{lastTry && <s className={styles.wrongTry}>{lastTry}</s>}<span className={styles.wrongText}>Sai rồi</span></div>
    : !q && reveal ? <div role="status" className={styles.cover} data-tone={reveal.missed ? 'missed' : 'answer'}><span className={styles.revealLine}>{reveal.answer}</span></div>
    : null;

  return (
    <div className={compact ? styles.dock : styles.panel} data-dock={compact ? '' : undefined} data-result={compact ? (result ?? (locked && q ? 'MISS' : undefined))?.toLowerCase() : undefined}>
      {q && !compact && <div className={styles.timer} aria-hidden="true"><div className={styles.timerFill} style={{ width: `${timeLeftPct}%` }} /></div>}

      {compact ? <div className={styles.group}>{head}{promptEl}{cover}</div> : promptEl}

      {/* Kept (hidden) between words so the dock never changes height. */}
      {timeBar && (q
        ? <RhythmBar startedAt={q.startedAt} timeoutMs={q.timeoutMs} active={!result} />
        : <div className="invisible" aria-hidden="true"><RhythmBar startedAt={0} timeoutMs={1} active={false} /></div>)}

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
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
          <input
            ref={inputRef}
            value={solved && learn ? learn.word : text} onChange={(e) => { if (!solved) setText(e.target.value); }} readOnly={solved} aria-disabled={!q || locked || solved}
            inputMode="text" enterKeyHint="send" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false}
            aria-label="Gõ từ" placeholder={locked ? 'Sai rồi — chờ 1 giây…' : q ? `Gõ từ ${LANGUAGE.name}` : reveal?.missed ? 'Hết giờ rồi' : 'Chuẩn bị khúc tiếp theo…'}
            className={`${compact ? 'min-h-[44px] text-lg lg:min-h-[48px] lg:text-xl' : 'min-h-[48px] text-lg lg:min-h-[60px] lg:text-2xl'} w-full rounded-md border bg-white/90 px-3 text-black ${(!q || locked) && !solved ? 'opacity-70' : ''} ${solved ? styles.solved : ''}`}
          />
          <button type="submit" disabled={!q || locked || solved || !text.trim()} onMouseDown={(e) => e.preventDefault()} className={`tower-cta rounded-md border px-5 font-bold disabled:opacity-50 ${compact ? 'min-h-[44px] lg:min-h-[48px]' : 'min-h-[48px] lg:min-h-[60px] lg:px-8 lg:text-lg'}`}>{solved ? '✓' : 'Gửi'}</button>
        </form>
      )}
    </div>
  );
}
