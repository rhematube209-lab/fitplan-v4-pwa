"use client";

import React, { useMemo, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Copy,
  Droplets,
  Dumbbell,
  Moon,
  Pencil,
  Scale,
  Trash2,
  Utensils,
} from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/progress";
import { getLocalDateKey } from "@/data/defaults";
import { formatWeight, roundTo } from "@/lib/nutrition";

export default function CalendarPage() {
  const {
    dataset,
    openQuickAction,
    deleteMeal,
    duplicateMeal,
    deleteWorkoutSession,
    duplicateWorkoutSession,
    deleteWeightLog,
    deleteSleepLog,
  } = useFitplan();

  const todayKey = getLocalDateKey();
  const [selectedDay, setSelectedDay] = useState(todayKey);
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const calendarCells = useMemo(() => {
    const first = new Date(monthCursor.year, monthCursor.month, 1, 12, 0, 0);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(
      monthCursor.year,
      monthCursor.month + 1,
      0
    ).getDate();

    const cells: Array<{
      dateKey: string | null;
      dayNum: number | null;
      hasMeal: boolean;
      hasWorkout: boolean;
      hasWeight: boolean;
      hasWaterGoal: boolean;
      hasSleep: boolean;
      hasPhoto: boolean;
    }> = [];

    for (let i = 0; i < offset; i++) {
      cells.push({
        dateKey: null,
        dayNum: null,
        hasMeal: false,
        hasWorkout: false,
        hasWeight: false,
        hasWaterGoal: false,
        hasSleep: false,
        hasPhoto: false,
      });
    }

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const dt = new Date(monthCursor.year, monthCursor.month, dayNum, 12, 0, 0);
      const dk = getLocalDateKey(dt);
      const waterMl = dataset.waterLogs
        .filter((w) => w.date === dk)
        .reduce((a, b) => a + b.amountMl, 0);
      cells.push({
        dateKey: dk,
        dayNum,
        hasMeal: dataset.meals.some((m) => m.date === dk),
        hasWorkout: dataset.workoutSessions.some(
          (w) => w.date === dk && w.status === "completed"
        ),
        hasWeight: dataset.weightLogs.some((w) => w.date === dk),
        hasWaterGoal: waterMl >= dataset.goals.dailyWaterMl,
        hasSleep: dataset.sleepLogs.some((s) => s.date === dk),
        hasPhoto: dataset.progressPhotos.some((p) => p.date === dk),
      });
    }

    return cells;
  }, [monthCursor, dataset]);

  const monthTitle = useMemo(() => {
    const dt = new Date(monthCursor.year, monthCursor.month, 1, 12, 0, 0);
    return dt.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  }, [monthCursor]);

  const dayMeals = useMemo(
    () =>
      dataset.meals
        .filter((m) => m.date === selectedDay)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [dataset.meals, selectedDay]
  );

  const dayWorkouts = useMemo(
    () =>
      dataset.workoutSessions
        .filter((w) => w.date === selectedDay)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [dataset.workoutSessions, selectedDay]
  );

  const dayWeight = dataset.weightLogs.find((w) => w.date === selectedDay);
  const daySleep = dataset.sleepLogs.find((s) => s.date === selectedDay);
  const dayWaterMl = dataset.waterLogs
    .filter((w) => w.date === selectedDay)
    .reduce((a, b) => a + b.amountMl, 0);
  const dayPhotos = dataset.progressPhotos.filter((p) => p.date === selectedDay);

  const dayCalories = Math.round(
    dayMeals.reduce((a, m) => a + (m.totalCalories ?? 0), 0)
  );
  const dayProtein = roundTo(
    dayMeals.reduce((a, m) => a + (m.totalProteinG ?? 0), 0),
    1
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight">Calendar</h1>
        <p className="text-xs text-[var(--fp-muted)]">
          Inspect and edit historical meals, workouts, recovery & measurements
        </p>
      </div>

      <Card accentTop className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Button
            size="icon"
            variant="secondary"
            aria-label="Previous month"
            onClick={() =>
              setMonthCursor((c) => {
                const d = new Date(c.year, c.month - 1, 1, 12, 0, 0);
                return { year: d.getFullYear(), month: d.getMonth() };
              })
            }
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-sm font-bold">{monthTitle}</h2>
          <Button
            size="icon"
            variant="secondary"
            aria-label="Next month"
            onClick={() =>
              setMonthCursor((c) => {
                const d = new Date(c.year, c.month + 1, 1, 12, 0, 0);
                return { year: d.getFullYear(), month: d.getMonth() };
              })
            }
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[var(--fp-muted)]">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, idx) => (
            <span key={idx}>{d}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map((cell, idx) => {
            if (!cell.dateKey) return <span key={`empty-${idx}`} />;
            const isSelected = cell.dateKey === selectedDay;
            const isFuture = cell.dateKey > todayKey;
            const hasAny =
              cell.hasMeal ||
              cell.hasWorkout ||
              cell.hasWeight ||
              cell.hasWaterGoal ||
              cell.hasSleep ||
              cell.hasPhoto;

            return (
              <button
                key={cell.dateKey}
                type="button"
                disabled={isFuture}
                onClick={() => setSelectedDay(cell.dateKey!)}
                className={`min-h-[46px] rounded-xl border p-1 flex flex-col items-center justify-between text-xs font-semibold cursor-pointer disabled:opacity-35 ${
                  isSelected
                    ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] border-transparent"
                    : hasAny
                      ? "bg-[var(--fp-card2)] border-[var(--fp-accent)]/60"
                      : "bg-[var(--fp-card)] border-[var(--fp-line)]"
                }`}
              >
                <span className="tabular-nums">{cell.dayNum}</span>
                <span className="flex items-center gap-0.5 h-1.5">
                  {cell.hasMeal && (
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  )}
                  {cell.hasWorkout && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--fp-orange)]" />
                  )}
                  {cell.hasWeight && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--fp-blue)]" />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--fp-line)] text-[11px] text-[var(--fp-muted)]">
          <div className="flex flex-wrap gap-3">
            <span>● Meal</span>
            <span className="text-[var(--fp-orange)]">● Workout</span>
            <span className="text-[var(--fp-blue)]">● Weight</span>
          </div>
          <Input
            type="date"
            max={todayKey}
            value={selectedDay}
            onChange={(e) => {
              if (!e.target.value) return;
              setSelectedDay(e.target.value);
              const [y, m] = e.target.value.split("-").map(Number);
              setMonthCursor({ year: y, month: m - 1 });
            }}
            className="w-auto min-h-[36px] text-xs py-1"
          />
        </div>
      </Card>

      {/* Selected Day History */}
      <Card className="space-y-3">
        <CardHeader className="mb-1">
          <div>
            <CardTitle>{selectedDay}</CardTitle>
            <p className="text-xs text-[var(--fp-muted)] tabular-nums">
              {dayCalories} kcal · {dayProtein} g protein · {dayWaterMl} ml water
              · {daySleep ? `${daySleep.durationHours} h sleep` : "No sleep log"}
            </p>
          </div>
          {dayPhotos.length > 0 && (
            <Badge>
              <Camera className="h-3 w-3" /> {dayPhotos.length} photo(s)
            </Badge>
          )}
        </CardHeader>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => openQuickAction({ type: "meal", date: selectedDay })}
          >
            <Utensils className="h-3.5 w-3.5" /> + Meal
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              openQuickAction({ type: "workout", date: selectedDay })
            }
          >
            <Dumbbell className="h-3.5 w-3.5" /> + Workout
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              openQuickAction({ type: "water", date: selectedDay })
            }
          >
            <Droplets className="h-3.5 w-3.5" /> + Water
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              openQuickAction({ type: "sleep", date: selectedDay })
            }
          >
            <Moon className="h-3.5 w-3.5" /> + Sleep
          </Button>
        </div>

        <div className="divide-y divide-[var(--fp-line)]">
          {dayMeals.map((m) => (
            <div
              key={m.id}
              className="py-2 flex items-center justify-between gap-2 text-xs"
            >
              <div>
                <div className="font-semibold">
                  {m.time} · {m.name}
                </div>
                <div className="text-[11px] text-[var(--fp-muted)]">
                  {m.totalCalories ?? "–"} kcal · {m.totalProteinG ?? "–"} g
                  protein
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  aria-label="Edit meal"
                  onClick={() =>
                    openQuickAction({
                      type: "meal",
                      date: selectedDay,
                      editMeal: m,
                    })
                  }
                  className="p-1.5 text-[var(--fp-muted)] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Duplicate meal"
                  onClick={() => duplicateMeal(m.id, selectedDay)}
                  className="p-1.5 text-[var(--fp-muted)] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete meal"
                  onClick={() => deleteMeal(m.id)}
                  className="p-1.5 text-[var(--fp-danger)] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {dayWorkouts.map((w) => (
            <div
              key={w.id}
              className="py-2 flex items-center justify-between gap-2 text-xs"
            >
              <div>
                <div className="font-semibold">
                  {w.time} · {w.name}
                </div>
                <div className="text-[11px] text-[var(--fp-muted)]">
                  {w.sets.length} sets · {w.totalVolumeKg} kg volume
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  aria-label="Edit workout"
                  onClick={() =>
                    openQuickAction({
                      type: "workout",
                      date: selectedDay,
                      editWorkout: w,
                    })
                  }
                  className="p-1.5 text-[var(--fp-muted)] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Duplicate workout"
                  onClick={() => duplicateWorkoutSession(w.id, selectedDay)}
                  className="p-1.5 text-[var(--fp-muted)] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete workout"
                  onClick={() => deleteWorkoutSession(w.id)}
                  className="p-1.5 text-[var(--fp-danger)] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {dayWeight && (
            <div className="py-2 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <Scale className="h-3.5 w-3.5 text-[var(--fp-blue)]" />
                <span>
                  Weight:{" "}
                  <strong>
                    {formatWeight(
                      dayWeight.weightKg,
                      dataset.preferences.weightUnit
                    )}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                aria-label="Delete weight log"
                onClick={() => deleteWeightLog(dayWeight.id)}
                className="p-1.5 text-[var(--fp-danger)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {daySleep && (
            <div className="py-2 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <Moon className="h-3.5 w-3.5 text-[var(--fp-accent)]" />
                <span>
                  Sleep: <strong>{daySleep.durationHours} h</strong> (
                  {daySleep.bedTime}–{daySleep.wakeTime})
                </span>
              </div>
              <button
                type="button"
                aria-label="Delete sleep log"
                onClick={() => deleteSleepLog(daySleep.id)}
                className="p-1.5 text-[var(--fp-danger)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {dayMeals.length === 0 &&
            dayWorkouts.length === 0 &&
            !dayWeight &&
            !daySleep &&
            dayWaterMl === 0 && (
              <p className="text-xs text-[var(--fp-muted)] py-3">
                No records on {selectedDay}. Use the buttons above to log an
                entry for this date.
              </p>
            )}
        </div>
      </Card>
    </div>
  );
}
