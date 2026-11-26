"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Flame } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/progress";
import { getLocalDateKey, getWeekMondayKey } from "@/data/defaults";
import {
  buildPeriodReport,
  computeLoggingStreak,
  computeStrengthAnalytics,
} from "@/lib/analytics";
import { buildSmartRecommendations } from "@/lib/recommendations";
import { shiftDateKey } from "@/lib/sleep";

export default function ReportsPage() {
  const { dataset, allExercises } = useFitplan();
  const todayKey = getLocalDateKey();
  const currentWeekMonday = getWeekMondayKey();

  const [periodMode, setPeriodMode] = useState<"daily" | "weekly" | "monthly">(
    "weekly"
  );
  const [cursorStart, setCursorStart] = useState<string>(currentWeekMonday);

  const effectiveDays =
    periodMode === "daily" ? 1 : periodMode === "weekly" ? 7 : 30;

  const effectiveStart = useMemo(() => {
    if (periodMode === "daily") return todayKey;
    if (periodMode === "monthly") return shiftDateKey(todayKey, -29);
    return cursorStart;
  }, [periodMode, todayKey, cursorStart]);

  const report = useMemo(
    () => buildPeriodReport(dataset, effectiveStart, effectiveDays, todayKey),
    [dataset, effectiveStart, effectiveDays, todayKey]
  );

  const strength = useMemo(
    () => computeStrengthAnalytics(dataset.workoutSessions, allExercises),
    [dataset.workoutSessions, allExercises]
  );

  const streak = useMemo(
    () => computeLoggingStreak(dataset, todayKey),
    [dataset, todayKey]
  );

  const recommendations = useMemo(
    () => buildSmartRecommendations(dataset, todayKey),
    [dataset, todayKey]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">Reports</h1>
          <p className="text-xs text-[var(--fp-muted)]">
            Consistency, adherence, strength & smart recommendations
          </p>
        </div>
        <Badge>
          <Flame className="h-3.5 w-3.5" /> {streak}-day streak
        </Badge>
      </div>

      {/* Period selector */}
      <div className="grid grid-cols-3 gap-1.5 bg-[var(--fp-card)] border border-[var(--fp-line)] p-1 rounded-xl">
        {(["daily", "weekly", "monthly"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setPeriodMode(m)}
            className={`min-h-[38px] rounded-lg text-xs font-bold capitalize cursor-pointer ${
              periodMode === m
                ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)]"
                : "text-[var(--fp-muted)]"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Date Range Navigation (for Weekly) */}
      <Card accentTop className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          {periodMode === "weekly" ? (
            <Button
              size="icon"
              variant="secondary"
              aria-label="Previous week"
              onClick={() => setCursorStart((d) => shiftDateKey(d, -7))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          ) : (
            <span />
          )}
          <div className="text-center">
            <div className="text-sm font-bold tabular-nums">
              {report.startDate} – {report.endDate}
            </div>
            <div className="text-[11px] text-[var(--fp-muted)]">
              Averages exclude unlogged meal days
            </div>
          </div>
          {periodMode === "weekly" ? (
            <Button
              size="icon"
              variant="secondary"
              aria-label="Next week"
              disabled={cursorStart >= currentWeekMonday}
              onClick={() => setCursorStart((d) => shiftDateKey(d, 7))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <span />
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <div className="fp-mini p-3">
            <div className="text-[11px] text-[var(--fp-muted)]">
              Avg Calories
            </div>
            <div className="text-lg font-bold tabular-nums">
              {report.avgCalories != null
                ? `${report.avgCalories.toLocaleString()} kcal`
                : "–"}
            </div>
          </div>
          <div className="fp-mini p-3">
            <div className="text-[11px] text-[var(--fp-muted)]">
              Avg Protein
            </div>
            <div className="text-lg font-bold tabular-nums">
              {report.avgProteinG != null ? `${report.avgProteinG} g` : "–"}
            </div>
          </div>
          <div className="fp-mini p-3">
            <div className="text-[11px] text-[var(--fp-muted)]">
              Workouts Completed
            </div>
            <div className="text-lg font-bold tabular-nums">
              {report.workoutsCompleted} / {report.plannedWorkouts} (
              {report.workoutCompletionRatePct}%)
            </div>
          </div>
          <div className="fp-mini p-3">
            <div className="text-[11px] text-[var(--fp-muted)]">
              Weight Change
            </div>
            <div className="text-lg font-bold tabular-nums">
              {report.weightChangeKg != null
                ? `${report.weightChangeKg > 0 ? "+" : ""}${report.weightChangeKg} kg`
                : "–"}
            </div>
          </div>
          <div className="fp-mini p-3">
            <div className="text-[11px] text-[var(--fp-muted)]">
              Waist Change
            </div>
            <div className="text-lg font-bold tabular-nums">
              {report.waistChangeCm != null
                ? `${report.waistChangeCm > 0 ? "+" : ""}${report.waistChangeCm} cm`
                : "–"}
            </div>
          </div>
          <div className="fp-mini p-3">
            <div className="text-[11px] text-[var(--fp-muted)]">Avg Sleep</div>
            <div className="text-lg font-bold tabular-nums">
              {report.avgSleepHours != null
                ? `${report.avgSleepHours} h`
                : "–"}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="fp-mini p-3">
            <div className="text-[var(--fp-muted)]">Macro Distribution</div>
            <div className="font-bold mt-1 tabular-nums">
              P {report.macroDistributionPct.protein}% · C{" "}
              {report.macroDistributionPct.carbs}% · F{" "}
              {report.macroDistributionPct.fat}%
            </div>
          </div>
          <div className="fp-mini p-3">
            <div className="text-[var(--fp-muted)]">Water Goal Days</div>
            <div className="font-bold mt-1 tabular-nums">
              {report.waterGoalDays} / {report.daysCount} days
            </div>
          </div>
        </div>

        {report.dailySeries.length > 0 && (
          <div>
            <h3 className="text-xs font-bold mb-2">
              Protein consistency ({periodMode})
            </h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.dailySeries}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--fp-line)"
                  />
                  <XAxis dataKey="label" fontSize={11} />
                  <YAxis fontSize={11} width={36} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--fp-card)",
                      borderColor: "var(--fp-line)",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "var(--fp-text)",
                    }}
                  />
                  <Bar
                    dataKey="protein"
                    name="Protein (g)"
                    fill="var(--fp-accent)"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </Card>

      {/* Strength Progression Summary */}
      <Card>
        <CardHeader className="mb-2">
          <CardTitle>Strength progression</CardTitle>
          <Link
            href="/workout"
            className="text-xs font-semibold text-[var(--fp-accent)]"
          >
            Full analytics
          </Link>
        </CardHeader>
        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div className="fp-mini p-2.5">
            <div className="text-[var(--fp-muted)]">Completed Sessions</div>
            <div className="text-base font-bold tabular-nums">
              {strength.totalSessions}
            </div>
          </div>
          <div className="fp-mini p-2.5">
            <div className="text-[var(--fp-muted)]">Lifetime Volume</div>
            <div className="text-base font-bold tabular-nums">
              {strength.totalVolumeKg.toLocaleString()} kg
            </div>
          </div>
          <div className="fp-mini p-2.5">
            <div className="text-[var(--fp-muted)]">Personal Records</div>
            <div className="text-base font-bold tabular-nums">
              {strength.personalRecords.length} lifts
            </div>
          </div>
        </div>
      </Card>

      {/* Smart Recommendations */}
      <Card>
        <CardHeader className="mb-2">
          <CardTitle>Personalized recommendations</CardTitle>
          <Badge variant="muted">Rule-based</Badge>
        </CardHeader>
        <div className="space-y-2">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="rounded-xl border-l-2 border-[var(--fp-accent)] bg-[var(--fp-accent-soft)] p-3 text-xs space-y-1"
            >
              <div className="font-bold">{rec.title}</div>
              <p className="text-[var(--fp-muted)] leading-relaxed">
                {rec.message}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
