'use client';

import { useCallback, useState } from 'react';
import { Keyboard, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { audioManager } from '@/lib/audio';
import type { VocabCard } from '@/lib/types';
import { FlashcardBlock } from './FlashcardBlock';

/** What an assigned word lesson opens with: look at the cards first, or type at once. Only the typing is scored and timed. */
export function VocabularyStart({ vocabCards, onStart }: { vocabCards: VocabCard[]; onStart: () => void }) {
  const [viewing, setViewing] = useState(false);
  const speak = useCallback((text: string, rate = 1, audioUrl?: string) => audioManager.speak(text, rate, audioUrl), []);
  const start = (
    <Button type="button" size="lg" onClick={onStart} className="min-h-11 max-sm:w-full">
      <Keyboard className="h-4 w-4" aria-hidden="true" />
      Bắt đầu gõ từ
    </Button>
  );

  if (viewing) {
    return (
      <div className="space-y-4">
        <FlashcardBlock vocabCards={vocabCards} handleSpeak={speak} isSubmitted={false} />
        <div className="mx-auto flex max-w-3xl justify-end border-t border-border pt-4">{start}</div>
      </div>
    );
  }

  return (
    <Card className="mx-auto max-w-3xl space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-foreground">Bài này có {vocabCards.length} từ</h2>
        <p className="text-sm text-secondary-foreground">Xem thẻ không tính điểm. Điểm chỉ tính khi gõ từ.</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        {start}
        <Button type="button" size="lg" variant="secondary" onClick={() => setViewing(true)} className="min-h-11 max-sm:w-full">
          <Layers className="h-4 w-4" aria-hidden="true" />
          Xem thẻ trước
        </Button>
      </div>
    </Card>
  );
}
