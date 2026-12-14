'use client';

import { getStudentColors } from '@/lib/local-store';
import { AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MascotBadge } from '@/components/ui/MascotBadge';

interface Props {
  word: string;
  wrongStudentNames: string[];
  totalAttemptsCount?: number;
}

export function CommunityTrapBadge({ wrongStudentNames }: Props) {
  if (!wrongStudentNames || wrongStudentNames.length === 0) return null;

  return (
    <Card padding="sm" className="w-full border-warning/35 bg-warning/5 my-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2 bg-warning/15 text-warning rounded-md border border-warning/30 shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs sm:text-sm font-semibold text-foreground">
                Từ dễ nhầm lẫn trong lớp
              </span>
              <Badge variant="danger">{wrongStudentNames.length} bạn từng sai</Badge>
            </div>
            <p className="text-xs text-secondary-foreground">
              Nghe kỹ và gõ chính xác để nhận điểm thưởng vượt bẫy.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-rail px-3 py-1.5 rounded-md border border-border shrink-0">
          <span className="text-xs text-muted-foreground">Đã sai:</span>
          <div className="flex items-center -space-x-1.5">
            {wrongStudentNames.map((studentName, idx) => {
              const colors = getStudentColors(studentName);
              return (
                <div
                  key={`${studentName}-${idx}`}
                  title={`${studentName} từng làm sai từ này`}
                  className={`w-7 h-7 rounded-full flex items-center justify-center border text-xs font-bold ${colors.bg} ${colors.text} ${colors.border}`}
                >
                  <MascotBadge name={studentName} size={22} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
