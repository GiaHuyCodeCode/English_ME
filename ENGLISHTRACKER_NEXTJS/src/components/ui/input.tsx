import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={error || undefined}
      className={cn(
        "w-full h-11 md:h-10 px-3.5 rounded-md bg-surface-elevated border text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary disabled:opacity-45 disabled:pointer-events-none",
        error ? "border-destructive focus-visible:ring-destructive" : "border-border hover:border-border-strong",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={error || undefined}
      className={cn(
        "w-full px-3.5 py-2.5 rounded-md bg-surface-elevated border text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary disabled:opacity-45 disabled:pointer-events-none",
        error ? "border-destructive focus-visible:ring-destructive" : "border-border hover:border-border-strong",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => (
    <select
      ref={ref}
      aria-invalid={error || undefined}
      className={cn(
        "w-full h-11 md:h-10 px-3 rounded-md bg-surface-elevated border text-sm text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary disabled:opacity-45 disabled:pointer-events-none",
        error ? "border-destructive focus-visible:ring-destructive" : "border-border hover:border-border-strong",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = "Select";

const CONTROLS: unknown[] = [Input, Textarea, Select, "input", "textarea", "select"];

/** A label is tied to its control by `htmlFor`, or on its own when the only child is one form control. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label?: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const autoId = React.useId();
  const control = !htmlFor && React.isValidElement<{ id?: string }>(children) && CONTROLS.includes(children.type) ? children : null;
  const id = htmlFor ?? (control ? control.props.id ?? autoId : undefined);
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-secondary-foreground">
          {label}
        </label>
      )}
      {control ? React.cloneElement(control, { id }) : children}
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
