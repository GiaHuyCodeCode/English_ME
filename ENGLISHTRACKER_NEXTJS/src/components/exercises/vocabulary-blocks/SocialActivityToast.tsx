'use client';

import { useState, useEffect } from 'react';
import { getStudentColors, sendPeerEncouragement } from '@/lib/local-store';
import { ThumbsUp, Flame, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MascotBadge } from '@/components/ui/MascotBadge';

interface ToastItem {
  id: string;
  studentName: string;
  score: number;
  submittedAt: string;
  assignmentTitle: string;
}

interface Props {
  toasts: ToastItem[];
  currentStudentName: string;
}

export function SocialActivityToast({ toasts, currentStudentName }: Props) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [encouragedMap, setEncouragedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (toasts.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % toasts.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [toasts.length]);

  if (!toasts || toasts.length === 0) return null;

  const currentToast = toasts[currentIdx];
  if (!currentToast || currentToast.studentName === currentStudentName) return null;

  const colors = getStudentColors(currentToast.studentName);
  const isReacted = encouragedMap[currentToast.id];

  const handleEncourage = (type: 'clap' | 'fire') => {
    sendPeerEncouragement(currentStudentName, currentToast.studentName, type);
    setEncouragedMap((prev) => ({ ...prev, [currentToast.id]: true }));
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm">
      <Card variant="elevated" padding="sm" className="shadow-overlay flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center border font-bold text-xs shrink-0 ${colors.bg} ${colors.text} ${colors.border}`}
          >
            <MascotBadge name={currentToast.studentName} size={28} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-foreground">{currentToast.studentName}</span>
              <Badge variant="success">{currentToast.score}/100đ</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              Vừa hoàn thành <span className="text-secondary-foreground font-medium">{currentToast.assignmentTitle}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isReacted ? (
            <Badge variant="success">
              <CheckCircle2 className="w-3 h-3" />
              Đã khen
            </Badge>
          ) : (
            <>
              <Button
                variant="secondary"
                size="icon-sm"
                onClick={() => handleEncourage('clap')}
                title="Động viên"
                aria-label="Gửi lời khen"
              >
                <ThumbsUp className="w-3.5 h-3.5 text-primary" />
              </Button>
              <Button
                variant="secondary"
                size="icon-sm"
                onClick={() => handleEncourage('fire')}
                title="Tiếp lửa"
                aria-label="Gửi cổ vũ"
              >
                <Flame className="w-3.5 h-3.5 text-warning" />
              </Button>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
