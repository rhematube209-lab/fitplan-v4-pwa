"use client";

import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function OfflinePage() {
  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center space-y-4 p-6">
        <div className="h-12 w-12 rounded-2xl bg-[var(--fp-accent-soft)] text-[var(--fp-accent)] grid place-items-center mx-auto">
          <WifiOff className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold">You are offline</h1>
        <p className="text-xs text-[var(--fp-muted)]">
          FITPLAN stores your fitness data locally in IndexedDB. Cached screens
          continue working offline and sync automatically when connectivity
          returns.
        </p>
        <Link href="/">
          <Button className="w-full">Open Today Dashboard</Button>
        </Link>
      </Card>
    </div>
  );
}
