import { useState, useEffect, useRef } from 'react';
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
  const pendingPair = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(pendingPair.current), []);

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
        pendingPair.current = setTimeout(() => {
          setGameMatchedIds((prev) => [...prev, first.id, second.id]);
          setGameSelectedIds([]);

          const wordText = first.type === 'word' ? first.text : second.text;
          const card = vocabCards.find((c) => c.word === wordText);
          handleSpeak(wordText, 1.0, card?.audioUrl);
        }, 350);
      } else {
        pendingPair.current = setTimeout(() => {
          setGameSelectedIds([]);
        }, 550);
      }
    }
  };

  if (isInitializing) return null;

  const isCompleted = gameMatchedIds.length > 0 && gameMatchedIds.length === vocabCards.length * 2;
  const pct = Math.round((gameMatchedIds.length / Math.max(1, vocabCards.length * 2)) * 100);
  const [first, second] = gameSelectedIds.map((id) => gameMatchPairs.find((pair) => pair.id === id));
  const isCheckingPair = first !== undefined && second !== undefined;
  const selectedPairMatches = isCheckingPair && first.cardId === second.cardId && first.type !== second.type;

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <Card variant="muted" padding="sm" className="border-border-strong">
        <div className="flex items-start gap-2.5 text-sm text-secondary-foreground">
          <LayoutGrid className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <span>Tìm và ghép từng từ tiếng Anh với nghĩa tiếng Việt tương ứng.</span>
        </div>
      </Card>

      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs text-muted-foreground tabular-nums">
          <span role="status">
            Đã ghép: {gameMatchedIds.length / 2} / {vocabCards.length} cặp
          </span>
          <span className="font-mono">{pct}%</span>
        </div>
        <Progress value={pct} tone="success" aria-label="Tiến độ ghép từ và nghĩa" />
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
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-[var(--tower-line)] bg-[var(--tower-panel)] p-2.5 sm:grid-cols-3 sm:gap-3 sm:p-4 lg:grid-cols-4">
          {isCheckingPair && (
            <p role="status" className="sr-only">{selectedPairMatches ? 'Đúng cặp' : 'Chưa khớp, hãy thử cặp khác'}</p>
          )}
          {gameMatchPairs.map((item) => {
            const isMatched = gameMatchedIds.includes(item.id);
            const isSelected = gameSelectedIds.includes(item.id);
            const isWord = item.type === 'word';

            if (isMatched) {
              return (
                <div
                  key={item.id}
                  className="flex min-h-24 min-w-0 flex-col items-center justify-center gap-1.5 rounded-md border border-[#53705e] bg-[#243832] p-2 text-center text-sm text-[#cfe4d6] [overflow-wrap:anywhere]"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{item.text}</span>
                  <span className="sr-only">Đã ghép</span>
                </div>
              );
            }

            const isMismatching = isCheckingPair && isSelected && !selectedPairMatches;

            return (
              <button
                key={item.id}
                type="button"
                disabled={isSubmitted || isCheckingPair}
                aria-pressed={isSelected}
                onClick={() => handleGameCardClick(item)}
                className={`flex min-h-24 min-w-0 flex-col items-center justify-center gap-1.5 rounded-md border border-l-4 p-2 text-center text-sm font-medium text-[#30283a] transition-colors disabled:cursor-default [overflow-wrap:anywhere] ${
                  isMismatching
                    ? 'animate-shake border-[#b7655d] bg-[#f7dcd3] text-[#762e29]'
                    : isSelected
                      ? 'border-[var(--tower-gold)] bg-[var(--tower-gold)] font-semibold'
                      : isWord
                        ? 'border-border-strong bg-[var(--tower-cream)] font-semibold hover:bg-[#ffe5b8]'
                        : 'border-[#7e829f] bg-[#e6e3f0] hover:bg-[#f2eff8]'
                }`}
              >
                <span className="text-[0.67rem] font-bold uppercase tracking-wide opacity-80">{isWord ? 'Từ' : 'Nghĩa'}</span>
                <span lang={isWord ? 'en' : 'vi'}>{item.text}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
