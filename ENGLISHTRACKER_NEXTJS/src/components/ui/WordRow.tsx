'use client';

import { useId, useState } from 'react';
import { ChevronDown, Volume2 } from 'lucide-react';
import type { VocabCard, VocabProgress } from '@/lib/types';
import { WordDetail } from '@/components/ui/WordDetail';
import { MEMORY_STAGES, isWordDue } from '@/lib/memory-stages';
import { cn, formatDDMMYYYY } from '@/lib/utils';

/** Five steps, filled up to the stage the word has reached. */
export function StagePips({ stage }: { stage: number }) {
  return (
    <span className="flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((step) => (
        <span key={step} className={cn('h-2.5 w-1.5 rounded-[2px]', step <= stage ? (stage >= 5 ? 'bg-success' : 'bg-primary') : 'bg-border')} />
      ))}
    </span>
  );
}

/** One word on one line; a tap opens what the card teaches and the review dates. */
export function WordRow({
  card,
  progress,
  speaking,
  onSpeak,
}: {
  card: VocabCard;
  progress?: VocabProgress;
  speaking: boolean;
  onSpeak: (word: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const stage = Math.max(0, Math.min(5, Math.trunc(progress?.stage ?? 0)));
  const due = isWordDue(progress);

  return (
    <li className="border-b border-border">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onSpeak(card.word)}
          aria-label={`Nghe phát âm từ ${card.word}`}
          className={cn(
            'grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-md transition-colors hover:bg-surface-elevated',
            speaking ? 'text-primary' : 'text-muted-foreground',
          )}
        >
          <Volume2 className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-[52px] min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-surface-elevated/60"
        >
          <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-3">
            <span className="block break-words text-base font-semibold text-foreground sm:w-40 sm:shrink-0">{card.word}</span>
            <span className="block break-words text-sm text-secondary-foreground">{card.meaning}</span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1 text-xs text-secondary-foreground">
            <StagePips stage={stage} />
            <span className={due ? 'font-semibold text-warning' : undefined}>{due ? 'Đến hạn' : MEMORY_STAGES[stage].label}</span>
          </span>
          <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none', open && 'rotate-180')} aria-hidden="true" />
        </button>
      </div>
      <div id={panelId} hidden={!open} className="space-y-1.5 pb-4 pl-14 pr-3 text-sm text-secondary-foreground">
        {card.phonetic && <p className="font-mono text-primary">{card.phonetic}</p>}
        {card.detail ? (
          <WordDetail card={card} />
        ) : (
          <>
            {card.example && <p className="leading-relaxed text-foreground">&ldquo;{card.example}&rdquo;</p>}
            {card.synonyms && card.synonyms.length > 0 && <p>Từ gần nghĩa: {card.synonyms.join(', ')}</p>}
          </>
        )}
        <p className="tabular-nums">
          {stage === 0
            ? 'Bạn chưa học từ này.'
            : `${MEMORY_STAGES[stage].label}, ôn lại sau ${MEMORY_STAGES[stage].interval}. Ôn gần nhất: ${progress?.lastReviewed ? formatDDMMYYYY(progress.lastReviewed) : 'chưa có'}.`}
        </p>
      </div>
    </li>
  );
}
