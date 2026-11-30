'use client';

import { Card } from '@/components/ui/card';
import { formatDurationCompact } from '@/lib/copy';
import { getStudentAvatar, getStudentColors } from '@/lib/local-store';

export interface GhostOpponent {
  studentId: string;
  name: string;
  avatar: string;
  score: number;
  durationMs: number;
}

interface GhostRaceProps {
  ghosts: GhostOpponent[];
  elapsedTimeMs: number;
  currentStudentName: string;
}

interface TrackProps extends GhostRaceProps {
  totalQuestions: number;
  completedQuestions: number;
}

function savedOpponents(ghosts: GhostOpponent[]) {
  return ghosts.filter(({ durationMs }) => Number.isFinite(durationMs) && durationMs > 0).slice(0, 3);
}

export function GhostRunnerTrack({
  ghosts,
  totalQuestions,
  completedQuestions,
  elapsedTimeMs,
  currentStudentName,
}: TrackProps) {
  const opponents = savedOpponents(ghosts);
  if (opponents.length === 0 || totalQuestions <= 0) return null;

  const lanes = [
    {
      id: 'current',
      name: currentStudentName || 'Bạn',
      avatar: getStudentAvatar(currentStudentName),
      label: `Bạn · ${completedQuestions}/${totalQuestions} từ`,
      progress: completedQuestions / totalQuestions,
    },
    ...opponents.map((ghost) => ({
      id: ghost.studentId,
      name: ghost.name,
      avatar: ghost.avatar || getStudentAvatar(ghost.name),
      label: 'Lượt đã chơi',
      progress: elapsedTimeMs / ghost.durationMs,
    })),
  ];

  return (
    <section aria-label="Đường đua từ vựng" className="rounded-md border border-border bg-surface/95 px-2 py-1.5">
      <ul className="space-y-1.5">
        {lanes.map(({ id, name, avatar, label, progress }) => {
          const percent = Math.round(Math.max(0, Math.min(1, progress)) * 100);
          const colors = getStudentColors(name);
          return (
            <li key={id} className="grid grid-cols-[auto_minmax(0,1fr)_minmax(3rem,32%)] items-center gap-1.5 text-xs sm:grid-cols-[auto_minmax(0,1fr)_minmax(6rem,45%)] sm:gap-2">
              <span aria-hidden="true" className={`grid size-6 place-items-center rounded-full border ${colors.bg} ${colors.text} ${colors.border}`}>
                {avatar}
              </span>
              <span className="min-w-0 text-secondary-foreground">
                <span className="font-semibold text-foreground">{name}</span>{' · '}{label}
              </span>
              <div
                role="progressbar"
                aria-label={`${name} · ${label}`}
                aria-valuenow={percent}
                className="h-2 overflow-hidden rounded-full border border-border bg-rail"
              >
                <div
                  className={`h-full rounded-full transition-[width] ease-linear motion-reduce:transition-none ${id === 'current' ? 'bg-primary duration-200' : 'bg-success duration-1000'}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function GhostRaceResults({ ghosts, elapsedTimeMs, currentStudentName, score }: GhostRaceProps & { score: number }) {
  const opponents = savedOpponents(ghosts);
  if (opponents.length === 0 || !Number.isFinite(elapsedTimeMs) || elapsedTimeMs <= 0) return null;

  const ranked = [
    { studentId: 'current', name: currentStudentName || 'Bạn', score, durationMs: elapsedTimeMs },
    ...opponents,
  ].sort((a, b) => b.score - a.score || a.durationMs - b.durationMs);

  return (
    <Card className="space-y-2">
      <h3 className="font-semibold text-foreground">Kết quả đua từ vựng</h3>
      <ol className="list-inside list-decimal space-y-1 text-sm text-secondary-foreground">
        {ranked.map(({ studentId, name, score, durationMs }) => (
          <li key={studentId}>
            <span className="font-semibold text-foreground">{name}</span>{' · '}
            {studentId === 'current' ? 'Bạn' : 'Lượt đã chơi'}{' · '}{score}%{' · '}{formatDurationCompact(durationMs)}
          </li>
        ))}
      </ol>
    </Card>
  );
}
