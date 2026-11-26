"use client";

import React, { useEffect, useState } from "react";
import { Download, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFitplan } from "@/components/providers/FitplanProvider";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaManager() {
  const { showToast } = useFitplan();
  const [updateWaiting, setUpdateWaiting] = useState<ServiceWorker | null>(null);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissedBanner, setDismissedBanner] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    if (
      "serviceWorker" in navigator &&
      (window.location.protocol === "https:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1")
    ) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (reg.waiting) setUpdateWaiting(reg.waiting);
          reg.addEventListener("updatefound", () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener("statechange", () => {
              if (
                nw.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setUpdateWaiting(nw);
              }
            });
          });
        })
        .catch(() => {
          // Ignore registration error in restricted environments
        });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleUpdate = () => {
    if (!updateWaiting) return;
    updateWaiting.postMessage({ type: "SKIP_WAITING" });
    window.location.reload();
  };

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === "accepted") {
      showToast("FITPLAN added to your device");
    }
    setInstallPrompt(null);
  };

  if (updateWaiting) {
    return (
      <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,420px)] rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-card)] p-3 shadow-xl flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold text-[var(--fp-text)]">
            App update available
          </p>
          <p className="text-[11px] text-[var(--fp-muted)]">
            Reload to get the latest FITPLAN features.
          </p>
        </div>
        <Button size="sm" onClick={handleUpdate}>
          <RefreshCw className="h-3.5 w-3.5" />
          Update
        </Button>
      </div>
    );
  }

  if (installPrompt && !dismissedBanner) {
    return (
      <div className="fixed top-3 left-1/2 -translate-x-1/2 z-40 w-[min(92vw,420px)] rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-card)] p-3 shadow-lg flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-bold text-[var(--fp-text)]">
            Install FITPLAN app
          </p>
          <p className="text-[11px] text-[var(--fp-muted)]">
            Faster launch & offline access on your device.
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button size="sm" onClick={handleInstall}>
            <Download className="h-3.5 w-3.5" />
            Install
          </Button>
          <button
            type="button"
            aria-label="Dismiss install prompt"
            onClick={() => setDismissedBanner(true)}
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[var(--fp-muted)] hover:bg-[var(--fp-card2)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}
