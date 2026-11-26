"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  className,
  children,
  title,
  subtitle,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  title: string;
  subtitle?: string;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--fp-overlay)] backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out" />
      <DialogPrimitive.Content
        className={cn(
          "fixed z-50 w-full bg-[var(--fp-card)] text-[var(--fp-text)] border border-[var(--fp-line)] shadow-2xl",
          "bottom-0 left-0 right-0 max-h-[90dvh] overflow-y-auto rounded-t-[22px] p-5 pb-[calc(22px+env(safe-area-inset-bottom))]",
          "md:bottom-auto md:left-1/2 md:top-1/2 md:max-w-[520px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[20px]",
          "focus:outline-none",
          className
        )}
        {...props}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            {subtitle && (
              <div className="text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--fp-muted)] mb-0.5">
                {subtitle}
              </div>
            )}
            <DialogPrimitive.Title className="text-[18px] font-bold tracking-[-0.02em] text-[var(--fp-text)]">
              {title}
            </DialogPrimitive.Title>
          </div>
          <DialogPrimitive.Close
            aria-label="Close"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--fp-line)] bg-[var(--fp-card2)] text-[var(--fp-text)] hover:opacity-85 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
        </div>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
