import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { VocabularyRacePreview as Preview } from '@/lib/vocab-review';
import { formatOpponentName, formatOpponentSubtitle } from './opponent-display';
import { formatRaceDuration } from './race-progress';

export function VocabularyRacePreview({ preview, starting, error, onStart }: {
  preview: Preview;
  starting: boolean;
  error?: string;
  onStart: () => void;
}) {
  return (
    <Card className="space-y-3">
      <h2 className="text-lg font-bold text-foreground">{preview.title || 'Đua từ vựng'}</h2>
      <p className="text-sm text-secondary-foreground">{preview.mode === 'dictation' ? 'Nghe–gõ' : 'Trắc nghiệm'} · {preview.wordCount} từ</p>
      {preview.opponents.length > 0 && (
        <ul className='space-y-1.5 text-sm'>
          {preview.opponents.map((ghost, index) => {
            const displayName = formatOpponentName(ghost.name);
            const subtitle = formatOpponentSubtitle(ghost, preview.wordCount);
            return (
              <li key={ghost.studentId} className='flex flex-wrap items-center gap-1.5'>
                {index === 0 && <span className='text-muted-foreground'>Đối thủ chính</span>}
                <strong>{displayName}</strong>
                {subtitle && <span className='text-secondary-foreground'>{subtitle}</span>}
                <span className='text-muted-foreground'>· {formatRaceDuration(ghost.durationMs)}</span>
              </li>
            );
          })}
        </ul>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="button" onClick={onStart} loading={starting} disabled={starting}>
        {preview.opponents.length ? 'Bắt đầu đấu' : 'Vào đấu'}
      </Button>
    </Card>
  );
}
