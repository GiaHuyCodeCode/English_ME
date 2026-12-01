import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { VocabularyRacePreview as Preview } from '@/lib/vocab-review';
import { ghostLabel } from './GhostRunnerTrack';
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
        <ul className="space-y-1 text-sm">
          {preview.opponents.map((ghost, index) => (
            <li key={ghost.studentId}>
              {index === 0 && <span className="mr-2 text-muted-foreground">Đối thủ chính</span>}
              <strong>{ghost.name}</strong> · {ghostLabel(ghost, preview.wordCount)} · {formatRaceDuration(ghost.durationMs)}
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="button" onClick={onStart} loading={starting} disabled={starting}>
        {preview.opponents.length ? 'Bắt đầu đua' : 'Lập mốc đầu tiên'}
      </Button>
    </Card>
  );
}
