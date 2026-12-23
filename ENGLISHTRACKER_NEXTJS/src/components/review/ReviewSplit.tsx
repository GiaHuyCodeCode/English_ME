import type { ReactNode } from 'react';

/** Result pages: what to study again on the left, the class ranking on the right; one column below 1024px. */
export function ReviewSplit({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  if (!aside) return <div className="space-y-6">{children}</div>;
  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-10">
      <div className="min-w-0 space-y-6">{children}</div>
      <aside className="min-w-0">{aside}</aside>
    </div>
  );
}
