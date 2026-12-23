'use client';

import { useState } from 'react';
import { CheckCircle2, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WordIpa } from '@/components/ui/WordIpa';
import { audioManager } from '@/lib/audio';
import type { VocabAnswerResult, VocabCard } from '@/lib/types';

function WordRow({ card, answer }: { card: VocabCard; answer?: VocabAnswerResult }) {
  const tries = Number((answer as { attempts?: number } | undefined)?.attempts || 0);
  const typed = answer && !answer.isCorrect ? answer.studentAnswer?.trim() : '';
  return (
    <li className="flex items-center gap-3 border-t border-border py-2.5 last:border-b">
      <Button variant="secondary" size="icon" className="h-11 w-11 shrink-0 md:h-11 md:w-11" aria-label={`Nghe từ ${card.word}`} onClick={() => audioManager.speak(card.word, 0.85)}>
        <Volume2 size={18} aria-hidden="true" />
      </Button>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="break-words text-base font-semibold">{card.word}</span>
          <WordIpa word={card.word} phonetic={card.phonetic} />
        </p>
        <p className="break-words text-sm text-secondary-foreground">{card.meaning}</p>
        {typed && <p className="mt-0.5 break-words text-sm text-destructive">Bạn gõ: <s>{typed}</s></p>}
      </div>
      {answer && (tries > 1 || !answer.isCorrect) && (
        <span className="shrink-0 text-sm tabular-nums text-warning">{tries > 1 ? `Gõ ${tries} lần` : 'Chưa đúng'}</span>
      )}
    </li>
  );
}

/** A handed-in word lesson, read again later: the words that went wrong first, the rest behind one button. */
export function VocabReview({ cards, answers }: { cards: VocabCard[]; answers?: VocabAnswerResult[] | null }) {
  const [showRest, setShowRest] = useState(false);
  const list = Array.isArray(answers) ? answers : [];
  const answerFor = (card: VocabCard) => list.find((a) => (a.word || a.correctAnswer || '').trim().toLowerCase() === card.word.trim().toLowerCase());
  const isWeak = (card: VocabCard) => {
    const answer = answerFor(card);
    return Boolean(answer && (!answer.isCorrect || Number((answer as { attempts?: number }).attempts || 0) > 1));
  };
  const weak = cards.filter(isWeak);
  const rest = cards.filter((card) => !isWeak(card));
  // Work the teacher entered for the student has no answers: the words are listed without a verdict.
  const known = list.length > 0;

  return (
    <section>
      <h2 className="text-lg font-bold">{known ? `Cần xem lại (${weak.length})` : `Từ trong bài (${cards.length})`}</h2>
      {known && weak.length === 0 && (
        <p className="mt-2 flex items-center gap-2 text-sm text-success">
          <CheckCircle2 size={16} aria-hidden="true" /> Đúng cả {cards.length} từ ngay lần đầu.
        </p>
      )}
      {weak.length > 0 && <ul className="mt-3">{weak.map((card) => <WordRow key={card.id} card={card} answer={answerFor(card)} />)}</ul>}
      {known && rest.length > 0 && (
        <Button variant="outline" className="mt-4 min-h-[44px] w-full md:h-11" aria-expanded={showRest} onClick={() => setShowRest((v) => !v)}>
          {showRest ? 'Ẩn các từ đã đúng' : `Xem ${rest.length} từ đã đúng`}
        </Button>
      )}
      {(showRest || !known) && <ul className="mt-3">{rest.map((card) => <WordRow key={card.id} card={card} answer={answerFor(card)} />)}</ul>}
    </section>
  );
}
