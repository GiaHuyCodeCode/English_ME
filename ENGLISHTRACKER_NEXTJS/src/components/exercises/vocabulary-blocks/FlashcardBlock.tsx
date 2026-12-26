import { useState, useEffect, useRef } from 'react';
import { VocabCard } from '@/lib/local-store';
import { Volume2, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePhonetic } from '@/lib/usePhonetic';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { WordDetail } from '@/components/ui/WordDetail';
import { Badge } from '@/components/ui/badge';
import { LANGUAGE } from '@/lib/language';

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

  // Swipe left/right to change card. A mostly-horizontal drag is ours (the card area is `touch-pan-y`, so the page does
  // not slide sideways); a mostly-vertical one is left alone so the page can still scroll.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.targetTouches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = start.x - t.clientX;
    const dy = start.y - t.clientY;
    if (Math.abs(dx) < minSwipeDistance || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (dx > 0) handleNext();
    else handlePrev();
  };

  useEffect(() => {
    if (!currentCard || isSubmitted) return;
    const timer = setTimeout(() => handleSpeak(currentCard.word, 1.0, currentCard.audioUrl), 300);
    return () => clearTimeout(timer);
  }, [currentIdx, currentCard, isSubmitted, handleSpeak]);

  if (!currentCard) return null;

  const pct = Math.round(((currentIdx + 1) / vocabCards.length) * 100);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-3">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
          <span>
            Thẻ {currentIdx + 1} / {vocabCards.length}
            <span className="ml-2 hidden sm:inline">· Space lật thẻ, ← / → chuyển thẻ</span>
            <span className="ml-2 sm:hidden">· Chạm để lật, vuốt ngang để chuyển</span>
          </span>
          <span className="font-mono">{pct}%</span>
        </div>
        <Progress value={pct} aria-label="Vị trí trong kệ thẻ từ" />
      </div>

      <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} className="relative touch-pan-y overscroll-x-none select-none">
        <button
          type="button"
          aria-pressed={isFlipped}
          aria-label={isFlipped ? undefined : `Lật thẻ xem nghĩa: ${currentCard.word}`}
          onClick={() => setIsFlipped((prev) => !prev)}
          // The card keeps one steady size (a share of the screen) so the buttons below never move; long backs scroll inside it.
          className="relative flex h-[clamp(15rem,46dvh,26rem)] w-full flex-col gap-3 [justify-content:safe_center] overflow-y-auto break-words rounded-lg border-2 border-border-strong bg-[var(--tower-cream)] p-4 pt-12 text-left text-foreground transition-colors hover:border-primary sm:p-6 sm:pt-12"
        >
          <span className="absolute left-4 top-4 text-xs font-bold uppercase tracking-wider text-primary sm:left-6">
            {isFlipped ? 'Mặt sau' : 'Mặt trước'}
          </span>
          {isFlipped ? (
            <>
              <span className="block space-y-1">
                <span className="block text-xs font-medium text-muted-foreground">Định nghĩa</span>
                <strong className="block text-xl sm:text-2xl">{currentCard.meaning}</strong>
              </span>
              {currentCard.detail ? (
                <WordDetail card={currentCard} />
              ) : (
                <>
                  {currentCard.synonyms?.length > 0 && (
                    <span className="block space-y-1.5">
                      <span className="block text-xs font-medium text-muted-foreground">Từ đồng nghĩa</span>
                      <span className="flex flex-wrap gap-1.5">
                        {currentCard.synonyms.map((s, i) => <Badge key={i} variant="accent">{s}</Badge>)}
                      </span>
                    </span>
                  )}
                  {currentCard.example && (
                    <span className="block space-y-1 border-t border-border pt-2">
                      <span className="block text-xs font-medium text-muted-foreground">Ví dụ</span>
                      <span className="block text-sm italic leading-relaxed" lang={LANGUAGE.htmlLang}>&quot;{currentCard.example}&quot;</span>
                    </span>
                  )}
                </>
              )}
            </>
          ) : (
            <span className="block space-y-2 text-center">
              <strong lang={LANGUAGE.htmlLang} className="block font-sans text-3xl font-bold tracking-tight sm:text-4xl">
                {currentCard.word}
              </strong>
              {(displayPhonetic || phoneticLoading) && (
                <span className="block font-mono text-sm text-primary">
                  {phoneticLoading ? '...' : displayPhonetic}
                </span>
              )}
              <span className="block pt-1 text-sm text-muted-foreground">Chạm để xem nghĩa</span>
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

      <div className="flex items-center justify-between gap-3">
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
