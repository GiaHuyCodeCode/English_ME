import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors duration-150 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-45 active:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground font-semibold hover:bg-primary/90",
        secondary:
          "bg-surface-elevated text-foreground border border-border hover:border-border-strong hover:bg-surface-elevated/80",
        outline:
          "border border-border bg-transparent text-foreground hover:bg-surface-elevated hover:border-border-strong",
        ghost:
          "bg-transparent text-secondary-foreground hover:bg-surface-elevated hover:text-foreground",
        destructive:
          "bg-destructive/15 text-destructive border border-destructive/30 hover:bg-destructive/25",
        success:
          "bg-success/15 text-success border border-success/30 hover:bg-success/25",
        link:
          "text-primary underline-offset-4 hover:underline p-0 h-auto min-h-0",
      },
      size: {
        sm: "h-9 md:h-8 px-3 text-xs rounded-sm",
        md: "h-11 md:h-9 px-4 text-sm rounded-md",
        lg: "h-11 px-5 text-sm rounded-md",
        icon: "h-11 w-11 md:h-9 md:w-9 p-0 rounded-md",
        "icon-sm": "h-9 w-9 md:h-8 md:w-8 p-0 rounded-sm",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading = false, disabled, children, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
