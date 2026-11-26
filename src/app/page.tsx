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
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge, Progress, Skeleton } from "@/components/ui/progress";
import { getLocalDateKey } from "@/data/defaults";
import { computeLoggingStreak } from "@/lib/analytics";
import { formatWeight, roundTo } from "@/lib/nutrition";
import { buildSmartRecommendations } from "@/lib/recommendations";
import {
  formatReadableDate,
  getDayIndexMonSun,
  shiftDateKey,
} from "@/lib/sleep";

export default function TodayPage() {
  const router = useRouter();
  const {
    ready,
    dataset,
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
      kind: "meal" | "workout" | "water" | "sleep" | "weight";
      time: string;
      title: string;
      meta: string;
      raw?: unknown;
    }> = [];

    for (const m of dayMeals) {
      items.push({
        id: m.id,
        kind: "meal",
        time: m.time,
        title: m.name,
        meta: `${m.totalCalories ?? "–"} kcal · ${m.totalProteinG ?? "–"} g P · ${m.totalCarbsG ?? "–"} g C · ${m.totalFatG ?? "–"} g F`,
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
        raw: w,
      });
    }
    if (daySleep) {
      items.push({
        id: daySleep.id,
        kind: "sleep",
        time: daySleep.wakeTime || "09:00",
        title: `Sleep (${daySleep.bedTime}–${daySleep.wakeTime})`,
        meta: `${daySleep.durationHours} hours`,
      });
    }
    const weightToday = dataset.weightLogs.find((w) => w.date === selectedDate);
    if (weightToday) {
      items.push({
        id: weightToday.id,
        kind: "weight",
        time: "07:00",
        title: `Weight check-in`,
        meta: formatWeight(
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
      <div className="space-y-4">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const calRem = Math.round(dataset.goals.dailyCalories - totals.cal);
  const proRem = roundTo(dataset.goals.dailyProteinG - totals.protein, 1);

  return (
    <div className="space-y-4">
      {/* Header & Date Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em]">
            {selectedDate === todayKey ? "Today" : selectedDate}
          </h1>
          <p className="text-xs text-[var(--fp-muted)] tabular-nums">
            {formatReadableDate(selectedDate)}
            {streak > 0 && ` · ${streak}-day streak`}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="secondary"
            size="icon"
            aria-label="Previous day"
            onClick={() => setSelectedDate(shiftDateKey(selectedDate, -1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          {selectedDate !== todayKey && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelectedDate(todayKey)}
            >
              Today
            </Button>
          )}
          <Button
            variant="secondary"
            size="icon"
            aria-label="Next day"
            disabled={selectedDate >= todayKey}
            onClick={() => setSelectedDate(shiftDateKey(selectedDate, 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Onboarding CTA if user hasn't completed setup yet */}
      {!dataset.profile.onboardingCompleted && (
        <Card className="bg-[var(--fp-accent-soft)] border-[var(--fp-accent)]/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold">
                Personalize your targets or import FITPLAN V4 defaults
              </div>
              <p className="text-xs text-[var(--fp-muted)] mt-0.5">
                Current baseline: {dataset.goals.dailyCalories.toLocaleString()}{" "}
                kcal · {dataset.goals.dailyProteinG}g protein ·{" "}
                {dataset.goals.gymDaysPerWeek}d/wk.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="secondary"
                onClick={importV4DefaultProgram}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Keep V4 Plan
              </Button>
              <Link href="/onboarding">
                <Button size="sm">Setup</Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* 1. Daily Calorie & Protein Progress */}
      <Card accentTop>
        <CardHeader className="mb-2">
          <div>
            <CardTitle>Nutrition today</CardTitle>
            <p className="text-[11px] text-[var(--fp-muted)]">
              {dayMeals.length} {dayMeals.length === 1 ? "meal" : "meals"}{" "}
              logged
            </p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            className="text-[var(--fp-accent)]"
            onClick={() => openQuickAction({ type: "meal", date: selectedDate })}
          >
            + Log meal
          </Button>
        </CardHeader>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-[11px] font-semibold text-[var(--fp-muted)]">
              Calories
            </div>
            <div className="text-2xl font-bold tracking-tight tabular-nums">
              {totals.cal.toLocaleString()}{" "}
              <span className="text-xs font-semibold text-[var(--fp-muted)]">
                kcal
              </span>
            </div>
            <Progress
              value={(totals.cal / Math.max(1, dataset.goals.dailyCalories)) * 100}
              className="my-2"
            />
            <div className="text-[11px] text-[var(--fp-muted)] tabular-nums">
              {calRem >= 0
                ? `${calRem.toLocaleString()} kcal left of ${dataset.goals.dailyCalories.toLocaleString()}`
                : `${Math.abs(calRem).toLocaleString()} kcal over target`}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold text-[var(--fp-muted)]">
              Protein
            </div>
            <div className="text-2xl font-bold tracking-tight tabular-nums">
              {totals.protein}{" "}
              <span className="text-xs font-semibold text-[var(--fp-muted)]">
                g
              </span>
            </div>
            <Progress
              value={
                (totals.protein / Math.max(1, dataset.goals.dailyProteinG)) * 100
              }
              className="my-2"
            />
            <div className="text-[11px] text-[var(--fp-muted)] tabular-nums">
              {proRem > 0
                ? `${proRem} g left of ${dataset.goals.dailyProteinG} g`
                : `Target reached (${dataset.goals.dailyProteinG} g)`}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-3 mt-3 border-t border-[var(--fp-line)]">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold">Carbs</span>
              <span className="tabular-nums text-[var(--fp-muted)]">
                {totals.carbs} / {dataset.goals.dailyCarbsG} g
              </span>
            </div>
            <Progress
              value={
                (totals.carbs / Math.max(1, dataset.goals.dailyCarbsG)) * 100
              }
              indicatorClassName="bg-[var(--fp-blue)]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold">Fat</span>
              <span className="tabular-nums text-[var(--fp-muted)]">
                {totals.fat} / {dataset.goals.dailyFatG} g
              </span>
            </div>
            <Progress
              value={(totals.fat / Math.max(1, dataset.goals.dailyFatG)) * 100}
              indicatorClassName="bg-[var(--fp-orange)]"
            />
          </div>
        </div>
      </Card>

      {/* 2. Today's Scheduled Workout */}
      <Card>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--fp-muted)]">
              Scheduled Workout · {scheduledWorkout?.dayName}
            </div>
            <h2 className="text-[18px] font-bold tracking-tight mt-0.5">
              {scheduledWorkout?.title ?? "Rest Day"}
            </h2>
            <p className="text-xs text-[var(--fp-muted)]">
              {scheduledWorkout?.focus} · {scheduledWorkout?.estimatedDuration}
            </p>
          </div>
          {workoutCompletedToday ? (
            <Badge>
              <Check className="h-3 w-3" /> Completed
            </Badge>
          ) : (
            <div className="h-10 w-10 rounded-xl bg-[var(--fp-card2)] text-[var(--fp-accent)] grid place-items-center shrink-0">
              <Dumbbell className="h-5 w-5" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 mt-3">
          {activeWorkout ? (
            <Link href="/workout/active" className="col-span-1">
              <Button className="w-full">
                <Play className="h-4 w-4" /> Resume session
              </Button>
            </Link>
          ) : (
            <Button
              disabled={!scheduledWorkout || scheduledWorkout.isRestDay}
              onClick={() => {
                if (scheduledWorkout) {
                  startActiveWorkout(scheduledWorkout);
                  router.push("/workout/active");
                }
              }}
            >
              <Play className="h-4 w-4" /> Start session
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() =>
              openQuickAction({ type: "workout", date: selectedDate })
            }
          >
            + Quick log
          </Button>
        </div>
      </Card>

      {/* 3. Water, Sleep & Steps Tracking */}
      <Card>
        <CardHeader className="mb-2">
          <CardTitle>Recovery & Daily Activity</CardTitle>
          <span className="text-[11px] text-[var(--fp-muted)]">
            {dayWaterTotal.toLocaleString()} /{" "}
            {dataset.goals.dailyWaterMl.toLocaleString()} ml
          </span>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="fp-mini p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold flex items-center gap-1.5">
                <Droplets className="h-3.5 w-3.5 text-[var(--fp-blue)]" /> Water
              </span>
              <span className="text-sm font-bold tabular-nums">
                {dayWaterTotal.toLocaleString()} ml
              </span>
            </div>
            <Progress
              value={
                (dayWaterTotal / Math.max(1, dataset.goals.dailyWaterMl)) * 100
              }
              indicatorClassName="bg-[var(--fp-blue)]"
            />
            <div className="flex gap-1.5">
              {[250, 500].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => addWaterLog(v, selectedDate)}
                  className="flex-1 rounded-lg border border-[var(--fp-line)] bg-[var(--fp-card)] py-1 text-[11px] font-semibold hover:bg-[var(--fp-accent-soft)] cursor-pointer"
                >
                  +{v}ml
                </button>
              ))}
            </div>
          </div>

          <div className="fp-mini p-3 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold flex items-center gap-1.5">
                <Moon className="h-3.5 w-3.5 text-[var(--fp-accent)]" /> Sleep
              </span>
              <span className="text-sm font-bold tabular-nums">
                {daySleep ? `${daySleep.durationHours} h` : "Not logged"}
              </span>
            </div>
            <div className="text-[11px] text-[var(--fp-muted)]">
              {daySleep
                ? `${daySleep.bedTime} – ${daySleep.wakeTime}`
                : `Goal ${dataset.goals.sleepTargetHours} h`}
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                openQuickAction({ type: "sleep", date: selectedDate })
              }
            >
              {daySleep ? "Edit sleep" : "+ Log sleep"}
            </Button>
          </div>

          <div className="fp-mini p-3 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold flex items-center gap-1.5">
                <Footprints className="h-3.5 w-3.5 text-[var(--fp-orange)]" />{" "}
                Steps
              </span>
              <span className="text-sm font-bold tabular-nums">
                {daySteps ? daySteps.steps.toLocaleString() : "0"}
              </span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const n = Number(stepsInput);
                if (Number.isFinite(n) && n >= 0) {
                  upsertStepLog(selectedDate, n);
                  setStepsInput("");
                }
              }}
              className="flex gap-1.5"
            >
              <Input
                type="number"
                min="0"
                placeholder={String(dataset.goals.dailyStepsTarget)}
                value={stepsInput}
                onChange={(e) => setStepsInput(e.target.value)}
                className="min-h-[34px] text-xs px-2 py-1"
              />
              <Button type="submit" size="sm" variant="secondary">
                Save
              </Button>
            </form>
          </div>
        </div>
      </Card>

      {/* 4. Personalized Smart Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader className="mb-2">
            <CardTitle>Smart recommendations</CardTitle>
            <Badge variant="muted">Based on your logs</Badge>
          </CardHeader>
          <div className="space-y-2">
            {recommendations.slice(0, 3).map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border-l-2 border-[var(--fp-accent)] bg-[var(--fp-accent-soft)] p-3 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs font-bold">{rec.title}</div>
                  <p className="text-xs text-[var(--fp-muted)] leading-relaxed">
                    {rec.message}
                  </p>
                </div>
                {rec.actionHref && rec.actionLabel && (
                  <Link href={rec.actionHref} className="shrink-0">
                    <Button size="sm" variant="secondary">
                      {rec.actionLabel}
                    </Button>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 5. Today's Activity Timeline */}
      <Card>
        <CardHeader className="mb-2">
          <CardTitle>Activity timeline</CardTitle>
          <span className="text-xs text-[var(--fp-muted)]">
            {timelineItems.length}{" "}
            {timelineItems.length === 1 ? "entry" : "entries"}
          </span>
        </CardHeader>

        {timelineItems.length === 0 ? (
          <p className="text-xs text-[var(--fp-muted)] py-3">
            Nothing logged on {selectedDate}. Tap the floating{" "}
            <strong>+</strong> button to add a meal, workout, water, or sleep
            entry.
          </p>
        ) : (
          <div className="divide-y divide-[var(--fp-line)]">
            {timelineItems.map((item) => (
              <div
                key={`${item.kind}-${item.id}`}
                className="py-2.5 flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[var(--fp-accent)] tabular-nums">
                      {item.time}
                    </span>
                    <span className="text-xs font-semibold truncate">
                      {item.title}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--fp-muted)] mt-0.5">
                    {item.meta}
                  </div>
                </div>

                {item.kind === "meal" && (
                  <div className="flex items-center gap-1 shrink-0">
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
                      className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Duplicate ${item.title}`}
                      onClick={() => duplicateMeal(item.id, selectedDate)}
                      className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => deleteMeal(item.id)}
                      className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-danger)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {item.kind === "workout" && (
                  <div className="flex items-center gap-1 shrink-0">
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
                      className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Duplicate ${item.title}`}
                      onClick={() =>
                        duplicateWorkoutSession(item.id, selectedDate)
                      }
                      className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => deleteWorkoutSession(item.id)}
                      className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-danger)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 6. Recent Weight Progress */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold text-[var(--fp-muted)]">
              Current weight
            </div>
            <div className="text-2xl font-bold tracking-tight tabular-nums">
              {formatWeight(currentWeight, dataset.preferences.weightUnit)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge>
              Goal{" "}
              {formatWeight(targetWeight, dataset.preferences.weightUnit)}
            </Badge>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                openQuickAction({ type: "weight", date: selectedDate })
              }
            >
              + Weight
            </Button>
          </div>
        </div>
        <Progress value={weightProgressPct} className="my-2.5" />
        <div className="flex justify-between text-[11px] text-[var(--fp-muted)]">
          <span>
            {roundTo(startWeight - currentWeight, 1) >= 0
              ? `${roundTo(startWeight - currentWeight, 1)} kg lost from ${startWeight} kg`
              : `${roundTo(currentWeight - startWeight, 1)} kg gained`}
          </span>
          <span>{weightProgressPct}% of goal</span>
        </div>
      </Card>

      {/* 7. Quick Shortcuts (Calendar, Reports, Shopping) */}
      <div className="grid grid-cols-3 gap-2">
        <Link href="/calendar">
          <Button variant="outline" className="w-full text-xs">
            <CalendarDays className="h-4 w-4 text-[var(--fp-accent)]" />
            Calendar
          </Button>
        </Link>
        <Link href="/reports">
          <Button variant="outline" className="w-full text-xs">
            <BarChart3 className="h-4 w-4 text-[var(--fp-accent)]" />
            Reports
          </Button>
        </Link>
        <Link href="/shopping">
          <Button variant="outline" className="w-full text-xs">
            <ShoppingBag className="h-4 w-4 text-[var(--fp-accent)]" />
            Shopping
          </Button>
        </Link>
      </div>

      {/* 8. Daily Habits Checklist */}
      <Card>
        <button
          type="button"
          onClick={() => setHabitsExpanded((v) => !v)}
          className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div>
            <div className="text-sm font-bold">Daily habits checklist</div>
            <div className="text-[11px] text-[var(--fp-muted)]">
              {completedHabitsCount}/{activeHabits.length} completed on{" "}
              {selectedDate}
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[var(--fp-muted)] transition-transform ${
              habitsExpanded ? "rotate-180" : ""
            }`}
          />
        </button>

        {habitsExpanded && (
          <div className="mt-3 pt-3 border-t border-[var(--fp-line)] space-y-2">
            <Progress
              value={
                activeHabits.length
                  ? (completedHabitsCount / activeHabits.length) * 100
                  : 0
              }
            />
            <div className="divide-y divide-[var(--fp-line)]">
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
                    className="flex items-center gap-3 py-2.5 cursor-pointer min-h-[44px]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleHabitLog(habit.id, selectedDate)}
                      className="h-5 w-5 accent-[var(--fp-accent)] rounded"
                    />
                    <span
                      className={`text-xs flex-1 ${
                        checked
                          ? "line-through text-[var(--fp-muted)]"
                          : "font-medium"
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
              className="flex gap-2 pt-2"
            >
              <Input
                placeholder="Add custom habit..."
                value={newHabitTitle}
                onChange={(e) => setNewHabitTitle(e.target.value)}
              />
              <Button type="submit" variant="secondary">
                <Plus className="h-4 w-4" />
              </Button>
            </form>
          </div>
        )}
      </Card>
    </div>
  );
}
