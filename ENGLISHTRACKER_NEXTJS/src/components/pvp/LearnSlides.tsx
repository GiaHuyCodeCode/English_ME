'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import type { AuditionLearn } from '@/lib/pvp/protocol';
import { TTS_PREFIX } from '@/lib/pvp/speak-clip';
import styles from './PvpArena.module.css';

/** How long each slide stays before the next one slides in. */
export const SLIDE_MS = 2200;

interface Slide { key: string; label: string; body: ReactNode }

/** The example with the word itself picked out, bigger and bold: where it occurs (whole words only, any case) and in any `___` blank the card was saved with. */
export function highlightWord(example: string, word: string): ReactNode[] {
  const w = word.trim();
  if (!w) return [example];
  const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = example.split(new RegExp(`(_{2,}|(?<![\\p{L}\\p{N}-])${escaped}(?![\\p{L}\\p{N}-]))`, 'giu'));
  return parts.map((part, i) => (i % 2 === 1 ? <strong key={i} className={styles.keyword}>{part.startsWith('__') ? w : part}</strong> : part));
}

/** Which slides a card can give, in the order they appear. `skip` leaves out the kind the word was tested with. */
export function slidesFor(learn: AuditionLearn, skip: string | null, play: (url: string) => void): Slide[] {
  const out: Slide[] = [];
  if ((learn.phonetic || learn.word) && skip !== 'PHONETIC' && skip !== 'PRONUNCIATION' && skip !== 'AUDIO') {
    out.push({
      key: 'phonetic', label: 'Phiên âm',
      body: <>
        <span className={styles.slideBig}>{learn.phonetic ?? learn.word}</span>
        {learn.word && <button type="button" aria-label="Nghe phát âm" className="ml-2 inline-grid h-8 w-8 place-items-center rounded-full border border-white/60 align-middle" onClick={() => play(`${TTS_PREFIX}${learn.word}`)}><Volume2 size={15} aria-hidden="true" /></button>}
      </>,
    });
  }
  if (learn.synonyms.length > 0 && skip !== 'SYNONYMS') out.push({ key: 'syn', label: 'Đồng nghĩa', body: <span className={styles.slideBig}>{learn.synonyms.join(', ')}</span> });
  if (learn.example) out.push({ key: 'ex', label: 'Ví dụ', body: <span className={styles.slideText}>{highlightWord(learn.example, learn.word)}</span> });
  if (learn.meaning && skip !== 'MEANING') out.push({ key: 'mean', label: 'Nghĩa', body: <span className={styles.slideBig}>{learn.meaning}</span> });
  return out;
}

/** The rest of the word's card as slides above the locked answer box: one appears, then the next, the last one stays. */
export function LearnSlides({ learn, skip, play }: { learn: AuditionLearn; skip: string | null; play: (url: string) => void }) {
  const slides = useMemo(() => slidesFor(learn, skip, play), [learn, skip, play]);
  const [at, setAt] = useState(0);
  useEffect(() => {
    setAt(0);
    if (slides.length < 2) return;
    let i = 0;
    const t = setInterval(() => { i += 1; setAt(i); if (i >= slides.length - 1) clearInterval(t); }, SLIDE_MS);
    return () => clearInterval(t);
  }, [learn.questionId, slides.length]);
  const slide = slides[Math.min(at, slides.length - 1)];
  if (!slide) return null;
  return (
    <div key={slide.key} className={styles.slide} aria-live="polite">
      <span className={styles.promptLabel}>{slide.label}</span>
      {slide.body}
      {slides.length > 1 && (
        <span className={styles.slideDots} aria-hidden="true">{slides.map((s, i) => <i key={s.key} className={i === Math.min(at, slides.length - 1) ? styles.dotOn : ''} />)}</span>
      )}
    </div>
  );
}
