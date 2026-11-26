"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  CalendarDays,
  Camera,
  Cloud,
  CloudOff,
  Dumbbell,
  Droplets,
  Home,
  Monitor,
  Moon,
  Plus,
  RefreshCw,
  Ruler,
  Scale,
  ShoppingBag,
  Sun,
  User,
  Utensils,
} from "lucide-react";
import { useFitplan, type QuickActionType } from "@/components/providers/FitplanProvider";
import { QuickActionModals } from "@/components/layout/QuickActionModals";
import { PwaManager } from "@/components/layout/PwaManager";
import { cn } from "@/lib/utils";

const PRIMARY_TABS = [
  { href: "/", label: "Today", icon: Home },
  { href: "/workout", label: "Workout", icon: Dumbbell },
  { href: "/nutrition", label: "Nutrition", icon: Utensils },
  { href: "/progress", label: "Progress", icon: Activity },
  { href: "/profile", label: "Profile", icon: User },
] as const;

const SECONDARY_LINKS = [
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/shopping", label: "Shopping", icon: ShoppingBag },
  { href: "/reports", label: "Reports", icon: BarChart3 },
] as const;

const QUICK_MENU_ITEMS: Array<{
  type: QuickActionType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { type: "meal", label: "Meal", icon: Utensils },
  { type: "workout", label: "Workout", icon: Dumbbell },
  { type: "water", label: "Water", icon: Droplets },
  { type: "weight", label: "Weight", icon: Scale },
  { type: "sleep", label: "Sleep", icon: Moon },
  { type: "photo", label: "Progress Photo", icon: Camera },
  { type: "measurement", label: "Body Measurement", icon: Ruler },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    dataset,
    activeWorkout,
    user,
    isOnline,
    pendingSyncCount,
    syncStatus,
    syncNow,
    themeResolved,
    setTheme,
    toast,
    openQuickAction,
  } = useFitplan();

  const [fabOpen, setFabOpen] = useState(false);

  const isAuthOrOnboarding =
    pathname.startsWith("/auth") || pathname === "/offline";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFabOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const cycleTheme = () => {
    const curr = dataset.preferences.theme;
    const next = curr === "light" ? "dark" : curr === "dark" ? "system" : "light";
    setTheme(next);
  };

  if (isAuthOrOnboarding) {
    return (
      <div className="min-h-dvh bg-[var(--fp-bg)] text-[var(--fp-text)]">
        <PwaManager />
        {children}
        {toast && <ToastBanner text={toast.text} kind={toast.kind} />}
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--fp-bg)] text-[var(--fp-text)] flex flex-col md:flex-row">
      <PwaManager />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-60 lg:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-[var(--fp-line)] bg-[var(--fp-card)] px-4 py-5 z-20">
        <Link href="/" className="flex items-center gap-2.5 mb-6 px-1">
          <span className="h-9 w-9 rounded-[11px] grid place-items-center bg-[var(--fp-accent-bg)] text-[var(--fp-accent-text)]">
            <Dumbbell className="h-5 w-5" />
          </span>
          <span className="font-extrabold tracking-[0.06em] text-sm">
            FITPLAN<span className="text-[var(--fp-accent)]">.</span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="space-y-1 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--fp-muted)] px-2.5 pb-1">
            Main
          </div>
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active =
              tab.href === "/"
                ? pathname === "/"
                : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-colors",
                  active
                    ? "bg-[var(--fp-accent-soft)] text-[var(--fp-accent)]"
                    : "text-[var(--fp-muted)] hover:bg-[var(--fp-card2)] hover:text-[var(--fp-text)]"
                )}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </Link>
            );
          })}

          <div className="text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--fp-muted)] px-2.5 pt-5 pb-1">
            Tools & History
          </div>
          {SECONDARY_LINKS.map((tab) => {
            const Icon = tab.icon;
            const active = pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-colors",
                  active
                    ? "bg-[var(--fp-accent-soft)] text-[var(--fp-accent)]"
                    : "text-[var(--fp-muted)] hover:bg-[var(--fp-card2)] hover:text-[var(--fp-text)]"
                )}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-[var(--fp-line)] space-y-2">
          {activeWorkout && (
            <Link
              href="/workout/active"
              className="flex items-center justify-between rounded-xl bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] px-3 py-2.5 text-xs font-bold"
            >
              <span className="truncate">{activeWorkout.name}</span>
              <span>Resume</span>
            </Link>
          )}
          <div className="flex items-center justify-between px-1 text-[11px] text-[var(--fp-muted)]">
            <span className="flex items-center gap-1.5">
              {!isOnline ? (
                <CloudOff className="h-3.5 w-3.5 text-[var(--fp-orange)]" />
              ) : (
                <Cloud className="h-3.5 w-3.5 text-[var(--fp-accent)]" />
              )}
              {!isOnline
                ? "Offline"
                : user?.isLocalMode
                  ? "Local mode"
                  : pendingSyncCount > 0
                    ? `${pendingSyncCount} pending`
                    : syncStatus === "syncing"
                      ? "Syncing..."
                      : "Synced"}
            </span>
            {!user?.isLocalMode && isOnline && (
              <button
                type="button"
                onClick={syncNow}
                aria-label="Sync now"
                className="p-1 rounded hover:bg-[var(--fp-card2)] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-60 lg:pl-64 min-w-0">
        <div className="max-w-[820px] mx-auto px-4 sm:px-6 pt-3 pb-[155px] md:pb-16">
          {/* Top Header */}
          <header className="flex items-center justify-between gap-2 mb-5">
            <Link href="/" className="flex md:hidden items-center gap-2">
              <span className="h-8 w-8 rounded-[10px] grid place-items-center bg-[var(--fp-accent-bg)] text-[var(--fp-accent-text)]">
                <Dumbbell className="h-4 w-4" />
              </span>
              <span className="font-extrabold tracking-[0.06em] text-[13px]">
                FITPLAN<span className="text-[var(--fp-accent)]">.</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-2 text-xs text-[var(--fp-muted)]">
              <span className="font-semibold text-[var(--fp-text)]">
                {dataset.profile.fullName || "Personal Fitness"}
              </span>
              <span>·</span>
              <span>{dataset.goals.programWeeks}-week plan</span>
            </div>

            <div className="flex items-center gap-2">
              {activeWorkout && (
                <Link
                  href="/workout/active"
                  className="md:hidden inline-flex items-center gap-1.5 rounded-full bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] px-3 py-1.5 text-[11px] font-bold"
                >
                  <span className="h-2 w-2 rounded-full bg-current animate-pulse" />
                  Active
                </Link>
              )}

              <button
                type="button"
                onClick={syncNow}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--fp-line)] bg-[var(--fp-card)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--fp-muted)] cursor-pointer"
                title="Synchronization status"
              >
                {!isOnline ? (
                  <>
                    <CloudOff className="h-3.5 w-3.5 text-[var(--fp-orange)]" />
                    <span className="hidden sm:inline">Offline</span>
                  </>
                ) : user?.isLocalMode ? (
                  <>
                    <Cloud className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Local</span>
                  </>
                ) : (
                  <>
                    <Cloud className="h-3.5 w-3.5 text-[var(--fp-accent)]" />
                    <span className="hidden sm:inline">
                      {pendingSyncCount > 0 ? `${pendingSyncCount} queued` : "Synced"}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={cycleTheme}
                aria-label={`Appearance: ${dataset.preferences.theme}. Click to cycle theme`}
                title={`Theme: ${dataset.preferences.theme}`}
                className="h-10 w-10 rounded-xl border border-[var(--fp-line)] bg-[var(--fp-card)] grid place-items-center text-[var(--fp-text)] cursor-pointer"
              >
                {dataset.preferences.theme === "system" ? (
                  <Monitor className="h-4 w-4" />
                ) : themeResolved === "dark" ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>

              <Link
                href="/profile"
                aria-label="Profile and settings"
                className="h-10 w-10 md:hidden rounded-xl border border-[var(--fp-line)] bg-[var(--fp-card)] grid place-items-center text-[var(--fp-text)]"
              >
                <User className="h-4 w-4" />
              </Link>
            </div>
          </header>

          <main className="min-w-0">{children}</main>
        </div>
      </div>

      {/* Floating Quick-Action Button & Menu */}
      {fabOpen && (
        <div
          aria-hidden="true"
          onClick={() => setFabOpen(false)}
          className="fixed inset-0 z-30 bg-[var(--fp-overlay)] backdrop-blur-[1px]"
        />
      )}

      <div className="fixed right-4 md:right-7 bottom-[calc(76px+env(safe-area-inset-bottom))] md:bottom-7 z-40 flex flex-col items-end gap-2">
        {fabOpen && (
          <div
            role="menu"
            aria-label="Quick log actions"
            className="flex flex-col items-end gap-2 max-h-[62dvh] overflow-y-auto pr-0.5 pb-1"
          >
            {QUICK_MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.type}
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    setFabOpen(false);
                    openQuickAction({ type: item.type });
                  }}
                  className="flex items-center gap-2.5 rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-card)] px-4 py-2.5 text-[13px] font-bold shadow-lg hover:bg-[var(--fp-card2)] transition-transform active:scale-95 cursor-pointer min-h-[44px]"
                >
                  <span className="text-[var(--fp-accent)] font-extrabold">+</span>
                  <Icon className="h-4 w-4 text-[var(--fp-accent)]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          aria-label="Quick add menu"
          aria-expanded={fabOpen}
          data-testid="quick-fab"
          onClick={() => setFabOpen((v) => !v)}
          className="h-14 w-14 rounded-[18px] bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] shadow-xl grid place-items-center transition-transform active:scale-95 cursor-pointer"
        >
          <Plus
            className={cn(
              "h-6 w-6 transition-transform duration-200",
              fabOpen && "rotate-45"
            )}
          />
        </button>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-20 border-t border-[var(--fp-line)] bg-[var(--fp-nav-bg)] backdrop-blur-md px-2 pt-1 safe-pb"
      >
        <div className="max-w-[760px] mx-auto grid grid-cols-5 gap-1">
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active =
              tab.href === "/"
                ? pathname === "/"
                : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 min-h-[52px] text-[10px] font-semibold transition-colors",
                  active
                    ? "bg-[var(--fp-accent-soft)] text-[var(--fp-accent)]"
                    : "text-[var(--fp-muted)]"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <QuickActionModals />
      {toast && <ToastBanner text={toast.text} kind={toast.kind} />}
    </div>
  );
}

function ToastBanner({
  text,
  kind = "success",
}: {
  text: string;
  kind?: "success" | "error" | "info";
}) {
  return (
    <div
      role="status"
      className={cn(
        "fixed left-1/2 -translate-x-1/2 bottom-[calc(142px+env(safe-area-inset-bottom))] md:bottom-8 z-50 rounded-xl px-4 py-2.5 text-xs font-bold shadow-xl max-w-[90vw] text-center",
        kind === "error"
          ? "bg-[var(--fp-danger)] text-white"
          : kind === "info"
            ? "bg-[var(--fp-card)] text-[var(--fp-text)] border border-[var(--fp-line)]"
            : "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)]"
      )}
    >
      {text}
    </div>
  );
}
