import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-[13px] font-semibold transition-all cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--fp-accent)] focus-visible:outline-offset-2 active:scale-[0.985]",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] hover:opacity-92 shadow-sm",
        secondary:
          "bg-[var(--fp-card2)] text-[var(--fp-text)] border border-[var(--fp-line)] hover:opacity-90",
        outline:
          "border border-[var(--fp-line)] bg-[var(--fp-card)] text-[var(--fp-text)] hover:bg-[var(--fp-card2)]",
        ghost:
          "bg-transparent text-[var(--fp-text)] hover:bg-[var(--fp-card2)]",
        destructive:
          "bg-[var(--fp-danger)] text-white hover:opacity-90",
        link: "text-[var(--fp-accent)] underline-offset-4 hover:underline p-0 h-auto min-h-0",
      },
      size: {
        default: "min-h-[44px] px-4 py-2.5",
        sm: "min-h-[36px] px-3 py-1.5 text-xs rounded-lg",
        lg: "min-h-[48px] px-5 py-3 text-sm",
        icon: "h-10 w-10 min-h-[40px] p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";
