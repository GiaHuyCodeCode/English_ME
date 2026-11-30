import { useState, useEffect } from 'react';
import { VocabCard } from '@/lib/local-store';
import { Volume2, ChevronLeft, ChevronRight, Lightbulb } from 'lucide-react';
import { usePhonetic } from '@/lib/usePhonetic';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface FlashcardBlockProps {
  vocabCards: VocabCard[];
  handleSpeak: (text: string, rate?: number, audioUrl?: string) => void;
  isSubmitted: boolean;
}

export function FlashcardBlock({ vocabCards, handleSpeak, isSubmitted }: FlashcardBlockProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentCard = vocabCards[currentIdx];
  const { phonetic: displayPhonetic, loading: phoneticLoading } = usePhonetic(
    currentCard?.word,
    currentCard?.phonetic
  );

  const handleNext = () => {
    if (currentIdx >= vocabCards.length - 1) return;
    setIsFlipped(false);
    setCurrentIdx((prev) => prev + 1);
  };

  const handlePrev = () => {
    if (currentIdx <= 0) return;
    setIsFlipped(false);
    setCurrentIdx((prev) => prev - 1);
  };

  useEffect(() => {
    if (!currentCard || isSubmitted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control') {
        handleSpeak(currentCard.word, 1.0, currentCard.audioUrl);
        return;
      }
      if (e.target instanceof Element && e.target.closest('button, a, input, select, textarea')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === 'ArrowRight' || e.code === 'Enter') {
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCard, isSubmitted, currentIdx, vocabCards.length, handleSpeak]);

  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) handleNext();
    else if (distance < -minSwipeDistance) handlePrev();
  };

  useEffect(() => {
    if (!currentCard || isSubmitted) return;
    const timer = setTimeout(() => handleSpeak(currentCard.word, 1.0, currentCard.audioUrl), 300);
    return () => clearTimeout(timer);
  }, [currentIdx, currentCard, isSubmitted, handleSpeak]);

  if (!currentCard) return null;

  const pct = Math.round(((currentIdx + 1) / vocabCards.length) * 100);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <Card variant="muted" padding="sm">
        <div className="flex items-start gap-2.5 text-xs text-secondary-foreground">
          <Lightbulb className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <span>
            Nhấn <strong className="text-foreground">Space</strong> hoặc chạm vào thẻ để lật mặt sau. Dùng phím{' '}
            <strong className="text-foreground">← / →</strong> hoặc vuốt ngang trên điện thoại để chuyển thẻ.
          </span>
        </div>
      </Card>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
          <span>
            Thẻ {currentIdx + 1} / {vocabCards.length}
          </span>
          <span className="font-mono">{pct}%</span>
        </div>
        <Progress value={pct} aria-label="Vị trí trong kệ thẻ từ" />
      </div>

      <div
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="relative pb-2"
      >
        <div aria-hidden="true" className="absolute inset-x-3 bottom-0 h-8 rounded-lg border border-border-strong bg-surface-elevated" />
        <button
          type="button"
          aria-pressed={isFlipped}
          aria-label={isFlipped ? `Quay về mặt từ: ${currentCard.meaning}` : `Lật thẻ xem nghĩa: ${currentCard.word}`}
          onClick={() => setIsFlipped((prev) => !prev)}
          className="relative flex min-h-72 w-full flex-col justify-center gap-4 break-words rounded-lg border-2 border-border-strong bg-[var(--tower-cream)] p-5 pt-14 text-left text-foreground transition-colors hover:border-primary sm:p-8 sm:pt-14"
        >
          <span className="absolute left-5 top-5 text-xs font-bold uppercase tracking-wider text-primary sm:left-8">
            {isFlipped ? 'Mặt sau' : 'Mặt trước'}
          </span>
          {isFlipped ? (
            <>
              <span className="block space-y-1">
                <span className="block text-xs font-medium text-muted-foreground">Định nghĩa</span>
                <strong className="block text-xl sm:text-2xl">{currentCard.meaning}</strong>
              </span>
              {currentCard.synonyms?.length > 0 && (
                <span className="block space-y-1.5">
                  <span className="block text-xs font-medium text-muted-foreground">Từ đồng nghĩa</span>
                  <span className="flex flex-wrap gap-1.5">
                    {currentCard.synonyms.map((s, i) => <Badge key={i} variant="accent">{s}</Badge>)}
                  </span>
                </span>
              )}
              {currentCard.example && (
                <span className="block space-y-1 border-t border-border pt-3">
                  <span className="block text-xs font-medium text-muted-foreground">Ví dụ</span>
                  <span className="block text-sm italic leading-relaxed" lang="en">&quot;{currentCard.example}&quot;</span>
                </span>
              )}
            </>
          ) : (
            <span className="block space-y-2 text-center">
              <strong lang="en" className="block font-[family-name:var(--tower-display)] text-3xl tracking-tight sm:text-4xl">
                {currentCard.word}
              </strong>
              {(displayPhonetic || phoneticLoading) && (
                <span className="block font-mono text-sm text-primary">
                  {phoneticLoading ? '...' : displayPhonetic}
                </span>
              )}
              <span className="block pt-2 text-sm text-muted-foreground">Chạm để xem nghĩa</span>
            </span>
          )}
        </button>
        <Button
          variant="secondary"
          size="icon"
          className="absolute right-3 top-3 min-h-11 min-w-11"
          onClick={() => handleSpeak(currentCard.word, 1.0, currentCard.audioUrl)}
          aria-label={`Nghe phát âm ${currentCard.word}`}
        >
          <Volume2 className="h-4 w-4 text-primary" />
        </Button>
      </div>

      {!isSubmitted && (
        <div className="flex justify-center">
          <KeyboardShortcutGuide
            shortcuts={[
              { key: 'Space', label: 'Lật thẻ' },
              { key: 'Ctrl', label: 'Nghe phát âm' },
              { key: '← / →', label: 'Chuyển thẻ' },
            ]}
          />
        </div>
      )}

      <div className="flex justify-between items-center gap-3 pt-1">
        <Button variant="secondary" onClick={handlePrev} disabled={currentIdx === 0}>
          <ChevronLeft className="h-4 w-4" />
          Thẻ trước
        </Button>

        <Button onClick={handleNext} disabled={currentIdx === vocabCards.length - 1}>
          Thẻ tiếp theo
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
