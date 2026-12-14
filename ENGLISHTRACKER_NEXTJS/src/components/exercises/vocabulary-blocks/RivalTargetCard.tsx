'use client';

import { useState } from 'react';
import { getStudentColors } from '@/lib/local-store';
import { Swords, ChevronDown, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MascotBadge } from '@/components/ui/MascotBadge';

interface GhostStudent {
  studentName: string;
  score: number;
  durationMs: number;
  submittedAt: string;
}

interface Props {
  ghosts: GhostStudent[];
  selectedRival: GhostStudent | null;
  onSelectRival: (rival: GhostStudent | null) => void;
  userScore?: number | null;
}

export function RivalTargetCard({
  ghosts,
  selectedRival,
  onSelectRival,
  userScore,
}: Props) {
  const [isOpenSelect, setIsOpenSelect] = useState(false);

  if (!ghosts || ghosts.length === 0) return null;

  const isBeaten =
    userScore !== undefined && userScore !== null && selectedRival && userScore > selectedRival.score;

  return (
    <Card padding="sm" className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 bg-primary/15 text-primary rounded-md border border-primary/30 shrink-0">
            <Swords className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-foreground">
              Thách đấu đối thủ mục tiêu (1v1)
            </div>
            {selectedRival ? (
              <p className="text-xs text-secondary-foreground truncate tabular-nums">
                Mục tiêu: vượt <span className="font-semibold text-warning">{selectedRival.score}/100đ</span> của{' '}
                <span className="font-semibold text-primary">{selectedRival.studentName}</span>
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Chọn một bạn đã nộp bài để làm mốc thi đấu
              </p>
            )}
          </div>
        </div>

        <div className="relative">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsOpenSelect(!isOpenSelect)}
          >
            {selectedRival ? (
              <span className="flex items-center gap-1.5">
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                    getStudentColors(selectedRival.studentName).bg
                  } ${getStudentColors(selectedRival.studentName).text}`}
                >
                  <MascotBadge name={selectedRival.studentName} size={16} />
                </span>
                <span>{selectedRival.studentName}</span>
              </span>
            ) : (
              <span>Chọn đối thủ</span>
            )}
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
          </Button>

          {isOpenSelect && (
            <div className="absolute right-0 top-full mt-1 w-52 bg-popover border border-border-strong rounded-md shadow-dropdown py-1 z-30 max-h-52 overflow-y-auto">
              <button
                type="button"
                onClick={() => {
                  onSelectRival(null);
                  setIsOpenSelect(false);
                }}
                className="w-full text-left px-3 py-2 text-xs text-muted-foreground hover:bg-surface-elevated cursor-pointer"
              >
                Không chọn đối thủ
              </button>
              {ghosts.map((ghost) => {
                const colors = getStudentColors(ghost.studentName);
                return (
                  <button
                    key={ghost.studentName}
                    type="button"
                    onClick={() => {
                      onSelectRival(ghost);
                      setIsOpenSelect(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-surface-elevated transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${colors.bg} ${colors.text}`}
                      >
                        <MascotBadge name={ghost.studentName} size={16} />
                      </span>
                      <span className="font-medium text-foreground">{ghost.studentName}</span>
                    </span>
                    <span className="text-xs text-warning font-mono font-semibold tabular-nums">
                      {ghost.score}đ
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {isBeaten && (
        <div className="bg-success/10 border border-success/30 rounded-md p-2.5 flex items-center gap-2 text-xs text-success font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Xuất sắc, bạn đã vượt qua điểm số của {selectedRival.studentName}.</span>
        </div>
      )}
    </Card>
  );
}
