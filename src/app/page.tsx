"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Moon,
  Pencil,
  Play,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Progress, Skeleton } from "@/components/ui/progress";
import { isOwnerEmail } from "@/lib/owner";
import { getLocalDateKey } from "@/data/defaults";
import { computeLoggingStreak } from "@/lib/analytics";
import { formatWeight, roundTo } from "@/lib/nutrition";
import { buildSmartRecommendations } from "@/lib/recommendations";
import {
  formatReadableDate,
  getDayIndexMonSun,
  shiftDateKey,
} from "@/lib/sleep";

const HERO_RING_RADIUS = 26;
const HERO_RING_CIRCUMFERENCE = roundTo(2 * Math.PI * HERO_RING_RADIUS, 2);

export default function TodayPage() {
  const router = useRouter();
  const {
    ready,
    dataset,
    user,
    activeWorkout,
    selectedDate,
    setSelectedDate,
    openQuickAction,
    deleteMeal,
    duplicateMeal,
    deleteWorkoutSession,
    duplicateWorkoutSession,
    addWaterLog,
    upsertStepLog,
    toggleHabitLog,
    addCustomHabit,
    startActiveWorkout,
    importV4DefaultProgram,
  } = useFitplan();

  const todayKey = getLocalDateKey();
  const [habitsExpanded, setHabitsExpanded] = useState(false);
  const [newHabitTitle, setNewHabitTitle] = useState("");
  const [stepsInput, setStepsInput] = useState("");

  const dayMeals = useMemo(
    () =>
      dataset.meals
        .filter((m) => m.date === selectedDate)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [dataset.meals, selectedDate]
  );

  const dayWorkouts = useMemo(
    () =>
      dataset.workoutSessions
        .filter((w) => w.date === selectedDate)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [dataset.workoutSessions, selectedDate]
  );

  const dayWaterLogs = useMemo(
    () => dataset.waterLogs.filter((w) => w.date === selectedDate),
    [dataset.waterLogs, selectedDate]
  );

  const dayWaterTotal = useMemo(
    () => dayWaterLogs.reduce((acc, w) => acc + w.amountMl, 0),
    [dayWaterLogs]
  );

  const daySleep = useMemo(
    () => dataset.sleepLogs.find((s) => s.date === selectedDate) ?? null,
    [dataset.sleepLogs, selectedDate]
  );

  const daySteps = useMemo(
    () => dataset.stepLogs.find((s) => s.date === selectedDate) ?? null,
    [dataset.stepLogs, selectedDate]
  );

  const totals = useMemo(() => {
    const cal = roundTo(
      dayMeals.reduce((s, m) => s + (m.totalCalories ?? 0), 0),
      0
    );
    const protein = roundTo(
      dayMeals.reduce((s, m) => s + (m.totalProteinG ?? 0), 0),
      1
    );
    const carbs = roundTo(
      dayMeals.reduce((s, m) => s + (m.totalCarbsG ?? 0), 0),
      1
    );
    const fat = roundTo(
      dayMeals.reduce((s, m) => s + (m.totalFatG ?? 0), 0),
      1
    );
    return { cal, protein, carbs, fat };
  }, [dayMeals]);

  const scheduledWorkout = useMemo(() => {
    const idx = getDayIndexMonSun(selectedDate);
    return dataset.workoutProgram.find((d) => d.dayIndex === idx) ?? null;
  }, [dataset.workoutProgram, selectedDate]);

  const workoutCompletedToday = dayWorkouts.some(
    (w) => w.status === "completed"
  );

  const recommendations = useMemo(
    () => buildSmartRecommendations(dataset, selectedDate),
    [dataset, selectedDate]
  );

  const streak = useMemo(
    () => computeLoggingStreak(dataset, todayKey),
    [dataset, todayKey]
  );

  const sortedWeights = useMemo(
    () => [...dataset.weightLogs].sort((a, b) => a.date.localeCompare(b.date)),
    [dataset.weightLogs]
  );
  const currentWeight =
    sortedWeights.at(-1)?.weightKg ?? dataset.profile.currentWeightKg;
  const startWeight = dataset.profile.startingWeightKg;
  const targetWeight = dataset.goals.targetWeightKg;
  const totalGoalDelta = Math.abs(startWeight - targetWeight);
  const achievedDelta =
    startWeight >= targetWeight
      ? Math.max(0, startWeight - currentWeight)
      : Math.max(0, currentWeight - startWeight);
  const weightProgressPct =
    totalGoalDelta > 0
      ? Math.min(100, Math.round((achievedDelta / totalGoalDelta) * 100))
      : 100;

  const timelineItems = useMemo(() => {
    const items: Array<{
      id: string;
      kind: "meal" | "workout" | "sleep" | "weight";
      time: string;
      title: string;
      meta: string;
      primaryStat?: string;
      raw?: unknown;
    }> = [];

    for (const m of dayMeals) {
      items.push({
        id: m.id,
        kind: "meal",
        time: m.time,
        title: m.name,
        meta: `${m.totalProteinG ?? "–"}g P · ${m.totalCarbsG ?? "–"}g C · ${m.totalFatG ?? "–"}g F`,
        primaryStat: `${m.totalCalories ?? "–"} kcal`,
        raw: m,
      });
    }
    for (const w of dayWorkouts) {
      items.push({
        id: w.id,
        kind: "workout",
        time: w.time,
        title: w.name,
        meta: `${w.sets.length} sets · ${w.totalVolumeKg} kg vol${w.durationMinutes ? ` · ${w.durationMinutes} min` : ""}`,
        primaryStat: `${w.sets.length} sets`,
        raw: w,
      });
    }
    if (daySleep) {
      items.push({
        id: daySleep.id,
        kind: "sleep",
        time: daySleep.wakeTime || "09:00",
        title: "Sleep",
        meta: `${daySleep.bedTime}–${daySleep.wakeTime}`,
        primaryStat: `${daySleep.durationHours} h`,
      });
    }
    const weightToday = dataset.weightLogs.find((w) => w.date === selectedDate);
    if (weightToday) {
      items.push({
        id: weightToday.id,
        kind: "weight",
        time: "07:00",
        title: "Weight check-in",
        meta: "Daily weigh-in",
        primaryStat: formatWeight(
          weightToday.weightKg,
          dataset.preferences.weightUnit
        ),
      });
    }

    return items.sort((a, b) => a.time.localeCompare(b.time));
  }, [
    dayMeals,
    dayWorkouts,
    daySleep,
    dataset.weightLogs,
    dataset.preferences.weightUnit,
    selectedDate,
  ]);

  const activeHabits = dataset.habits.filter((h) => h.isActive);
  const completedHabitsCount = activeHabits.filter((h) =>
    dataset.habitLogs.some(
      (hl) => hl.habitId === h.id && hl.date === selectedDate && hl.completed
    )
  ).length;

  if (!ready) {
    return (
      <div className="space-y-3.5">
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-36 w-full rounded-2xl" />
        <Skeleton className="h-44 w-full rounded-2xl" />
      </div>
    );
  }

  const calTarget = Math.max(1, dataset.goals.dailyCalories);
  const canUseV4Preset = user?.isLocalMode || isOwnerEmail(user?.email);
  const calPctRaw = Math.round((totals.cal / calTarget) * 100);
  const calPctRing = Math.min(100, calPctRaw);
  const calRingOffset = roundTo(
    HERO_RING_CIRCUMFERENCE * (1 - calPctRing / 100),
    2
  );
  const calRem = Math.round(dataset.goals.dailyCalories - totals.cal);

  const proPct = Math.min(
    100,
    Math.round((totals.protein / Math.max(1, dataset.goals.dailyProteinG)) * 100)
  );
  const carbPct = Math.min(
    100,
    Math.round((totals.carbs / Math.max(1, dataset.goals.dailyCarbsG)) * 100)
  );
  const fatPct = Math.min(
    100,
    Math.round((totals.fat / Math.max(1, dataset.goals.dailyFatG)) * 100)
  );
  const waterPct = Math.min(
    100,
    Math.round((dayWaterTotal / Math.max(1, dataset.goals.dailyWaterMl)) * 100)
  );
  const habitsPct = activeHabits.length
    ? Math.min(100, Math.round((completedHabitsCount / activeHabits.length) * 100))
    : 0;

  return (
    <div className="space-y-3.5">
      {/* 1. Header & Date Navigation */}
      <header className="flex items-center justify-between gap-2 pb-0.5">
        <div className="min-w-0">
          <h1 className="text-[26px] leading-[32px] font-bold tracking-[-0.015em] text-[var(--fp-text)]">
            {selectedDate === todayKey ? "Today" : selectedDate}
          </h1>
          <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
            <Flame className="h-3.5 w-3.5 shrink-0 text-[#28763e] dark:text-[var(--fp-accent)] fill-current" />
            <p className="text-[13px] leading-[18px] text-[var(--fp-muted)] tabular-nums truncate">
              {formatReadableDate(selectedDate)}
              {streak > 0 && ` · ${streak}-day streak`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            aria-label="Previous day"
            onClick={() => setSelectedDate(shiftDateKey(selectedDate, -1))}
            className="w-9 h-9 rounded-full bg-[var(--fp-card)] border border-[var(--fp-line)] flex items-center justify-center text-[var(--fp-muted)] hover:bg-[var(--fp-card2)] hover:text-[var(--fp-text)] transition-transform active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          {selectedDate !== todayKey && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayKey)}
              className="h-9 px-3 rounded-full bg-[var(--fp-card)] border border-[var(--fp-line)] text-xs font-semibold text-[var(--fp-text)] hover:bg-[var(--fp-card2)] transition-transform active:scale-95 cursor-pointer"
            >
              Today
            </button>
          )}
          <button
            type="button"
            aria-label="Next day"
            disabled={selectedDate >= todayKey}
            onClick={() => setSelectedDate(shiftDateKey(selectedDate, 1))}
            className="w-9 h-9 rounded-full bg-[var(--fp-card)] border border-[var(--fp-line)] flex items-center justify-center text-[var(--fp-muted)] hover:bg-[var(--fp-card2)] hover:text-[var(--fp-text)] transition-transform active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Onboarding CTA if user hasn't completed setup yet */}
      {!dataset.profile.onboardingCompleted && (
        <section className="rounded-2xl bg-[var(--fp-accent-soft)] border border-[var(--fp-accent)]/30 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[var(--fp-text)]">
                {canUseV4Preset
                  ? "Personalize your targets or import FITPLAN V4 defaults"
                  : "Finish setting up your personal profile & fitness plan"}
              </div>
              <p className="text-xs text-[var(--fp-muted)] mt-0.5 tabular-nums">
                Current baseline: {dataset.goals.dailyCalories.toLocaleString()}{" "}
                kcal · {dataset.goals.dailyProteinG}g protein ·{" "}
                {dataset.goals.gymDaysPerWeek}d/wk.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {canUseV4Preset && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={importV4DefaultProgram}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Keep V4 Plan
                </Button>
              )}
              <Link href="/onboarding">
                <Button size="sm">Setup</Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 2. High-Contrast Hero Nutrition & Calorie Telemetry Card */}
      <section className="relative overflow-hidden rounded-2xl bg-[#18231d] text-white p-4 sm:p-5 shadow-md border border-white/5">
        <div className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#28763e]/20 blur-2xl" />

        {/* Top Row */}
        <div className="relative flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="text-[11px] leading-[14px] font-medium uppercase tracking-wider text-[#89d895]">
              NUTRITION TODAY
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[11px] leading-[14px] font-medium text-[#eff1ef] tabular-nums">
              {dayMeals.length} {dayMeals.length === 1 ? "meal" : "meals"}{" "}
              logged
            </span>
          </div>
          <button
            type="button"
            onClick={() => openQuickAction({ type: "meal", date: selectedDate })}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#28763e] hover:bg-[#025d28] text-white text-xs font-semibold transition-transform active:scale-95 shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Log meal</span>
          </button>
        </div>

        {/* Main Row */}
        <div className="relative flex items-center justify-between gap-3 mt-4 mb-5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[32px] leading-[38px] font-bold tracking-[-0.02em] text-white tabular-nums">
                {totals.cal.toLocaleString()}
              </span>
              <span className="text-sm font-normal text-[#bacac0]">kcal</span>
            </div>
            <p className="text-[13px] leading-[18px] text-[#bacac0] mt-0.5 tabular-nums">
              of {dataset.goals.dailyCalories.toLocaleString()} kcal ·{" "}
              {calRem >= 0
                ? `${calRem.toLocaleString()} left`
                : `${Math.abs(calRem).toLocaleString()} over`}
            </p>
          </div>

          {/* Circular SVG Radial Progress Ring */}
          <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg
              aria-label={`${calPctRaw}% of daily calorie target`}
              className="w-16 h-16 -rotate-90"
              viewBox="0 0 64 64"
            >
              <circle
                cx="32"
                cy="32"
                fill="none"
                r={HERO_RING_RADIUS}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="6"
              />
              <circle
                cx="32"
                cy="32"
                fill="none"
                r={HERO_RING_RADIUS}
                stroke="#89d895"
                strokeDasharray={HERO_RING_CIRCUMFERENCE}
                strokeDashoffset={calRingOffset}
                strokeLinecap="round"
                strokeWidth="6"
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute text-xs font-semibold text-white tabular-nums">
              {calPctRaw}%
            </span>
          </div>
        </div>

        {/* Bottom 3-Column Macro Bar Row */}
        <div className="relative grid grid-cols-3 gap-2.5 sm:gap-3 pt-3 border-t border-white/15">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[11px] font-medium text-[#bacac0]">
                Protein
              </span>
              <span className="text-[11px] font-medium text-white tabular-nums truncate">
                {totals.protein}/{dataset.goals.dailyProteinG}g
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#89d895] transition-all duration-300"
                style={{ width: `${proPct}%` }}
              />
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[11px] font-medium text-[#bacac0]">
                Carbs
              </span>
              <span className="text-[11px] font-medium text-white tabular-nums truncate">
                {totals.carbs}/{dataset.goals.dailyCarbsG}g
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-400 transition-all duration-300"
                style={{ width: `${carbPct}%` }}
              />
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[11px] font-medium text-[#bacac0]">
                Fat
              </span>
              <span className="text-[11px] font-medium text-white tabular-nums truncate">
                {totals.fat}/{dataset.goals.dailyFatG}g
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-300"
                style={{ width: `${fatPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Scheduled Workout Card */}
      <section className="rounded-2xl bg-[var(--fp-card)] border border-[var(--fp-line)]/70 p-4 shadow-[var(--fp-shadow)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[11px] leading-[14px] font-medium uppercase tracking-wider text-[var(--fp-accent)]">
              Scheduled Workout · {scheduledWorkout?.dayName ?? "Today"}
            </span>
            <h2 className="text-[17px] leading-[22px] font-semibold text-[var(--fp-text)] mt-1">
              {scheduledWorkout?.title ?? "Rest Day"}
            </h2>
            <p className="text-[13px] leading-[18px] text-[var(--fp-muted)] mt-0.5 tabular-nums">
              {scheduledWorkout?.focus} · {scheduledWorkout?.estimatedDuration}
            </p>
          </div>
          {workoutCompletedToday ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--fp-accent-soft)] text-[var(--fp-accent)] text-xs font-semibold shrink-0">
              <Check className="h-3.5 w-3.5" /> Completed
            </span>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-[var(--fp-accent-soft)] flex items-center justify-center text-[var(--fp-accent)] shrink-0">
              <Dumbbell className="h-5 w-5" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-4">
          {activeWorkout ? (
            <Link href="/workout/active" className="w-full">
              <button
                type="button"
                className="w-full h-11 rounded-xl bg-[#28763e] hover:bg-[#025d28] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
              >
                <Play className="h-4 w-4" />
                <span>Resume session</span>
              </button>
            </Link>
          ) : (
            <button
              type="button"
              disabled={!scheduledWorkout || scheduledWorkout.isRestDay}
              onClick={() => {
                if (scheduledWorkout) {
                  startActiveWorkout(scheduledWorkout);
                  router.push("/workout/active");
                }
              }}
              className="h-11 rounded-xl bg-[#28763e] hover:bg-[#025d28] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Play className="h-4 w-4" />
              <span>Start session</span>
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              openQuickAction({ type: "workout", date: selectedDate })
            }
            className="h-11 rounded-xl bg-[var(--fp-card2)] border border-[var(--fp-line)] text-[var(--fp-text)] text-sm font-semibold inline-flex items-center justify-center hover:opacity-90 transition-transform active:scale-95 cursor-pointer"
          >
            + Quick log
          </button>
        </div>
      </section>

      {/* 4. Recovery & Daily Activity Card */}
      <section className="rounded-2xl bg-[var(--fp-card)] border border-[var(--fp-line)]/70 p-4 shadow-[var(--fp-shadow)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-[17px] leading-[22px] font-semibold text-[var(--fp-text)]">
            Recovery &amp; Daily Activity
          </h2>
          <span className="text-xs font-semibold text-[var(--fp-muted)] tabular-nums shrink-0">
            {dayWaterTotal.toLocaleString()} /{" "}
            {dataset.goals.dailyWaterMl.toLocaleString()} ml
          </span>
        </div>

        <div className="space-y-2.5">
          {/* Water Mini-Card */}
          <div className="rounded-xl bg-[var(--fp-card2)] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Droplets className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <span className="text-sm font-semibold text-[var(--fp-text)]">
                  Water
                </span>
              </div>
              <span className="text-sm font-semibold text-[var(--fp-text)] tabular-nums">
                {dayWaterTotal.toLocaleString()} ml
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[var(--fp-line)]/70 mt-2 mb-2.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
                style={{ width: `${waterPct}%` }}
              />
            </div>
            <div className="flex items-center gap-2">
              {[250, 500].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => addWaterLog(v, selectedDate)}
                  className="px-3 py-1 rounded-full bg-[var(--fp-card)] border border-[var(--fp-line)] text-xs font-semibold text-[var(--fp-text)] hover:bg-[var(--fp-accent-soft)] transition-transform active:scale-95 tabular-nums cursor-pointer"
                >
                  +{v}ml
                </button>
              ))}
            </div>
          </div>

          {/* Sleep Mini-Card */}
          <div className="rounded-xl bg-[var(--fp-card2)] p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Moon className="h-4 w-4 shrink-0 text-[var(--fp-accent)]" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--fp-text)]">
                    Sleep
                  </span>
                  <span className="text-sm font-semibold text-[var(--fp-text)] tabular-nums">
                    {daySleep ? `${daySleep.durationHours} h` : "Not logged"}
                  </span>
                </div>
                <p className="text-[13px] text-[var(--fp-muted)] tabular-nums">
                  {daySleep
                    ? `${daySleep.bedTime} – ${daySleep.wakeTime}`
                    : `Goal ${dataset.goals.sleepTargetHours} h`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                openQuickAction({ type: "sleep", date: selectedDate })
              }
              className="text-xs font-semibold text-[var(--fp-accent)] hover:underline shrink-0 cursor-pointer"
            >
              {daySleep ? "Edit sleep" : "+ Log sleep"}
            </button>
          </div>

          {/* Steps Mini-Card */}
          <div className="rounded-xl bg-[var(--fp-card2)] p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Footprints className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div className="min-w-0">
                <span className="text-sm font-semibold text-[var(--fp-text)] block">
                  Steps
                </span>
                <p className="text-[13px] text-[var(--fp-muted)] tabular-nums">
                  {daySteps ? daySteps.steps.toLocaleString() : "0"}
                </p>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const n = Number(stepsInput);
                if (Number.isFinite(n) && n >= 0 && stepsInput.trim() !== "") {
                  upsertStepLog(selectedDate, n);
                  setStepsInput("");
                }
              }}
              className="flex items-center gap-1.5 shrink-0"
            >
              <input
                type="number"
                min="0"
                inputMode="numeric"
                aria-label="Steps count"
                placeholder={String(dataset.goals.dailyStepsTarget)}
                value={stepsInput}
                onChange={(e) => setStepsInput(e.target.value)}
                className="w-20 sm:w-24 h-9 px-2.5 rounded-lg bg-[var(--fp-card)] border border-[var(--fp-line)] text-[13px] text-[var(--fp-text)] focus:outline-none focus:border-[var(--fp-accent)] tabular-nums"
              />
              <button
                type="submit"
                className="h-9 px-3 rounded-lg bg-[#28763e] hover:bg-[#025d28] text-white text-xs font-semibold transition-transform active:scale-95 cursor-pointer"
              >
                Save
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 5. Smart Recommendations */}
      {recommendations.length > 0 && (
        <section className="rounded-2xl bg-[var(--fp-card)] border border-[var(--fp-line)]/70 p-4 shadow-[var(--fp-shadow)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[17px] leading-[22px] font-semibold text-[var(--fp-text)]">
              Smart recommendations
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--fp-card2)] text-[11px] font-medium text-[var(--fp-muted)] shrink-0">
              Based on your logs
            </span>
          </div>
          <div className="space-y-2">
            {recommendations.slice(0, 3).map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-3 pl-3 pr-2.5 py-2 border-l-2 border-[var(--fp-accent)] bg-[var(--fp-card2)]/70 rounded-r-lg"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--fp-text)]">
                    {rec.title}
                  </div>
                  <p className="text-xs text-[var(--fp-muted)] leading-snug">
                    {rec.message}
                  </p>
                </div>
                {rec.actionHref && rec.actionLabel && (
                  <Link
                    href={rec.actionHref}
                    className="text-xs font-semibold text-[var(--fp-accent)] hover:underline shrink-0"
                  >
                    {rec.actionLabel}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Activity Timeline */}
      <section className="rounded-2xl bg-[var(--fp-card)] border border-[var(--fp-line)]/70 p-4 shadow-[var(--fp-shadow)]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="text-[17px] leading-[22px] font-semibold text-[var(--fp-text)]">
            Activity timeline
          </h2>
          <span className="text-xs font-semibold text-[var(--fp-muted)] tabular-nums">
            {timelineItems.length}{" "}
            {timelineItems.length === 1 ? "entry" : "entries"}
          </span>
        </div>

        {timelineItems.length === 0 ? (
          <p className="text-[13px] text-[var(--fp-muted)] py-3">
            Nothing logged on {selectedDate}. Tap the floating{" "}
            <strong>+</strong> button to add a meal, workout, water, or sleep
            entry.
          </p>
        ) : (
          <div className="divide-y divide-[var(--fp-line)]/60">
            {timelineItems.map((item) => (
              <div
                key={`${item.kind}-${item.id}`}
                className="py-2.5 flex items-center justify-between gap-2"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="text-xs font-semibold text-[var(--fp-muted)] tabular-nums w-11 shrink-0 pt-0.5">
                    {item.time}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--fp-text)] truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[var(--fp-muted)] truncate tabular-nums">
                      {item.meta}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {item.primaryStat && (
                    <span className="text-xs font-semibold text-[var(--fp-text)] tabular-nums mr-1">
                      {item.primaryStat}
                    </span>
                  )}

                  {item.kind === "meal" && (
                    <>
                      <button
                        type="button"
                        aria-label={`Edit ${item.title}`}
                        onClick={() =>
                          openQuickAction({
                            type: "meal",
                            date: selectedDate,
                            editMeal: item.raw as never,
                          })
                        }
                        className="p-1.5 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] hover:text-[var(--fp-text)] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Duplicate ${item.title}`}
                        onClick={() => duplicateMeal(item.id, selectedDate)}
                        className="p-1.5 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] hover:text-[var(--fp-text)] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => deleteMeal(item.id)}
                        className="p-1.5 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] hover:text-[var(--fp-danger)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}

                  {item.kind === "workout" && (
                    <>
                      <button
                        type="button"
                        aria-label={`Edit ${item.title}`}
                        onClick={() =>
                          openQuickAction({
                            type: "workout",
                            date: selectedDate,
                            editWorkout: item.raw as never,
                          })
                        }
                        className="p-1.5 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] hover:text-[var(--fp-text)] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Duplicate ${item.title}`}
                        onClick={() =>
                          duplicateWorkoutSession(item.id, selectedDate)
                        }
                        className="p-1.5 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] hover:text-[var(--fp-text)] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => deleteWorkoutSession(item.id)}
                        className="p-1.5 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] hover:text-[var(--fp-danger)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 7. Current Weight Progress & Quick Shortcuts */}
      <section className="space-y-2.5">
        <div className="rounded-2xl bg-[var(--fp-card)] border border-[var(--fp-line)]/70 p-4 shadow-[var(--fp-shadow)]">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[13px] text-[var(--fp-muted)] block">
                Current weight
              </span>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <span className="text-xl leading-tight font-semibold text-[var(--fp-text)] tabular-nums">
                  {formatWeight(currentWeight, dataset.preferences.weightUnit)}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[var(--fp-accent-soft)] text-[var(--fp-accent)] text-[11px] font-medium tabular-nums">
                  Goal{" "}
                  {formatWeight(targetWeight, dataset.preferences.weightUnit)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                openQuickAction({ type: "weight", date: selectedDate })
              }
              className="h-9 px-3 rounded-lg bg-[var(--fp-card2)] border border-[var(--fp-line)] text-xs font-semibold text-[var(--fp-text)] hover:opacity-90 transition-transform active:scale-95 shrink-0 cursor-pointer"
            >
              + Weight
            </button>
          </div>
          <div className="mt-3">
            <Progress value={weightProgressPct} />
          </div>
          <div className="flex justify-between text-[11px] text-[var(--fp-muted)] mt-2 tabular-nums">
            <span>
              {roundTo(startWeight - currentWeight, 1) >= 0
                ? `${roundTo(startWeight - currentWeight, 1)} kg lost from ${startWeight} kg`
                : `${roundTo(currentWeight - startWeight, 1)} kg gained`}
            </span>
            <span>{weightProgressPct}% of goal</span>
          </div>
        </div>

        {/* 3-Column Outline Shortcut Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <Link
            href="/calendar"
            className="h-11 rounded-xl bg-[var(--fp-card)] border border-[var(--fp-line)]/70 flex items-center justify-center gap-1.5 px-2 text-xs font-semibold text-[var(--fp-text)] hover:bg-[var(--fp-card2)] transition-transform active:scale-95 min-w-0"
          >
            <CalendarDays className="h-4 w-4 shrink-0 text-[var(--fp-muted)]" />
            <span className="truncate">Calendar</span>
          </Link>
          <Link
            href="/reports"
            className="h-11 rounded-xl bg-[var(--fp-card)] border border-[var(--fp-line)]/70 flex items-center justify-center gap-1.5 px-2 text-xs font-semibold text-[var(--fp-text)] hover:bg-[var(--fp-card2)] transition-transform active:scale-95 min-w-0"
          >
            <BarChart3 className="h-4 w-4 shrink-0 text-[var(--fp-muted)]" />
            <span className="truncate">Reports</span>
          </Link>
          <Link
            href="/shopping"
            className="h-11 rounded-xl bg-[var(--fp-card)] border border-[var(--fp-line)]/70 flex items-center justify-center gap-1.5 px-2 text-xs font-semibold text-[var(--fp-text)] hover:bg-[var(--fp-card2)] transition-transform active:scale-95 min-w-0"
          >
            <ShoppingBag className="h-4 w-4 shrink-0 text-[var(--fp-muted)]" />
            <span className="truncate">Shopping</span>
          </Link>
        </div>
      </section>

      {/* 8. Collapsible Daily Habits Checklist */}
      <section className="rounded-2xl bg-[var(--fp-card)] border border-[var(--fp-line)]/70 p-4 shadow-[var(--fp-shadow)]">
        <button
          type="button"
          onClick={() => setHabitsExpanded((v) => !v)}
          className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-[17px] leading-[22px] font-semibold text-[var(--fp-text)] truncate">
              Daily habits checklist
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-[var(--fp-accent-soft)] text-[var(--fp-accent)] text-[11px] font-medium tabular-nums shrink-0">
              {completedHabitsCount} / {activeHabits.length}
            </span>
          </div>
          <ChevronDown
            className={`h-5 w-5 text-[var(--fp-muted)] transition-transform duration-200 shrink-0 ${
              habitsExpanded ? "rotate-180" : ""
            }`}
          />
        </button>

        <div className="w-full h-1.5 rounded-full bg-[var(--fp-card2)] mt-3 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#28763e] dark:bg-[var(--fp-accent)] transition-all duration-300"
            style={{ width: `${habitsPct}%` }}
          />
        </div>

        {habitsExpanded && (
          <div className="mt-2 pt-2 border-t border-[var(--fp-line)]/60">
            <div className="divide-y divide-[var(--fp-line)]/50">
              {activeHabits.map((habit) => {
                const checked = dataset.habitLogs.some(
                  (hl) =>
                    hl.habitId === habit.id &&
                    hl.date === selectedDate &&
                    hl.completed
                );
                return (
                  <label
                    key={habit.id}
                    className="min-h-[44px] py-2 flex items-center gap-3 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleHabitLog(habit.id, selectedDate)}
                      className="w-5 h-5 rounded-[6px] accent-[#28763e] shrink-0"
                    />
                    <span
                      className={`text-sm flex-1 ${
                        checked
                          ? "text-[var(--fp-muted)] line-through"
                          : "text-[var(--fp-text)]"
                      }`}
                    >
                      {habit.title}
                    </span>
                  </label>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newHabitTitle.trim()) {
                  addCustomHabit(newHabitTitle);
                  setNewHabitTitle("");
                }
              }}
              className="flex items-center gap-2 mt-3 pt-2 border-t border-[var(--fp-line)]/50"
            >
              <input
                type="text"
                placeholder="Add custom habit..."
                value={newHabitTitle}
                onChange={(e) => setNewHabitTitle(e.target.value)}
                className="flex-1 h-10 px-3 rounded-lg bg-[var(--fp-card2)] border border-[var(--fp-line)] text-[13px] text-[var(--fp-text)] focus:outline-none focus:border-[var(--fp-accent)] min-w-0"
              />
              <button
                type="submit"
                aria-label="Add habit"
                className="w-10 h-10 rounded-lg bg-[#28763e] hover:bg-[#025d28] text-white flex items-center justify-center transition-transform active:scale-95 shrink-0 cursor-pointer"
              >
                <Plus className="h-5 w-5" />
              </button>
            </form>
          </div>
        )}
      </section>
    </div>
  );
}
