import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { VocabCard, Submission } from '@/lib/local-store';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import VocabularyScene from './VocabularyScene';

interface TestBlockProps {
  vocabCards: VocabCard[];
  answers: Record<string, string>;
  onAnswerChange: (wordId: string, val: string) => void;
  onFinish?: () => void;
  isSubmitted: boolean;
  onProgressUpdate?: (stats: {
    completed: number;
    incorrect: number;
    pending: number;
    statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'>;
    currentIdx: number;
    roundWords: VocabCard[];
    onJumpToQuestion?: (idx: number) => void;
  }) => void;
  allSubmissions?: Submission[];
  renderGhostTrack?: (completed: number, total: number) => ReactNode;
  renderGhostResults?: ReactNode;
}

function generateOptions(correct: VocabCard, allCards: VocabCard[], chosen?: string): string[] {
  const options = [
    correct.word,
    ...(chosen ? [chosen] : []),
    ...allCards.map((card) => card.word).sort(() => Math.random() - 0.5),
  ];
  const seen = new Set<string>();
  return options.filter((option) => {
    const key = option.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 4).sort(() => Math.random() - 0.5);
}

export function TestBlock({
  vocabCards,
  answers,
  onAnswerChange,
  onFinish,
  isSubmitted,
  onProgressUpdate,
  renderGhostTrack,
  renderGhostResults,
}: TestBlockProps) {
  const [shuffledCards, setShuffledCards] = useState<VocabCard[]>([]);
  const [mcOptions, setMcOptions] = useState<Record<string, string[]>>({});
  const [currentActiveIdx, setCurrentActiveIdx] = useState(0);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const focusQuestion = useRef(false);

  useEffect(() => {
    const shuffled = [...vocabCards].sort(() => Math.random() - 0.5);
    setShuffledCards(shuffled);
    setMcOptions(Object.fromEntries(shuffled.map((card) => [card.id, generateOptions(card, shuffled, answers[card.id])])));
    setCurrentActiveIdx(0);
    // The order and options remain stable while answers are entered.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vocabCards]);

  useEffect(() => {
    if (focusQuestion.current) {
      focusQuestion.current = false;
      questionHeading.current?.focus();
    }
  }, [currentActiveIdx]);

  const handleJumpToQuestion = useCallback((idx: number) => {
    if (!shuffledCards[idx] || idx === currentActiveIdx) return;
    focusQuestion.current = true;
    setCurrentActiveIdx(idx);
  }, [currentActiveIdx, shuffledCards]);

  const card = shuffledCards[currentActiveIdx];
  const chosen = card ? answers[card.id] : undefined;
  const revealed = Boolean(chosen) || isSubmitted;
  const correctChoice = chosen === card?.word;
  const options = card ? mcOptions[card.id] : undefined;
  const answeredCount = shuffledCards.filter((item) => answers[item.id]).length;
  const nextIdx = currentActiveIdx + 1 < shuffledCards.length
    ? currentActiveIdx + 1
    : shuffledCards.findIndex((item) => !answers[item.id] && item.id !== card?.id);

  const selectOption = useCallback((option: string) => {
    if (card && !revealed) onAnswerChange(card.id, option);
  }, [card, onAnswerChange, revealed]);

  useEffect(() => {
    if (isSubmitted || !options) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"]')) return;

      if (event.key === 'Enter' && revealed && (nextIdx !== -1 || (onFinish && answeredCount === shuffledCards.length))) {
        if (event.target instanceof HTMLElement && event.target.closest('button:enabled:not([data-test-next]), a, [role="button"]:not([data-test-next])')) return;
        event.preventDefault();
        if (nextIdx !== -1) handleJumpToQuestion(nextIdx);
        else onFinish?.();
      } else if (!revealed && /^[1-4a-d]$/i.test(event.key)) {
        const key = event.key.toLowerCase();
        const option = options['1234'.includes(key) ? '1234'.indexOf(key) : 'abcd'.indexOf(key)];
        if (option !== undefined) {
          event.preventDefault();
          selectOption(option);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [answeredCount, handleJumpToQuestion, isSubmitted, nextIdx, onFinish, options, revealed, selectOption, shuffledCards.length]);

  useEffect(() => {
    const handleJump = (event: Event) => {
      const targetWord = vocabCards[(event as CustomEvent).detail?.index];
      if (targetWord) handleJumpToQuestion(shuffledCards.findIndex((item) => item.id === targetWord.id));
    };
    window.addEventListener('vocab-jump', handleJump);
    return () => window.removeEventListener('vocab-jump', handleJump);
  }, [vocabCards, shuffledCards, handleJumpToQuestion]);

  useEffect(() => {
    if (!onProgressUpdate || shuffledCards.length === 0) return;
    let completed = 0;
    let incorrect = 0;
    const statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'> = {};
    shuffledCards.forEach((item, idx) => {
      if (answers[item.id] || isSubmitted) {
        if (answers[item.id] === item.word) {
          statusMap[item.id] = 'correct';
          completed++;
        } else {
          statusMap[item.id] = 'incorrect';
          incorrect++;
        }
      } else {
        statusMap[item.id] = idx === currentActiveIdx ? 'active' : 'pending';
      }
    });
    onProgressUpdate({
      completed,
      incorrect,
      pending: shuffledCards.length - completed - incorrect,
      statusMap,
      currentIdx: currentActiveIdx,
      roundWords: shuffledCards,
      onJumpToQuestion: handleJumpToQuestion,
    });
  }, [shuffledCards, answers, isSubmitted, currentActiveIdx, onProgressUpdate, handleJumpToQuestion]);

  if (!card || !options) return null;

  const distinctWords = new Set(shuffledCards.map((item) => item.word.trim().toLowerCase()));
  const completedWords = new Set(shuffledCards.filter((item) => answers[item.id]).map((item) => item.word.trim().toLowerCase()));
  const wrongCards = shuffledCards.filter((item) => (isSubmitted || answers[item.id]) && answers[item.id] !== item.word);
  const example = card.example?.replace(new RegExp(card.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '___');
  const blankedExample = example !== card.example ? example : undefined;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      {!isSubmitted && (
        <VocabularyScene
          phase={!revealed ? 'idle' : correctChoice ? 'first-correct' : 'wrong'}
          eventKey={`${card.id}:${chosen ?? ''}`}
          completed={completedWords.size}
          total={distinctWords.size}
        >
          {renderGhostTrack?.(completedWords.size, distinctWords.size)}
        </VocabularyScene>
      )}
      <Card className="space-y-4">
        <div className="space-y-1">
          <h3 ref={questionHeading} tabIndex={-1} className="text-sm font-semibold text-muted-foreground">
            Câu {currentActiveIdx + 1}/{shuffledCards.length}{blankedExample && ' · Dẫn chứng'}
          </h3>
          {blankedExample ? (
            <p lang="en" className="text-base italic leading-relaxed text-foreground">&quot;{blankedExample}&quot;</p>
          ) : (
            <p className="text-base font-medium text-foreground">Chọn từ đúng cho &quot;{card.meaning}&quot;</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {options.map((option, index) => {
            const correct = revealed && option === card.word;
            const wrong = revealed && option === chosen && !correct;
            const color = correct
              ? 'border-success bg-success/15 text-success'
              : wrong
                ? 'border-destructive bg-destructive/15 text-destructive'
                : 'border-border bg-rail text-secondary-foreground enabled:hover:border-border-strong enabled:hover:text-foreground';
            return (
              <button
                key={option}
                type="button"
                disabled={revealed}
                aria-pressed={option === chosen}
                aria-keyshortcuts={`${index + 1} ${'ABCD'[index]}`}
                onClick={() => selectOption(option)}
                className={`flex min-h-[44px] items-center gap-2.5 rounded-md border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${color}`}
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-sm border border-current font-mono text-xs font-bold">
                  {'ABCD'[index]}
                </span>
                <span lang="en" className="min-w-0 flex-1 break-words">{option}</span>
                {correct && <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />}
                {wrong && <XCircle aria-hidden="true" className="size-4 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div role="status" className="text-sm">
          {revealed && (
            <div className="space-y-1 border-t border-border pt-3">
              {correctChoice ? (
                <p className="font-semibold text-success">Chính xác!</p>
              ) : (
                <p className="font-semibold text-destructive">{chosen ? 'Chưa đúng.' : 'Chưa chọn.'} Đáp án đúng là <span lang="en">{card.word}</span>.</p>
              )}
              <p className="text-secondary-foreground">{card.meaning}</p>
              {card.example && <p lang="en" className="italic text-secondary-foreground">&quot;{card.example}&quot;</p>}
              {card.synonyms?.length > 0 && (
                <p className="text-secondary-foreground">Đồng nghĩa <span lang="en">{Array.isArray(card.synonyms) ? card.synonyms.join(', ') : card.synonyms}</span></p>
              )}
            </div>
          )}
        </div>
        {revealed && nextIdx !== -1 && (
          <Button type="button" data-test-next aria-keyshortcuts="Enter" onClick={() => handleJumpToQuestion(nextIdx)}>Tiếp</Button>
        )}
        {isSubmitted && currentActiveIdx > 0 && (
          <Button type="button" variant="outline" onClick={() => handleJumpToQuestion(currentActiveIdx - 1)}>Câu trước</Button>
        )}
      </Card>
      {(isSubmitted || answeredCount === shuffledCards.length) && (
        <Card className="space-y-2">
          <h3 className="font-semibold text-foreground">Đúng {shuffledCards.length - wrongCards.length}/{shuffledCards.length} câu</h3>
          {wrongCards.length > 0 && (
            <>
              <p className="text-sm text-secondary-foreground">Từ cần ôn lại</p>
              <ul lang="en" className="list-inside list-disc text-sm text-foreground">
                {wrongCards.map((item) => <li key={item.id}>{item.word}</li>)}
              </ul>
            </>
          )}
        </Card>
      )}
      {(isSubmitted || answeredCount === shuffledCards.length) && renderGhostResults}
    </div>
  );
}
