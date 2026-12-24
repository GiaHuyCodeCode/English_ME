import { Fragment, type ReactNode, type Ref } from 'react';
import { Volume2 } from 'lucide-react';
import type { TypingCard } from '@/lib/vocab-card';
import { diffSpan, hintSteps, isAsking, letterCount, type TypingState } from '@/lib/vocab-typing';
import styles from './TypingDeck.module.css';

const POS_NAMES: Record<string, string> = {
  n: 'danh từ', noun: 'danh từ', v: 'động từ', verb: 'động từ', adj: 'tính từ', adjective: 'tính từ',
  adv: 'trạng từ', adverb: 'trạng từ', prep: 'giới từ', conj: 'liên từ', pron: 'đại từ',
  'phrasal v': 'cụm động từ', phr: 'cụm từ', phrase: 'cụm từ',
};
const posName = (pos: string) => POS_NAMES[pos] ?? pos;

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
            {idx < shown ? char : ''}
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
  return <p className={styles.line}>Đồng nghĩa: <span className={styles.chip} lang="en">{first.word}</span> {first.note}</p>;
}

function Collocations({ card, label }: { card: TypingCard; label: string }) {
  if (card.collocation.length === 0) return null;
  return <p className={`${styles.line} ${styles.extra}`}>{label}: <span lang="en">{card.collocation.join(' · ')}</span></p>;
}

function panelOf(card: TypingCard, state: TypingState) {
  const { step, result } = state;

  if (isAsking(state)) {
    if (state.hint === 0) return null;
    const steps = hintSteps(card);
    const open = steps.slice(0, state.hint);
    const letters = letterCount(card.word);
    return {
      title: `Gợi ý ${state.hint} trên ${steps.length}`,
      phonetic: open.includes('phonetic'),
      body: (
        <>
          <Tiles word={card.word} shown={1} label={`Từ có ${letters} chữ cái`} />
          {open.includes('synonym')
            ? <Synonym card={card} />
            : <p className={styles.line}>Bắt đầu bằng <strong lang="en">{card.word[0]}</strong>, có {letters} chữ cái.</p>}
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
          <Tiles word={card.word} tone={right ? 'right' : undefined} />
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
  /** Reads the word out; left out while the sound would give the answer away. */
  onListen?: () => void;
  onFocus: () => void;
  onBlur: () => void;
  /** Props that make a button act without taking the focus (and the phone keyboard) away from the input. */
  keepFocus: (action: () => void) => object;
}

/**
 * The word-typing panel under the arena: meaning and sentence, the information panel, and the input, which is always the
 * last thing on screen. Every part has a fixed place, so nothing moves from one state to the next.
 */
export function TypingDeck({ card, state, value, inputRef, onChange, onAction, onHint, onListen, onFocus, onBlur, keepFocus }: TypingDeckProps) {
  const asking = isAsking(state);
  const panel = panelOf(card, state);
  const filled = state.step === 'correct' || state.step === 'wrong_shown' || state.step === 'revealed';
  const canHint = (asking || state.step === 'wrong_hidden') && state.hint < hintSteps(card).length;

  return (
    <form className={styles.deck} data-typing-deck="" onSubmit={(event) => { event.preventDefault(); onAction(); }}>
      <div className={styles.prompt}>
        <div className={styles.head}>
          <p className={styles.meaning}>{card.meaning}</p>
          {onListen && (
            <button type="button" className={styles.listen} aria-label="Nghe lại" title="Nghe lại (Ctrl)" aria-keyshortcuts="Control" {...keepFocus(onListen)}>
              <Volume2 size={22} aria-hidden="true" />
            </button>
          )}
        </div>
        <p className={styles.sentence} lang="en">
          {card.sentence.map((part, idx) => (
            <Fragment key={idx}>
              {idx > 0 && (
                <span className={styles.blank} data-filled={filled || undefined}>
                  {filled ? card.answer : <span className="sr-only">chỗ trống</span>}
                </span>
              )}
              {part}
            </Fragment>
          ))}
        </p>
      </div>

      <div className={styles.side}>
        <div className={styles.live} aria-live="polite">
          {panel && (
            <div className={styles.panel} data-hint={canHint || undefined}>
              <p className={styles.title} data-right={panel.right || undefined}>
                {panel.title}
                {panel.phonetic && card.phonetic && <span className={styles.phonetic}>{card.phonetic}</span>}
              </p>
              {panel.body}
            </div>
          )}
        </div>
        {canHint && (
          <button type="button" className={styles.hint} data-on-panel={panel ? '' : undefined} aria-keyshortcuts="ArrowUp" {...keepFocus(onHint)}>
            Gợi ý <span aria-hidden="true">↑</span>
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
          placeholder={state.step === 'retry' || filled ? 'Gõ lại từ trí nhớ' : 'Gõ từ tiếng Anh'}
          aria-label="Nhập từ vựng tiếng Anh"
          aria-invalid={state.step !== 'correct' && !asking || undefined}
        />
        <button type="button" className={styles.action} {...keepFocus(onAction)}>{ACTIONS[state.step]}</button>
      </div>
    </form>
  );
}
