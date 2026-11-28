'use client';

import { getStudentAvatar, getStudentColors } from '@/lib/local-store';
import { Users, Trophy, Flag, PlayCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface GhostStudent {
  studentName: string;
  score: number;
  durationMs: number;
  submittedAt: string;
}

interface Props {
  ghosts: GhostStudent[];
  totalQuestions: number;
  currentQuestionIdx: number;
  elapsedTimeMs: number;
  currentStudentName: string;
}

export function GhostRunnerTrack({
  ghosts,
  totalQuestions,
  currentQuestionIdx,
  elapsedTimeMs,
  currentStudentName,
}: Props) {
  const rawProgress = totalQuestions > 0 ? (currentQuestionIdx / totalQuestions) * 100 : 0;
  const userProgress = Math.min(96, Math.max(2, rawProgress));
  const userAvatar = getStudentAvatar(currentStudentName);

  return (
    <Card padding="sm" className="w-full space-y-3">
      {/* Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary/15 text-primary rounded-md border border-primary/30 shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-xs sm:text-sm font-semibold text-foreground">
              Đường đua GhostRace
            </h4>
            <Badge variant="accent">{ghosts.length} đối thủ</Badge>
          </div>
        </div>

        <Badge variant="warning">
          <Trophy className="w-3.5 h-3.5" />
          Vượt Ghost để tăng tốc
        </Badge>
      </div>

      {/* Track */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 text-primary font-medium">
            <PlayCircle className="w-3.5 h-3.5" />
            Xuất phát (0%)
          </span>
          <span className="inline-flex items-center gap-1 text-success font-medium">
            <Flag className="w-3.5 h-3.5" />
            Về đích (100%)
          </span>
        </div>

        <div className="relative w-full h-11 bg-rail rounded-md border border-border flex items-center overflow-visible">
          <div className="absolute inset-x-3 inset-y-0 grid grid-cols-4 pointer-events-none opacity-25 border-t border-b border-dashed border-border" />

          {ghosts.map((ghost, idx) => {
            const rawDur = Number(ghost.durationMs || 0);
            const ghostPaceMs = rawDur > 0 ? (rawDur < 10000 ? rawDur * 1000 : rawDur) : 45000;
            const rawPct = (elapsedTimeMs / ghostPaceMs) * 100;
            const ghostPct = Math.min(96, Math.max(2, rawPct));

            const colors = getStudentColors(ghost.studentName);
            const avatar = getStudentAvatar(ghost.studentName);
            const isOvertaken = rawProgress > rawPct;
            const displaySecs = Math.max(1, Math.round(ghostPaceMs / 1000));
            const pacePerWord = totalQuestions > 0 ? Math.round(displaySecs / totalQuestions) : 0;

            let statusText = 'Sẵn sàng';
            if (rawPct >= 100) {
              statusText = 'Đã về đích';
            } else if (elapsedTimeMs > 0) {
              statusText = `Đang đua (${Math.round(rawPct)}%)`;
            }

            return (
              <div
                key={`${ghost.studentName}-${idx}`}
                className="absolute top-1/2 -translate-y-1/2 transition-all duration-300 z-20 group"
                style={{ left: `clamp(4px, calc(${ghostPct}% - 16px), calc(100% - 36px))` }}
              >
                <div
                  className={`relative flex items-center justify-center w-8 h-8 rounded-full border text-xs font-bold transition-transform group-hover:scale-110 ${isOvertaken
                    ? 'bg-surface-elevated text-muted-foreground border-border opacity-65'
                    : `${colors.bg} ${colors.text} ${colors.border}`
                    }`}
                >
                  {avatar}

                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center bg-popover text-foreground text-xs py-1.5 px-2.5 rounded-md border border-border-strong whitespace-nowrap shadow-dropdown z-50 pointer-events-none tabular-nums">
                    <span className="font-semibold text-primary">{ghost.studentName}</span>
                    <div className="flex items-center gap-1.5 text-secondary-foreground mt-0.5">
                      <span className="text-warning font-semibold">{ghost.score}/100đ</span>
                      <span>·</span>
                      <span>
                        {displaySecs}s ({pacePerWord}s/từ)
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground mt-0.5">{statusText}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Current Student Marker */}
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-all duration-200 z-30"
            style={{ left: `clamp(4px, calc(${userProgress}% - 18px), calc(100% - 38px))` }}
          >
            <div className="flex items-center justify-center w-9 h-9 rounded-full border-2 border-background bg-primary text-primary-foreground font-bold text-xs shadow-md">
              {userAvatar}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
