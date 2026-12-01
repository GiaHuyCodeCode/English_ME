import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExerciseTimerProps {
  isRunning: boolean;
  isPaused?: boolean;
  className?: string;
}

export function ExerciseTimer({ isRunning, isPaused = false, className = '' }: ExerciseTimerProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const activelyTicking = isRunning && !isPaused;

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (activelyTicking) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activelyTicking]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-surface text-muted-foreground font-mono text-xs tabular-nums',
        className
      )}
    >
      <Clock className={cn('h-3.5 w-3.5', activelyTicking ? 'text-primary' : 'text-muted-foreground')} />
      <span className={activelyTicking ? 'text-foreground font-medium' : ''}>{formatTime(elapsedSeconds)}</span>
    </div>
  );
}
