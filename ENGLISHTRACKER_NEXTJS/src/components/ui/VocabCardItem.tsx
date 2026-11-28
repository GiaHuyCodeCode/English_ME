'use client';

import { Volume2, Clock } from 'lucide-react';
import { VocabCard, VocabProgress } from '@/lib/local-store';
import { formatDDMMYYYY, cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const LIBRARY_STAGE_CONFIG = [
  { label: 'Chưa học', bar: 'bg-muted-foreground/40', variant: 'neutral' as const, interval: '—' },
  { label: 'Stage 1', bar: 'bg-destructive', variant: 'danger' as const, interval: '1 ngày' },
  { label: 'Stage 2', bar: 'bg-warning', variant: 'warning' as const, interval: '3 ngày' },
  { label: 'Stage 3', bar: 'bg-warning/75', variant: 'warning' as const, interval: '7 ngày' },
  { label: 'Stage 4', bar: 'bg-primary', variant: 'accent' as const, interval: '14 ngày' },
  { label: 'Master (Stage 5)', bar: 'bg-success', variant: 'success' as const, interval: '30 ngày' },
];

export function VocabCardItem({
  card,
  progress,
  speakingWord,
  onSpeak,
}: {
  card: VocabCard;
  progress?: VocabProgress;
  speakingWord: string | null;
  onSpeak: (word: string) => void;
}) {
  const stage = progress ? progress.stage : 0;
  const cfg = LIBRARY_STAGE_CONFIG[stage] || LIBRARY_STAGE_CONFIG[0];
  const nextReview = progress ? new Date(progress.nextReviewDate) : null;
  const isDue = nextReview ? nextReview <= new Date() : true;

  return (
    <Card
      padding="none"
      className={cn(
        'flex flex-col justify-between overflow-hidden',
        isDue && stage > 0 ? 'border-warning/40' : 'border-border'
      )}
    >
      <div className={cn('h-1 w-full', cfg.bar)} />

      <div className="p-4 md:p-5 space-y-2.5 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="text-lg font-semibold text-foreground truncate">{card.word}</h3>
            <button
              type="button"
              onClick={() => onSpeak(card.word)}
              aria-label={`Nghe phát âm từ ${card.word}`}
              className={cn(
                'h-8 w-8 rounded-md flex items-center justify-center transition-colors shrink-0 cursor-pointer',
                speakingWord === card.word
                  ? 'bg-primary/15 text-primary'
                  : 'bg-surface-elevated text-muted-foreground hover:text-foreground'
              )}
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <Badge variant={cfg.variant}>{cfg.label}</Badge>
            {isDue && stage > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-warning font-medium">
                <Clock className="h-3 w-3" />
                Đến hạn ôn
              </span>
            )}
          </div>
        </div>

        {card.phonetic && <p className="text-xs font-mono text-primary">{card.phonetic}</p>}
        <p className="text-sm text-foreground leading-relaxed">{card.meaning}</p>

        {card.synonyms && card.synonyms.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {card.synonyms.map((syn) => (
              <Badge key={syn} variant="neutral">
                {syn}
              </Badge>
            ))}
          </div>
        )}

        {card.example && (
          <p className="text-xs text-secondary-foreground bg-rail border border-border px-3 py-2 rounded-md leading-relaxed">
            &ldquo;{card.example}&rdquo;
          </p>
        )}
      </div>

      <div className="px-4 md:px-5 py-3 border-t border-border bg-rail/50 flex items-center justify-between text-xs text-muted-foreground tabular-nums">
        <span>
          Ôn gần nhất: {progress?.lastReviewed ? formatDDMMYYYY(progress.lastReviewed) : 'Chưa ôn'}
        </span>
        <span className="font-mono">
          {cfg.interval !== '—' ? `Chu kỳ ${cfg.interval}` : 'Chưa bắt đầu'}
        </span>
      </div>
    </Card>
  );
}
