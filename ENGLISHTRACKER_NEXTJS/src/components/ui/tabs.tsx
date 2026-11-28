"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

interface TabsProps<T extends string = string> {
  items: TabOption<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
  className?: string;
  variant?: "underline" | "segmented";
}

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  ariaLabel = "Điều hướng mục",
  className,
  variant = "underline",
}: TabsProps<T>) {
  if (variant === "segmented") {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          "inline-flex flex-wrap items-center gap-1 rounded-md bg-rail border border-border p-1",
          className
        )}
      >
        {items.map((item) => {
          const active = item.id === value;
          return (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onChange(item.id)}
              className={cn(
                "inline-flex items-center gap-2 min-h-[36px] px-3 py-1.5 rounded-sm text-xs font-medium transition-colors duration-150 cursor-pointer",
                active
                  ? "bg-surface-elevated text-foreground border border-border-strong"
                  : "text-muted-foreground hover:text-foreground border border-transparent"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
              {typeof item.count === "number" && (
                <span
                  className={cn(
                    "font-mono text-xs tabular-nums px-1.5 py-0.2 rounded-sm",
                    active ? "bg-primary/15 text-primary" : "bg-surface text-muted-foreground"
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn("flex items-center gap-1 border-b border-border overflow-x-auto", className)}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative inline-flex items-center gap-2 min-h-[42px] px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer border-b-2 -mb-px",
              active
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border-strong"
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "font-mono text-xs tabular-nums px-1.5 py-0.5 rounded-sm",
                  active ? "bg-primary/15 text-primary" : "bg-surface-elevated text-muted-foreground"
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
