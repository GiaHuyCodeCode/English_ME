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
        <ul className='space-y-1.5 text-sm'>
          {preview.opponents.map((ghost, index) => {
            const isCoachOrSim = Boolean(ghost.isCoach || ghost.kind === 'simulated');
            return (
              <li key={ghost.studentId} className='flex flex-wrap items-center gap-1.5'>
                {index === 0 && <span className='text-muted-foreground'>Đối thủ chính</span>}
                <strong>{ghost.name}</strong>
                {isCoachOrSim ? (
                  <span className='rounded border border-warning/40 bg-warning/15 px-1.5 py-0.5 text-xs font-semibold text-warning'>
                    Ghost Chuẩn HLV · Mốc mô phỏng
                  </span>
                ) : (
                  <span className='text-secondary-foreground'>{ghostLabel(ghost, preview.wordCount)}</span>
                )}
                <span className='text-muted-foreground'>· {formatRaceDuration(ghost.durationMs)}</span>
              </li>
            );
          })}
        </ul>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="button" onClick={onStart} loading={starting} disabled={starting}>
        {preview.opponents.length ? 'Bắt đầu đua' : 'Lập mốc đầu tiên'}
      </Button>
    </Card>
  );
}
