import { useState, useEffect } from 'react';
import { VocabCard } from '@/lib/local-store';
import { LayoutGrid, CheckCircle2, Trophy } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface MatchGameBlockProps {
  vocabCards: VocabCard[];
  gameMatchedIds: string[];
  setGameMatchedIds: React.Dispatch<React.SetStateAction<string[]>>;
  handleSpeak: (text: string, rate?: number, audioUrl?: string) => void;
  isSubmitted: boolean;
}

export function MatchGameBlock({
  vocabCards,
  gameMatchedIds,
  setGameMatchedIds,
  handleSpeak,
  isSubmitted,
}: MatchGameBlockProps) {
  const [gameMatchPairs, setGameMatchPairs] = useState<
    { id: string; text: string; type: 'word' | 'meaning'; cardId: string }[]
  >([]);
  const [gameSelectedIds, setGameSelectedIds] = useState<string[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    if (vocabCards.length === 0) return;

    if (isInitializing) {
      const pairs: { id: string; text: string; type: 'word' | 'meaning'; cardId: string }[] = [];
      vocabCards.forEach((c) => {
        pairs.push({ id: `w_${c.id}`, text: c.word, type: 'word', cardId: c.id });
        pairs.push({ id: `m_${c.id}`, text: c.meaning, type: 'meaning', cardId: c.id });
      });
      setGameMatchPairs(pairs.sort(() => Math.random() - 0.5));
      setIsInitializing(false);
    }
  }, [vocabCards, isInitializing]);

  const handleGameCardClick = (item: { id: string; text: string; type: 'word' | 'meaning'; cardId: string }) => {
    if (gameMatchedIds.includes(item.id) || isSubmitted) return;

    if (gameSelectedIds.includes(item.id)) {
      setGameSelectedIds([]);
      return;
    }

    const newSelected = [...gameSelectedIds, item.id];
    setGameSelectedIds(newSelected);

    if (newSelected.length === 2) {
      const first = gameMatchPairs.find((p) => p.id === newSelected[0]);
      const second = gameMatchPairs.find((p) => p.id === newSelected[1]);

      if (first && second && first.cardId === second.cardId && first.type !== second.type) {
        setTimeout(() => {
          setGameMatchedIds((prev) => [...prev, first.id, second.id]);
          setGameSelectedIds([]);

          const wordText = first.type === 'word' ? first.text : second.text;
          const card = vocabCards.find((c) => c.word === wordText);
          handleSpeak(wordText, 1.0, card?.audioUrl);
        }, 350);
      } else {
        setTimeout(() => {
          setGameSelectedIds([]);
        }, 550);
      }
    }
  };

  if (isInitializing) return null;

  const isCompleted = gameMatchedIds.length > 0 && gameMatchedIds.length === vocabCards.length * 2;
  const pct = Math.round((gameMatchedIds.length / Math.max(1, vocabCards.length * 2)) * 100);

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <Card variant="muted" padding="sm">
        <div className="flex items-start gap-2.5 text-sm text-secondary-foreground">
          <LayoutGrid className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <span>Tìm và ghép từng từ tiếng Anh với nghĩa tiếng Việt tương ứng.</span>
        </div>
      </Card>

      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs text-muted-foreground tabular-nums">
          <span>
            Đã ghép: {gameMatchedIds.length / 2} / {vocabCards.length} cặp
          </span>
          <span className="font-mono">{pct}%</span>
        </div>
        <Progress value={gameMatchedIds.length} max={Math.max(1, vocabCards.length * 2)} tone="success" />
      </div>

      {isCompleted ? (
        <Card padding="lg" className="text-center border-success/40 bg-success/5 space-y-4">
          <div className="w-14 h-14 bg-success/15 rounded-full mx-auto flex items-center justify-center border border-success/30">
            <Trophy className="h-7 w-7 text-success" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-foreground">Hoàn thành ghép cặp</h3>
            <p className="text-sm text-secondary-foreground">
              Bạn đã ghép đúng toàn bộ {vocabCards.length} cặp từ vựng.
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {gameMatchPairs.map((item) => {
            const isMatched = gameMatchedIds.includes(item.id);
            const isSelected = gameSelectedIds.includes(item.id);
            const isWord = item.type === 'word';

            if (isMatched) {
              return (
                <div
                  key={item.id}
                  className="h-24 sm:h-28 rounded-md border border-success/20 bg-success/5 flex items-center justify-center pointer-events-none"
                >
                  <CheckCircle2 className="h-6 w-6 text-success/60" />
                </div>
              );
            }

            const isMismatching = gameSelectedIds.length === 2 && isSelected;

            return (
              <button
                key={item.id}
                type="button"
                disabled={isSubmitted || (gameSelectedIds.length === 2 && !isSelected)}
                onClick={() => handleGameCardClick(item)}
                className={`h-24 sm:h-28 p-3 rounded-md border text-sm font-medium flex items-center justify-center text-center transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-primary/15 border-primary text-foreground font-semibold'
                    : isMismatching
                      ? 'animate-shake border-destructive bg-destructive/15 text-destructive'
                      : isWord
                        ? 'bg-surface border-border hover:border-border-strong text-foreground font-semibold'
                        : 'bg-rail border-border hover:border-border-strong text-secondary-foreground hover:text-foreground'
                }`}
              >
                <span className="line-clamp-3">{item.text}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
