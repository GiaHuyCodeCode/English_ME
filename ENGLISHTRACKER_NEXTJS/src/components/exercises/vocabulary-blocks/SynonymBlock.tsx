import { useState, useEffect, useRef } from 'react';
import { getGhostPaceConfig, VocabCard } from '@/lib/local-store';
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, Search } from 'lucide-react';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { WordIpa } from '@/components/ui/WordIpa';
import { LANGUAGE } from '@/lib/language';
import { isComposing } from '@/lib/text-input';

interface SynonymBlockProps {
  vocabCards: VocabCard[];
  answers: Record<string, string>;
  onAnswerChange: (word: string, val: string) => void;
  handleSpeak: (text: string, rate?: number, audioUrl?: string) => void;
  isSubmitted: boolean;
}

export function SynonymBlock({
  vocabCards,
  answers,
  onAnswerChange,
  handleSpeak,
  isSubmitted,
}: SynonymBlockProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [feedback, setFeedback] = useState<Record<string, { isCorrect: boolean; show: boolean }>>({});
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (advanceTimer.current) clearTimeout(advanceTimer.current); }, []);

  const currentCard = vocabCards[currentIdx];

  useEffect(() => {
    if (!currentCard || isSubmitted) return;
    const timer = setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus({ preventScroll: true });
        const vv = typeof window !== 'undefined' ? window.visualViewport : null;
        const rect = inputRef.current.getBoundingClientRect();
        const vh = vv ? vv.height : window.innerHeight || document.documentElement.clientHeight;
        if (rect.top < 75 || rect.bottom > vh - 15) {
          inputRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [currentIdx, isSubmitted, currentCard]);

  const handleCheckSpelling = () => {
    if (!currentCard) return;
    const word = currentCard.word;
    const studentAnswer = (answers[word] || '').trim();
    const isCorrect = studentAnswer.toLowerCase() === word.toLowerCase();

    setFeedback((prev) => ({
      ...prev,
      [word]: { isCorrect, show: true },
    }));

    if (isCorrect) {
      handleSpeak(word, 1.0, currentCard.audioUrl);
      // Correct: move to the next word by itself after the word is spoken.
      if (currentIdx < vocabCards.length - 1) {
        if (advanceTimer.current) clearTimeout(advanceTimer.current);
        advanceTimer.current = setTimeout(() => {
          setCurrentIdx((prev) => Math.min(vocabCards.length - 1, prev + 1));
          setFeedback({});
        }, getGhostPaceConfig().correctAdvanceMs);
      }
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 300);
    }
  };

  if (!currentCard) return null;

  const currentFeedback = feedback[currentCard.word];
  const hasSynonyms = currentCard.synonyms && currentCard.synonyms.length > 0;
  const pct = Math.round(((currentIdx + 1) / vocabCards.length) * 100);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
          <span>
            Từ {currentIdx + 1} / {vocabCards.length}
          </span>
          <span className="font-mono">{pct}%</span>
        </div>
        <Progress value={pct} aria-label="Vị trí trong bài đồng nghĩa" />
      </div>

      <Card
        padding="lg"
        className={`flex flex-col items-center text-center space-y-6 ${
          shake ? 'animate-shake border-destructive/50' : currentFeedback?.isCorrect ? 'border-success/40' : ''
        }`}
      >
        <div className="w-full max-w-xl space-y-3 rounded-lg border border-border-strong bg-rail p-4">
          <div className="flex items-center justify-center gap-2">
            <Search className="h-5 w-5 text-primary" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-foreground">Tìm từ {LANGUAGE.name} tương đương</h3>
          </div>

          {hasSynonyms ? (
            <div className="flex flex-wrap justify-center gap-2">
              {currentCard.synonyms!.map((s) => (
                <Badge key={s} variant="accent" className="text-sm px-3 py-1">
                  {s}
                </Badge>
              ))}
            </div>
          ) : (
            <div className="p-3.5 rounded-md bg-warning/10 border border-warning/30 text-warning text-sm">
              Từ này chưa có từ đồng nghĩa. Gợi ý nghĩa:{' '}
              <strong className="text-foreground">{currentCard.meaning}</strong>
            </div>
          )}
        </div>

        <div className="w-full max-w-xl space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Input
              ref={inputRef}
              type="text"
              value={answers[currentCard.word] || ''}
              onChange={(e) => onAnswerChange(currentCard.word, e.target.value)}
              disabled={isSubmitted}
              onKeyDown={(e) => e.key === 'Enter' && !isComposing(e) && handleCheckSpelling()}
              placeholder="Nhập từ vựng gốc..."
              aria-label="Nhập từ vựng gốc"
              className={`flex-1 h-12 text-center font-semibold tracking-wide text-base ${
                currentFeedback?.isCorrect ? 'border-success text-success' : ''
              }`}
            />
            {!isSubmitted && (
              <Button onClick={handleCheckSpelling} size="lg" className="h-12 px-6 shrink-0">
                Kiểm tra
              </Button>
            )}
          </div>

          {currentFeedback?.show && (
            <div
              role="status"
              className={`p-3 rounded-md border flex items-center justify-center gap-2 text-sm font-medium ${
                currentFeedback.isCorrect
                  ? 'bg-success/10 border-success/30 text-success'
                  : 'bg-destructive/10 border-destructive/30 text-destructive'
              }`}
            >
              {currentFeedback.isCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> Chính xác: {currentCard.word} <WordIpa word={currentCard.word} phonetic={currentCard.phonetic} />
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" /> Chưa đúng. Đáp án: {currentCard.word}
                </>
              )}
            </div>
          )}
        </div>
      </Card>

      {!isSubmitted && (
        <div className="flex justify-center">
          <KeyboardShortcutGuide
            shortcuts={[
              { key: 'Ctrl', label: 'Nghe phát âm' },
              { key: 'Enter', label: 'Kiểm tra' },
            ]}
          />
        </div>
      )}

      <div className="flex justify-between items-center gap-3">
        <Button
          variant="secondary"
          onClick={() => {
            if (advanceTimer.current) clearTimeout(advanceTimer.current);
            setCurrentIdx((prev) => Math.max(0, prev - 1));
            setFeedback({});
          }}
          disabled={currentIdx === 0}
        >
          <ChevronLeft className="h-4 w-4" />
          Từ trước
        </Button>

        <Button
          onClick={() => {
            if (advanceTimer.current) clearTimeout(advanceTimer.current);
            setCurrentIdx((prev) => Math.min(vocabCards.length - 1, prev + 1));
            setFeedback({});
          }}
          disabled={currentIdx === vocabCards.length - 1}
        >
          Từ tiếp theo
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
