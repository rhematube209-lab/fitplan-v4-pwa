import * as React from "react";
import { cn } from "@/lib/utils";

export function Progress({
  value = 0,
  className,
  indicatorClassName,
}: {
  value?: number;
  className?: string;
  indicatorClassName?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-[var(--fp-track)]",
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-full bg-[var(--fp-accent)] transition-[width] duration-300",
          indicatorClassName
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Badge({
  className,
  variant = "accent",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "accent" | "muted" | "warning" | "danger";
}) {
  const styles =
    variant === "accent"
      ? "bg-[var(--fp-accent-soft)] text-[var(--fp-accent)]"
      : variant === "warning"
        ? "bg-amber-500/15 text-[var(--fp-orange)]"
        : variant === "danger"
          ? "bg-red-500/15 text-[var(--fp-danger)]"
          : "bg-[var(--fp-card2)] text-[var(--fp-muted)] border border-[var(--fp-line)]";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap",
        styles,
        className
      )}
      {...props}
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-[var(--fp-card2)]",
        className
      )}
    />
  );
}
