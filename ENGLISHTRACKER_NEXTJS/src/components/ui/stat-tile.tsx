import * as React from "react";
import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: string | number;
  context?: string;
  tone?: "default" | "accent" | "success" | "warning" | "danger";
  icon?: React.ReactNode;
  className?: string;
}

const toneClasses: Record<NonNullable<StatTileProps["tone"]>, string> = {
  default: "text-foreground",
  accent: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
};

export function StatTile({
  label,
  value,
  context,
  tone = "default",
  icon,
  className,
}: StatTileProps) {
  return (
    <div
      className={cn(
        "rounded-lg bg-surface border border-border px-4 py-3.5 flex flex-col justify-between gap-1.5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        {icon && <span className="text-muted-foreground" aria-hidden="true">{icon}</span>}
      </div>
      <div className={cn("text-2xl font-semibold tracking-tight tabular-nums", toneClasses[tone])}>
        {value}
      </div>
      {context && <p className="text-xs text-secondary-foreground tabular-nums">{context}</p>}
    </div>
  );
}
