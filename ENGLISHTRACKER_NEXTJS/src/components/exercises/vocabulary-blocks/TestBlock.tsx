import { useState, useEffect } from 'react';
import { VocabCard, Submission } from '@/lib/local-store';
import { FileText, CheckCircle2, XCircle, Lightbulb, Link2, BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface TestBlockProps {
  vocabCards: VocabCard[];
  answers: Record<string, string>;
  onAnswerChange: (wordId: string, val: string) => void;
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
}

function generateOptions(correct: VocabCard, allCards: VocabCard[], chosen?: string): string[] {
  const correctWord = correct.word;
  const list = [correctWord];

  if (chosen && chosen !== correctWord) {
    list.push(chosen);
  }

  const remainingDistractors = allCards
    .filter((c) => c.id !== correct.id && c.word !== chosen)
    .sort(() => Math.random() - 0.5)
    .map((c) => c.word);

  while (list.length < 4 && remainingDistractors.length > 0) {
    const next = remainingDistractors.pop();
    if (next) list.push(next);
  }

  return list.sort(() => Math.random() - 0.5);
}

export function TestBlock({
  vocabCards,
  answers,
  onAnswerChange,
  isSubmitted,
  onProgressUpdate,
}: TestBlockProps) {
  const [shuffledCards, setShuffledCards] = useState<VocabCard[]>([]);
  const [mcOptions, setMcOptions] = useState<Record<string, string[]>>({});
  const [mcRevealed, setMcRevealed] = useState<Record<string, boolean>>({});
  const [currentActiveIdx, setCurrentActiveIdx] = useState<number>(0);

  useEffect(() => {
    if (vocabCards.length === 0) return;
    const shuffled = [...vocabCards].sort(() => Math.random() - 0.5);
    setShuffledCards(shuffled);
    setCurrentActiveIdx(0);
    setMcRevealed({});
  }, [vocabCards]);

  useEffect(() => {
    if (shuffledCards.length < 1) return;
    const opts: Record<string, string[]> = {};
    shuffledCards.forEach((card) => {
      opts[card.id] = generateOptions(card, shuffledCards, answers[card.id]);
    });
    setMcOptions(opts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shuffledCards]);

  const handleJumpToQuestion = (idx: number) => {
    setCurrentActiveIdx(idx);
    const element = document.getElementById(`test-question-${idx}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleSelectOption = (cardId: string, opt: string) => {
    if (mcRevealed[cardId] || isSubmitted) return;
    onAnswerChange(cardId, opt);
    setMcRevealed((prev) => ({ ...prev, [cardId]: true }));

    const matchIdx = shuffledCards.findIndex((c) => c.id === cardId);
    if (matchIdx !== -1 && matchIdx < shuffledCards.length - 1) {
      setTimeout(() => {
        handleJumpToQuestion(matchIdx + 1);
      }, 1200);
    }
  };

  useEffect(() => {
    if (isSubmitted || shuffledCards.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }

      const activeCard = shuffledCards[currentActiveIdx];
      if (!activeCard || mcRevealed[activeCard.id]) return;

      const opts = mcOptions[activeCard.id] || [];
      if (opts.length < 4) return;

      let selectedIndex = -1;
      const key = e.key.toLowerCase();
      if (key === '1' || key === 'a') selectedIndex = 0;
      else if (key === '2' || key === 'b') selectedIndex = 1;
      else if (key === '3' || key === 'c') selectedIndex = 2;
      else if (key === '4' || key === 'd') selectedIndex = 3;

      if (selectedIndex >= 0 && selectedIndex < opts.length) {
        e.preventDefault();
        handleSelectOption(activeCard.id, opts[selectedIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shuffledCards, currentActiveIdx, mcOptions, mcRevealed, isSubmitted]);

  useEffect(() => {
    const handleJump = (e: Event) => {
      const customEvent = e as CustomEvent;
      const targetIdx = customEvent.detail?.index;
      if (typeof targetIdx === 'number' && targetIdx >= 0 && targetIdx < vocabCards.length) {
        const targetWord = vocabCards[targetIdx];
        const matchIdx = shuffledCards.findIndex((c) => c.id === targetWord?.id);
        if (matchIdx !== -1) {
          handleJumpToQuestion(matchIdx);
        }
      }
    };
    window.addEventListener('vocab-jump', handleJump);
    return () => window.removeEventListener('vocab-jump', handleJump);
  }, [vocabCards, shuffledCards]);

  useEffect(() => {
    if (!onProgressUpdate || shuffledCards.length === 0) return;

    let completed = 0;
    let incorrect = 0;
    let pending = 0;
    const statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'> = {};

    shuffledCards.forEach((card, idx) => {
      const chosen = answers[card.id];
      const revealed = mcRevealed[card.id] || isSubmitted;
      let status: 'correct' | 'incorrect' | 'pending' | 'active' = 'pending';

      if (revealed) {
        if (chosen === card.word) {
          status = 'correct';
          completed++;
        } else {
          status = 'incorrect';
          incorrect++;
        }
      } else if (chosen) {
        status = 'active';
        pending++;
      } else {
        pending++;
      }

      if (idx === currentActiveIdx && !revealed && !chosen) {
        status = 'active';
      }

      statusMap[card.id] = status;
    });

    onProgressUpdate({
      completed,
      incorrect,
      pending,
      statusMap,
      currentIdx: currentActiveIdx,
      roundWords: shuffledCards,
      onJumpToQuestion: handleJumpToQuestion,
    });
  }, [shuffledCards, answers, mcRevealed, isSubmitted, currentActiveIdx, onProgressUpdate]);

  if (shuffledCards.length === 0) return null;

  return (
    <div className="space-y-5 w-full max-w-3xl mx-auto">
      <Card variant="muted" padding="sm">
        <div className="flex items-start gap-3 text-sm text-secondary-foreground">
          <FileText className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-foreground mr-1">Trắc nghiệm:</span>
            <span>Đọc gợi ý ngữ cảnh hoặc nghĩa và chọn từ tiếng Anh đúng trong 4 lựa chọn.</span>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {shuffledCards.map((c, idx) => {
          const chosen = answers[c.id];
          const revealed = mcRevealed[c.id] || isSubmitted;
          const blankedExample = c.example ? c.example.replace(new RegExp(c.word, 'gi'), '___') : '';
          const opts = mcOptions[c.id] || [c.word];
          const isCorrectChoice = chosen === c.word;

          return (
            <Card
              key={c.id}
              id={`test-question-${idx}`}
              onClick={() => setCurrentActiveIdx(idx)}
              className={`space-y-4 cursor-pointer transition-colors ${
                revealed
                  ? isCorrectChoice
                    ? 'border-success/40 bg-success/5'
                    : 'border-destructive/40 bg-destructive/5'
                  : idx === currentActiveIdx
                    ? 'border-primary/50'
                    : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`shrink-0 w-7 h-7 rounded-md text-xs font-mono font-bold border flex items-center justify-center ${
                    revealed
                      ? isCorrectChoice
                        ? 'bg-success/15 text-success border-success/40'
                        : 'bg-destructive/15 text-destructive border-destructive/40'
                      : idx === currentActiveIdx
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-surface-elevated text-secondary-foreground border-border'
                  }`}
                >
                  {revealed ? (
                    isCorrectChoice ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )
                  ) : (
                    idx + 1
                  )}
                </span>

                <div className="flex-1 min-w-0 space-y-1">
                  {blankedExample ? (
                    <>
                      <p className="text-xs font-medium text-muted-foreground">Ví dụ ngữ cảnh</p>
                      <p className="text-sm sm:text-base italic text-foreground leading-relaxed">
                        &quot;{blankedExample}&quot;
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs font-medium text-muted-foreground">Câu hỏi</p>
                      <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
                        Chọn từ đúng cho &quot;{c.meaning}&quot;
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {opts.map((opt, oi) => {
                  let cls =
                    'border-border bg-rail hover:border-border-strong hover:text-foreground text-secondary-foreground cursor-pointer';

                  if (revealed) {
                    if (opt === c.word) {
                      cls = 'border-success bg-success/15 text-success font-semibold cursor-default';
                    } else if (opt === chosen && opt !== c.word) {
                      cls = 'border-destructive bg-destructive/15 text-destructive cursor-default';
                    } else {
                      cls = 'border-border/50 bg-rail/50 text-muted-foreground cursor-default';
                    }
                  } else if (chosen === opt) {
                    cls = 'border-primary bg-primary/15 text-primary font-semibold';
                  }

                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={revealed || isSubmitted}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectOption(c.id, opt);
                      }}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-md border text-sm font-medium transition-colors flex items-center justify-between gap-2 text-left ${cls}`}
                    >
                      <span className="flex items-center gap-2.5">
                        {!revealed && !isSubmitted && (
                          <span className="w-6 h-6 rounded-sm bg-surface-elevated text-xs font-mono font-bold flex items-center justify-center border border-border text-muted-foreground">
                            {['A', 'B', 'C', 'D'][oi]}
                          </span>
                        )}
                        <span>{opt}</span>
                      </span>
                      {revealed && opt === c.word && <CheckCircle2 className="h-4 w-4 text-success shrink-0" />}
                      {revealed && opt === chosen && opt !== c.word && (
                        <XCircle className="h-4 w-4 text-destructive shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {revealed && (
                <div className="space-y-3 pt-3 border-t border-border text-xs">
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-rail border border-border">
                      <span className="text-muted-foreground">Bạn chọn:</span>
                      <span className={isCorrectChoice ? 'text-success font-semibold' : 'text-destructive line-through font-semibold'}>
                        {chosen || 'Chưa chọn'}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-success/10 border border-success/30">
                      <span className="text-success">Đáp án:</span>
                      <span className="font-semibold text-foreground">{c.word}</span>
                    </span>
                  </div>

                  <div className="bg-rail rounded-md p-3 border border-border space-y-1.5 text-secondary-foreground">
                    {c.synonyms && c.synonyms.length > 0 && (
                      <div className="flex items-start gap-1.5">
                        <Link2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-foreground">Đồng nghĩa:</strong>{' '}
                          {Array.isArray(c.synonyms) ? c.synonyms.join(', ') : c.synonyms}
                        </span>
                      </div>
                    )}
                    <div className="flex items-start gap-1.5">
                      <Lightbulb className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-foreground">Nghĩa:</strong> {c.meaning}
                      </span>
                    </div>
                    {c.example && (
                      <div className="flex items-start gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                        <span className="italic">&quot;{c.example}&quot;</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
