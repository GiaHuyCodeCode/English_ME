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
  }, [currentCard, isSubmitted, currentIdx, vocabCards.length]);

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
        <Progress value={currentIdx + 1} max={vocabCards.length} />
      </div>

      {/* 3D Flip Card */}
      <div
        role="button"
        tabIndex={0}
        aria-label={isFlipped ? `Mặt sau thẻ: ${currentCard.meaning}` : `Mặt trước thẻ: ${currentCard.word}`}
        onClick={() => setIsFlipped((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            setIsFlipped((prev) => !prev);
          }
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="relative h-72 sm:h-80 w-full cursor-pointer perspective-1000 select-none"
      >
        <div
          className={`w-full h-full duration-300 preserve-3d relative transition-transform ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front */}
          <div className="absolute inset-0 bg-surface border border-border hover:border-border-strong rounded-lg p-6 sm:p-8 flex flex-col items-center justify-center text-center backface-hidden gap-4 transition-colors">
            <div className="absolute top-3.5 right-3.5">
              <Button
                variant="secondary"
                size="icon-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSpeak(currentCard.word, 1.0, currentCard.audioUrl);
                }}
                aria-label={`Nghe phát âm ${currentCard.word}`}
              >
                <Volume2 className="h-4 w-4 text-primary" />
              </Button>
            </div>

            <div className="space-y-2">
              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                {currentCard.word}
              </div>
              {(displayPhonetic || phoneticLoading) && (
                <div className="text-sm font-mono text-primary">
                  {phoneticLoading ? '...' : displayPhonetic}
                </div>
              )}
            </div>

            <span className="text-xs text-muted-foreground">Chạm để xem nghĩa</span>
          </div>

          {/* Back */}
          <div className="absolute inset-0 bg-surface-elevated border border-border-strong rounded-lg p-6 sm:p-8 flex flex-col justify-center rotate-y-180 backface-hidden space-y-4">
            {currentCard.synonyms && currentCard.synonyms.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">Từ đồng nghĩa</span>
                <div className="flex flex-wrap gap-1.5">
                  {currentCard.synonyms.map((s, i) => (
                    <Badge key={i} variant="accent">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Định nghĩa</span>
              <div className="text-xl sm:text-2xl font-semibold text-foreground">{currentCard.meaning}</div>
            </div>

            {currentCard.example && (
              <div className="space-y-1 pt-3 border-t border-border">
                <span className="text-xs font-medium text-muted-foreground">Ví dụ</span>
                <p className="text-sm italic text-secondary-foreground leading-relaxed">
                  &quot;{currentCard.example}&quot;
                </p>
              </div>
            )}
          </div>
        </div>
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
