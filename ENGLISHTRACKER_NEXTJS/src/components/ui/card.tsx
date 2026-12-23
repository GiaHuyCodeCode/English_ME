import * as React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "surface" | "elevated" | "interactive" | "muted";
  padding?: "none" | "sm" | "md" | "lg";
}

const variantClasses: Record<NonNullable<CardProps["variant"]>, string> = {
  surface: "bg-surface border border-border text-card-foreground",
  elevated: "bg-surface-elevated border border-border-strong text-card-foreground",
  interactive:
    "bg-surface border border-border text-card-foreground transition-colors duration-150 hover:border-border-strong hover:bg-surface-elevated/60",
  muted: "bg-muted border border-border text-card-foreground",
};

const paddingClasses: Record<NonNullable<CardProps["padding"]>, string> = {
  none: "",
  sm: "p-3.5",
  md: "p-4 md:p-5",
  lg: "p-5 md:p-6",
};

export function Card({
  className,
  variant = "surface",
  padding = "md",
  ...props
}: CardProps) {
  return (
    <div
      className={cn("rounded-lg", variantClasses[variant], paddingClasses[padding], className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-wrap items-start justify-between gap-3 mb-4 [&>div:first-child]:min-w-[min(100%,14rem)] [&>div:first-child]:flex-1", className)} {...props} />;
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-base font-semibold tracking-tight text-foreground", className)} {...props} />;
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-xs text-muted-foreground mt-0.5", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center justify-between gap-3 pt-4 mt-4 border-t border-border", className)}
      {...props}
    />
  );
}
