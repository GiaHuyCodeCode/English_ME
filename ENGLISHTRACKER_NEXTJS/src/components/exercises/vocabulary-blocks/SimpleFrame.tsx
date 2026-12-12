'use client';

import type { ReactNode } from 'react';
import { Progress } from '@/components/ui/progress';

interface SimpleFrameProps {
  completed: number;
  total: number;
  /** The race track of an ordered (ghost) run, so the lesson still shows where the opponents are. */
  track?: ReactNode;
  children: ReactNode;
}

/** The lesson without the arena: a thin progress strip and the exercise on paper. No scene, no frame loop, no effects. */
export function SimpleFrame({ completed, total, track, children }: SimpleFrameProps) {
  return (
    <section className="tower-paper w-full min-w-0 overflow-hidden rounded-xl border border-border">
      <div className="flex items-center gap-3 px-3 pt-2.5 sm:px-5">
        <Progress
          value={completed}
          max={Math.max(1, total)}
          tone="success"
          aria-label="Tiến độ bài"
          className="h-1.5 flex-1"
        />
        <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
          {Math.min(completed, total)}/{total}
        </span>
      </div>
      {track && <div className="px-3 pt-2 sm:px-5">{track}</div>}
      <div className="w-full min-w-0 p-3 sm:px-5 sm:pb-5 sm:pt-3">{children}</div>
    </section>
  );
}
