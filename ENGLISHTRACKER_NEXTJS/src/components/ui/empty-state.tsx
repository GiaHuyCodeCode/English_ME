import * as React from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-dashed border-border bg-surface/50 px-6 py-10 text-center flex flex-col items-center justify-center gap-3",
        className
      )}
    >
      {icon && (
        <div className="h-10 w-10 rounded-md bg-surface-elevated border border-border flex items-center justify-center text-muted-foreground" aria-hidden="true">
          {icon}
        </div>
      )}
      <div className="space-y-1 max-w-md">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {description && <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
