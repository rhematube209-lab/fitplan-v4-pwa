import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  accentTop = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { accentTop?: boolean }) {
  return (
    <div
      className={cn(
        "fp-card p-4",
        accentTop && "fp-card-accent-top",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center justify-between gap-3 mb-3", className)}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      className={cn(
        "text-[16px] font-bold tracking-[-0.02em] leading-snug text-[var(--fp-text)]",
        className
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-xs text-[var(--fp-muted)] leading-relaxed", className)}
      {...props}
    />
  );
}
