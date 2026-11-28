import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums",
  {
    variants: {
      variant: {
        neutral: "bg-surface-elevated border-border text-secondary-foreground",
        accent: "bg-primary/12 border-primary/30 text-primary",
        success: "bg-success/12 border-success/30 text-success",
        warning: "bg-warning/12 border-warning/30 text-warning",
        danger: "bg-destructive/12 border-destructive/30 text-destructive",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
