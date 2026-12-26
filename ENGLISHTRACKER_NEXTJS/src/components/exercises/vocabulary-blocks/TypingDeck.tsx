import { Fragment, type CSSProperties, type ReactNode, type Ref } from 'react';
import { useFitText } from './useFitText';
import { ArrowUp, Check, Lightbulb, Volume2 } from 'lucide-react';
import type { TypingCard } from '@/lib/vocab-card';
import { hasCjk } from '@/lib/cjk';
import { diffSpan, hintSteps, isAsking, letterCount, normalizeAnswer, type TypingState } from '@/lib/vocab-typing';
import styles from './TypingDeck.module.css';
import { LANGUAGE } from '@/lib/language';

const POS_NAMES: Record<string, string> = {
  n: 'danh từ', noun: 'danh từ', v: 'động từ', verb: 'động từ', adj: 'tính từ', adjective: 'tính từ',
  adv: 'trạng từ', adverb: 'trạng từ', prep: 'giới từ', conj: 'liên từ', pron: 'đại từ',
  'phrasal v': 'cụm động từ', phr: 'cụm từ', phrase: 'cụm từ',
};
const posName = (pos: string) => POS_NAMES[pos] ?? pos;

/** The text grows into the room its box has, and shrinks a little before anything would be cut off. */
const PROMPT_SCALES = [1.35, 1.2, 1.1, 1, 0.9, 0.8] as const;
const PANEL_SCALES = [1.3, 1.2, 1.1, 1, 0.92, 0.85] as const;

/**
 * Judged with the answer filled in, so the sentence keeps one size (and place) from question to result. On a phone the
 * box is as tall as its text, so its least height is the limit; with the keyboard open there is none to spare.
 */
function promptFits(el: HTMLElement): boolean {
  const phone = window.matchMedia('(max-width: 767px)').matches;
  const limit = phone ? parseFloat(getComputedStyle(el).minHeight) || 0 : el.clientHeight;
  const scale = parseFloat(el.style.getPropertyValue('--k'));
  if (limit === 0) return scale <= 1;
  // Never under 16px on a phone: a sentence that long makes the box taller instead.
  if (phone && scale <= 0.9) return true;
  const text = el.firstElementChild as HTMLElement;
  text.dataset.measuring = '';
  const fits = text.offsetHeight <= limit;
  delete text.dataset.measuring;
  return fits;
}

const panelFits = (el: HTMLElement) => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth;

/** One word in letter boxes. A screen reader hears the word (or `label`), never the single letters. */
function Tiles({ word, tone, mark, shown = word.length, label = word }: {
  word: string;
  tone?: 'right' | 'wrong';
  /** The [start, end) of the letters to colour; every letter when left out. */
  mark?: [number, number];
  /** Letters already open, from the start. */
  shown?: number;
  label?: string;
}) {
  return (
    <span className={styles.tiles}>
      <span className="sr-only">{label}</span>
      {Array.from(word).map((char, idx) => char === ' '
        ? <span key={idx} className={styles.gap} aria-hidden="true" />
        : (
          <span key={idx} className={styles.tile} aria-hidden="true"
            data-tone={tone && (!mark || (idx >= mark[0] && idx < mark[1])) ? tone : undefined}>
            <span>{idx < shown ? char : ''}</span>
          </span>
        ))}
    </span>
  );
}

function Row({ label, children, note }: { label: string; children: ReactNode; note?: string }) {
  return (
    <p className={styles.row}>
      <span className={styles.rowLabel}>{label}</span>
      {children}
      {note && <span className={styles.note}>{note}</span>}
    </p>
  );
}

function Synonym({ card }: { card: TypingCard }) {
  const first = card.synonyms[0];
  if (!first) return null;
  return <p className={styles.line}>Đồng nghĩa: <span className={styles.chip} lang={LANGUAGE.htmlLang}>{first.word}</span> {first.note}</p>;
}

function Collocations({ card, label }: { card: TypingCard; label: string }) {
  if (card.collocation.length === 0) return null;
  return (
    <p className={`${styles.phrases} ${styles.extra}`}>
      <span>{label}:</span>
      {card.collocation.map((phrase) => <span key={phrase} className={styles.phrase} lang={LANGUAGE.htmlLang}>{phrase}</span>)}
    </p>
  );
}

const HINT_NOTE = 'Gợi ý hay nghe trước chỉ ảnh hưởng lịch ôn, không trừ điểm.';

function panelOf(card: TypingCard, state: TypingState) {
  const { step, result } = state;

  if (isAsking(state)) {
    if (state.hint === 0) return null;
    const steps = hintSteps(card);
    const open = steps.slice(0, state.hint);
    const letters = letterCount(card.word);
    // A Chinese or Japanese word is so short that its first character would be the answer: only the count is given.
    const cjk = hasCjk(card.word);
    return {
      title: `Gợi ý ${state.hint} trên ${steps.length}`,
      phonetic: open.includes('phonetic'),
      body: (
        <>
          <Tiles word={card.word} shown={cjk ? 0 : 1} label={`Từ có ${letters} ${cjk ? 'chữ' : 'chữ cái'}`} />
          {open.includes('synonym')
            ? <Synonym card={card} />
            : cjk
              ? <p className={styles.line}>Từ có {letters} chữ.</p>
              : <p className={styles.line}>Bắt đầu bằng <strong lang={LANGUAGE.htmlLang}>{card.word[0]}</strong>, có {letters} chữ cái.</p>}
        </>
      ),
    };
  }
  if (!result) return null;

  if (step === 'correct' || step === 'revealed') {
    const right = step === 'correct';
    return {
      title: right ? 'Đúng rồi' : 'Đáp án',
      right,
      phonetic: true,
      body: (
        <>
          {/* A right answer is already in the input and the sentence; only another base form is news. */}
          {!right && <Tiles word={card.word} />}
          {right && normalizeAnswer(card.word) !== normalizeAnswer(card.answer) && (
            <p className={styles.line}>Từ gốc: <strong lang={LANGUAGE.htmlLang}>{card.word}</strong></p>
          )}
          <Synonym card={card} />
          <Collocations card={card} label="Cụm từ" />
        </>
      ),
    };
  }

  if (result.kind === 'family') {
    const span = diffSpan(result.typed, card.word);
    return {
      title: 'Đúng từ, sai từ loại',
      body: (
        <>
          <Row label="Đã gõ" note={posName(result.entry.pos)}><Tiles word={result.typed} tone="wrong" mark={span.typed} /></Row>
          <Row label="Cần" note={posName(card.pos)}><Tiles word={card.word} tone="right" mark={span.target} /></Row>
          {card.trap && <p className={styles.line}>{card.trap}</p>}
        </>
      ),
    };
  }
  if (result.kind === 'synonym') {
    return {
      title: 'Gần nghĩa, nhưng câu này cần từ khác',
      body: (
        <>
          <Row label="Đã gõ" note={result.entry.note}><Tiles word={result.typed} /></Row>
          <Row label="Cần" note={card.synonym_contrast}><Tiles word={card.word} /></Row>
          <Collocations card={card} label="Cụm cần nhớ" />
        </>
      ),
    };
  }
  if (result.kind === 'spelling') {
    const span = diffSpan(result.typed, result.target);
    return {
      title: 'Gần đúng, sai chính tả',
      body: (
        <>
          <Row label="Đã gõ"><Tiles word={result.typed} tone="wrong" mark={span.typed} /></Row>
          <Row label="Cần"><Tiles word={result.target} tone="right" mark={span.target} /></Row>
        </>
      ),
    };
  }
  if (result.kind === 'other') {
    return {
      title: 'Từ này mang nghĩa khác',
      body: (
        <>
          <Row label="Đã gõ" note={result.meaning}><Tiles word={result.typed} /></Row>
          <p className={styles.line}>Câu này cần từ mang nghĩa: <strong>{card.meaning}</strong></p>
        </>
      ),
    };
  }
  return { title: 'Chưa nhận ra từ này', body: <p className={styles.line}>Đọc lại cả câu rồi thử lần nữa.</p> };
}

const ACTIONS: Record<TypingState['step'], string> = {
  ask: 'Kiểm tra', retry: 'Kiểm tra', wrong_shown: 'Gõ lại', wrong_hidden: 'Thử lại', revealed: 'Gõ lại', correct: 'Tiếp tục',
};

interface TypingDeckProps {
  card: TypingCard;
  state: TypingState;
  value: string;
  inputRef: Ref<HTMLInputElement>;
  onChange: (value: string) => void;
  onAction: () => void;
  onHint: () => void;
  /** Reads the word out. */
  onListen: () => void;
  onFocus: () => void;
  onBlur: () => void;
  /** The word was helped before the first answer. */
  hinted?: boolean;
  /** Props that make a button act without taking the focus (and the phone keyboard) away from the input. */
  keepFocus: (action: () => void) => object;
}

/**
 * The word-typing panel under the arena: meaning and sentence, the information panel, and the input, which is always the
 * last thing on screen. Every part has a fixed place, so nothing moves from one state to the next.
 */
export function TypingDeck({ card, state, value, inputRef, onChange, onAction, onHint, onListen, onFocus, onBlur, keepFocus, hinted }: TypingDeckProps) {
  const asking = isAsking(state);
  const panel = panelOf(card, state);
  const filled = state.step === 'correct' || state.step === 'wrong_shown' || state.step === 'revealed';
  const promptRef = useFitText<HTMLDivElement>(`${card.meaning}|${card.sentence.join('_')}|${card.answer}`, PROMPT_SCALES, promptFits);
  const panelRef = useFitText<HTMLDivElement>(
    panel ? [card.word, state.step, state.hint, state.misses, state.result?.kind, state.result?.typed].join('|') : '', PANEL_SCALES, panelFits);
  const canHint = (asking || state.step === 'wrong_hidden') && state.hint < hintSteps(card).length;

  return (
    <form className={styles.deck} data-typing-deck="" data-has-panel={panel ? '' : undefined} onSubmit={(event) => { event.preventDefault(); onAction(); }}>
      <div ref={promptRef} className={styles.prompt}>
       <div>
        <div className={styles.head}>
          <p className={styles.meaning}>{card.meaning}</p>
          <button type="button" className={styles.listen} aria-label="Nghe lại" title="Nghe lại (Ctrl)" aria-keyshortcuts="Control" {...keepFocus(onListen)}>
            <Volume2 size={19} strokeWidth={2.1} aria-hidden="true" />
          </button>
        </div>
        <p className={styles.sentence} lang={LANGUAGE.htmlLang}>
          {card.sentence.map((part, idx) => (
            <Fragment key={idx}>
              {idx > 0 && (
                <span className={styles.blank} style={{ '--answer': card.answer.length } as CSSProperties} data-filled={filled || undefined}>
                  {filled ? card.answer : <span className="sr-only">chỗ trống</span>}
                </span>
              )}
              {part}
            </Fragment>
          ))}
        </p>
       </div>
      </div>

      <div className={styles.side} data-has-panel={panel ? '' : undefined} data-empty={!panel && !canHint ? '' : undefined}>
        <div className={styles.live} aria-live="polite">
          {panel && (
            <div ref={panelRef} className={styles.panel} data-hint={canHint || undefined}>
              <p className={styles.title} data-right={panel.right || undefined}>
                {panel.title}
                {panel.phonetic && card.phonetic && <span className={styles.phonetic}>{card.phonetic}</span>}
              </p>
              {panel.body}
              {hinted && asking && <p className={styles.line}>{HINT_NOTE}</p>}
            </div>
          )}
          {!panel && hinted && asking && <p className={styles.hintNote}>{HINT_NOTE}</p>}
        </div>
        {canHint && (
          <button type="button" className={styles.hint} data-on-panel={panel ? '' : undefined} aria-keyshortcuts="ArrowUp" {...keepFocus(onHint)}>
            <Lightbulb className={styles.hintIcon} size={15} strokeWidth={2.2} aria-hidden="true" />
            <span>{state.hint > 0 ? 'Gợi ý thêm' : 'Gợi ý'}</span>
            <kbd className={styles.kbd} aria-hidden="true">
              <ArrowUp size={11} strokeWidth={2.5} />
            </kbd>
          </button>
        )}
      </div>

      <div className={styles.entry} data-state={state.step === 'correct' ? 'right' : asking ? undefined : 'wrong'}>
        <input
          ref={inputRef}
          className={styles.input}
          type="text"
          value={value}
          readOnly={state.step === 'correct'}
          onChange={(event) => onChange(event.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          maxLength={300}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          placeholder={state.step === 'retry' || filled ? 'Gõ lại từ trí nhớ' : `Gõ từ ${LANGUAGE.name}`}
          aria-label={`Nhập từ vựng ${LANGUAGE.name}`}
          aria-invalid={state.step !== 'correct' && !asking || undefined}
        />
        {state.step === 'correct' && <span className={styles.tick} aria-hidden="true"><Check size={24} strokeWidth={3} /></span>}
        <button type="button" className={styles.action} {...keepFocus(onAction)}>{ACTIONS[state.step]}</button>
      </div>
    </form>
  );
}
