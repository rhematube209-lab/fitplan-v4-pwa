"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Dumbbell,
  Minus,
  Plus,
  Ruler,
  Scale,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { getLocalDateKey } from "@/data/defaults";
import {
  formatLength,
  formatWeight,
  roundTo,
  toDisplayWeight,
} from "@/lib/nutrition";
import {
  formatReadableDate,
  getDayIndexMonSun,
  shiftDateKey,
} from "@/lib/sleep";
import { downloadFile } from "@/lib/utils";
import type {
  PhotoAngle,
  WorkoutSession,
  WorkoutSetLog,
} from "@/types/fitplan";

type RangeOption = "7d" | "30d" | "90d" | "all";
type LogTab = "weight" | "measurements";
type TrendCardView = "weight" | "calendar";

function groupSetsByExercise(sets: WorkoutSetLog[]) {
  const groups: Array<{ exerciseName: string; sets: WorkoutSetLog[] }> = [];
  const indexByName = new Map<string, number>();

  for (const s of sets) {
    const existingIdx = indexByName.get(s.exerciseName);
    if (existingIdx !== undefined) {
      groups[existingIdx].sets.push(s);
    } else {
      indexByName.set(s.exerciseName, groups.length);
      groups.push({ exerciseName: s.exerciseName, sets: [s] });
    }
  }
  return groups;
}

const RING_RADIUS = 39;
const RING_CIRCUMFERENCE = roundTo(2 * Math.PI * RING_RADIUS, 2);

const GUIDANCE_RULES = [
  {
    condition: "Losing 0.3–0.6 kg/week",
    action: "Keep current target",
    highlight: true,
  },
  {
    condition: "Stable weight, smaller waist",
    action: "Keep plan (recomposition)",
    highlight: true,
  },
  {
    condition: "No weight or waist change (3 wks)",
    action: "Adjust −150 kcal gently",
    highlight: false,
  },
  {
    condition: "Losing too fast or fatigue",
    action: "Increase +150–200 kcal",
    highlight: false,
  },
] as const;

export default function ProgressPage() {
  const {
    dataset,
    openQuickAction,
    deleteWeightLog,
    deleteBodyMeasurement,
    deleteProgressPhoto,
  } = useFitplan();

  const [range, setRange] = useState<RangeOption>("30d");
  const [logTab, setLogTab] = useState<LogTab>("weight");
  const [trendView, setTrendView] = useState<TrendCardView>("weight");
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const viewMenuRef = useRef<HTMLDivElement | null>(null);
  const todayKey = getLocalDateKey();
  const [monthCursor, setMonthCursor] = useState(() => {
    const [y, m] = todayKey.split("-").map(Number);
    return { year: y, month: m - 1 };
  });
  const [inspectedDate, setInspectedDate] = useState<string | null>(null);
  const weightUnit = dataset.preferences.weightUnit;
  const lengthUnit = dataset.preferences.lengthUnit;

  useEffect(() => {
    if (!viewMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        viewMenuRef.current &&
        !viewMenuRef.current.contains(e.target as Node)
      ) {
        setViewMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setViewMenuOpen(false);
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [viewMenuOpen]);

  const sortedWeights = useMemo(
    () => [...dataset.weightLogs].sort((a, b) => a.date.localeCompare(b.date)),
    [dataset.weightLogs]
  );

  const filteredWeights = useMemo(() => {
    if (range === "all") return sortedWeights;
    const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
    const cutoff = shiftDateKey(todayKey, -days);
    return sortedWeights.filter((w) => w.date >= cutoff);
  }, [sortedWeights, range, todayKey]);

  const chartData = useMemo(
    () =>
      filteredWeights.map((w) => ({
        date: w.date.slice(5),
        fullDate: w.date,
        weight: toDisplayWeight(w.weightKg, weightUnit),
      })),
    [filteredWeights, weightUnit]
  );

  const weeklyAverageKg = useMemo(() => {
    const cutoff = shiftDateKey(todayKey, -6);
    const last7 = sortedWeights.filter((w) => w.date >= cutoff);
    if (!last7.length) return null;
    return roundTo(
      last7.reduce((a, w) => a + w.weightKg, 0) / last7.length,
      1
    );
  }, [sortedWeights, todayKey]);

  const startWeight = dataset.profile.startingWeightKg;
  const currentWeight =
    sortedWeights.at(-1)?.weightKg ?? dataset.profile.currentWeightKg;
  const targetWeight = dataset.goals.targetWeightKg;

  const displayCurrent = toDisplayWeight(currentWeight, weightUnit);
  const displayStart = toDisplayWeight(startWeight, weightUnit);
  const displayTarget = toDisplayWeight(targetWeight, weightUnit);
  const displayChange = roundTo(displayCurrent - displayStart, 1);

  const totalGoalDelta = Math.abs(startWeight - targetWeight);
  const achievedDelta =
    startWeight >= targetWeight
      ? Math.max(0, startWeight - currentWeight)
      : Math.max(0, currentWeight - startWeight);
  const pct =
    totalGoalDelta > 0
      ? Math.min(100, Math.round((achievedDelta / totalGoalDelta) * 100))
      : 100;
  const ringOffset = roundTo(RING_CIRCUMFERENCE * (1 - pct / 100), 2);

  const yDomain = useMemo<[number, number]>(() => {
    const values = [...chartData.map((d) => d.weight), displayTarget];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const pad = Math.max(1.5, roundTo((max - min) * 0.2, 1));
    return [Math.floor(min - pad), Math.ceil(max + pad)];
  }, [chartData, displayTarget]);

  const latestChartPoint = chartData.at(-1) ?? null;

  // Workout attendance calendar lookup & monthly grid
  const sessionsByDate = useMemo(() => {
    const map = new Map<string, WorkoutSession[]>();
    for (const s of dataset.workoutSessions) {
      const list = map.get(s.date);
      if (list) {
        list.push(s);
      } else {
        map.set(s.date, [s]);
      }
    }
    return map;
  }, [dataset.workoutSessions]);

  const calendarMeta = useMemo(() => {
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
      hasWorkedOut: boolean;
      isFuture: boolean;
      isToday: boolean;
      sessions: WorkoutSession[];
    }> = [];

    for (let i = 0; i < offset; i++) {
      cells.push({
        dateKey: null,
        dayNum: null,
        hasWorkedOut: false,
        isFuture: false,
        isToday: false,
        sessions: [],
      });
    }

    let workedCount = 0;
    let missedCount = 0;

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const dt = new Date(monthCursor.year, monthCursor.month, dayNum, 12, 0, 0);
      const dk = getLocalDateKey(dt);
      const sessions = sessionsByDate.get(dk) ?? [];
      const hasWorkedOut = sessions.some((s) => s.status === "completed");
      const isFuture = dk > todayKey;
      const isToday = dk === todayKey;

      if (!isFuture) {
        if (hasWorkedOut) {
          workedCount += 1;
        } else {
          missedCount += 1;
        }
      }

      cells.push({
        dateKey: dk,
        dayNum,
        hasWorkedOut,
        isFuture,
        isToday,
        sessions,
      });
    }

    const monthTitle = first.toLocaleDateString(undefined, {
      month: "short",
      year: "numeric",
    });

    const [todayY, todayM] = todayKey.split("-").map(Number);
    const isAtCurrentMonth =
      monthCursor.year > todayY ||
      (monthCursor.year === todayY && monthCursor.month >= todayM - 1);

    return { cells, workedCount, missedCount, monthTitle, isAtCurrentMonth };
  }, [monthCursor, sessionsByDate, todayKey]);

  const inspectedSessions = useMemo(
    () =>
      inspectedDate
        ? [...(sessionsByDate.get(inspectedDate) ?? [])].sort((a, b) =>
            a.time.localeCompare(b.time)
          )
        : [],
    [inspectedDate, sessionsByDate]
  );

  const inspectedRoutine = useMemo(() => {
    if (!inspectedDate) return null;
    const dayIdx = getDayIndexMonSun(inspectedDate);
    return (
      dataset.workoutProgram.find((d) => d.dayIndex === dayIdx) ?? null
    );
  }, [inspectedDate, dataset.workoutProgram]);

  // Photo comparison dates
  const photoDates = useMemo(
    () => [...new Set(dataset.progressPhotos.map((p) => p.date))].sort(),
    [dataset.progressPhotos]
  );
  const [compareDateA, setCompareDateA] = useState<string>("");
  const [compareDateB, setCompareDateB] = useState<string>("");
  const effectiveA = photoDates.includes(compareDateA)
    ? compareDateA
    : (photoDates[0] ?? "");
  const effectiveB = photoDates.includes(compareDateB)
    ? compareDateB
    : (photoDates.at(-1) ?? "");

  const DeltaIcon =
    displayChange < 0 ? TrendingDown : displayChange > 0 ? TrendingUp : Minus;

  return (
    <div className="space-y-5">
      {/* 1. Clean Minimal Top Header */}
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[26px] leading-[32px] font-bold tracking-[-0.015em] text-[var(--fp-text)]">
            Progress
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0 pt-0.5">
          <button
            type="button"
            onClick={() => openQuickAction({ type: "measurement" })}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full bg-[var(--fp-card2)] text-[var(--fp-text)] text-xs font-semibold hover:opacity-90 active:scale-95 transition-all duration-150 cursor-pointer"
          >
            <Ruler className="h-4 w-4" />
            <span>Measure</span>
          </button>
          <button
            type="button"
            onClick={() => openQuickAction({ type: "weight" })}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-full bg-[#28763e] text-white text-xs font-semibold shadow-sm hover:bg-[#025d28] active:scale-95 transition-all duration-150 cursor-pointer"
          >
            <Scale className="h-4 w-4" />
            <span>Weigh in</span>
          </button>
        </div>
      </header>

      {/* 2. Hero Telemetry Card (Dark Forest Charcoal #18231d) */}
      <section className="relative overflow-hidden rounded-3xl bg-[#18231d] text-white p-5 shadow-md border border-white/5">
        <div className="pointer-events-none absolute -right-12 -top-12 w-44 h-44 rounded-full bg-[#28763e]/25 blur-2xl" />
        <div className="relative flex items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="text-[11px] leading-[14px] font-medium uppercase tracking-wider text-[#a9fab4]/80">
                Current weight
              </span>
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#28763e]/40 border border-[#89d895]/30 text-[#a4f5af] text-[11px] font-medium tabular-nums">
                <DeltaIcon className="h-3.5 w-3.5" />
                {displayChange > 0 ? `+${displayChange}` : displayChange}{" "}
                {weightUnit}
              </span>
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="text-[40px] leading-none font-bold tracking-tight tabular-nums text-white">
                {displayCurrent}
              </span>
              <span className="text-base text-white/65 font-medium">
                {weightUnit}
              </span>
            </div>

            <p className="text-[13px] leading-[18px] text-white/70 tabular-nums">
              Goal:{" "}
              <span className="text-white font-medium">
                {formatWeight(targetWeight, weightUnit)}
              </span>
            </p>
          </div>

          {/* SVG Circular Radial Progress Ring */}
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg
              aria-label={`${pct}% of weight goal`}
              className="w-full h-full -rotate-90"
              viewBox="0 0 96 96"
            >
              <circle
                cx="48"
                cy="48"
                fill="none"
                r={RING_RADIUS}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="7"
              />
              <circle
                cx="48"
                cy="48"
                fill="none"
                r={RING_RADIUS}
                stroke="#89d895"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={ringOffset}
                strokeLinecap="round"
                strokeWidth="7"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[17px] leading-none font-bold text-white tabular-nums">
                {pct}%
              </span>
              <span className="text-[11px] leading-[14px] text-white/65 mt-0.5">
                of goal
              </span>
            </div>
          </div>
        </div>

        {/* 3-Column Mini-Stat Footer */}
        <div className="relative mt-5 pt-4 border-t border-white/10 grid grid-cols-3 gap-3">
          <div>
            <p className="text-[11px] leading-[14px] font-medium text-white/60">
              Starting
            </p>
            <p className="text-sm font-semibold text-white tabular-nums mt-0.5">
              {formatWeight(startWeight, weightUnit)}
            </p>
          </div>
          <div>
            <p className="text-[11px] leading-[14px] font-medium text-white/60">
              Target
            </p>
            <p className="text-sm font-semibold text-white tabular-nums mt-0.5">
              {formatWeight(targetWeight, weightUnit)}
            </p>
          </div>
          <div>
            <p className="text-[11px] leading-[14px] font-medium text-white/60">
              7-day avg
            </p>
            <p className="text-sm font-semibold text-[#a4f5af] tabular-nums mt-0.5">
              {weeklyAverageKg != null
                ? formatWeight(weeklyAverageKg, weightUnit)
                : "—"}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Weight Trend Chart / Workout Calendar Switcher Card */}
      <section className="rounded-3xl bg-[var(--fp-card)] p-5 shadow-[var(--fp-shadow)] border border-[var(--fp-line)]/50 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div ref={viewMenuRef} className="relative">
            <h2 className="text-[17px] leading-[22px] font-semibold text-[var(--fp-text)]">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={viewMenuOpen}
                aria-label="Switch trend or workout calendar view"
                onClick={() => setViewMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 -ml-2.5 rounded-xl hover:bg-[var(--fp-card2)] transition-colors cursor-pointer"
              >
                <span>
                  {trendView === "weight" ? "Weight trend" : "Workout calendar"}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[var(--fp-muted)] transition-transform duration-150 ${
                    viewMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </h2>

            {viewMenuOpen && (
              <div
                role="menu"
                aria-label="Progress card view options"
                className="absolute left-0 top-full mt-1.5 z-30 w-52 rounded-2xl bg-[var(--fp-card)] border border-[var(--fp-line)] shadow-xl p-1.5 space-y-0.5"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setTrendView("weight");
                    setViewMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    trendView === "weight"
                      ? "bg-[var(--fp-accent-soft)] text-[var(--fp-accent)]"
                      : "text-[var(--fp-text)] hover:bg-[var(--fp-card2)]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <TrendingDown className="h-3.5 w-3.5" />
                    <span>Weight trend</span>
                  </span>
                  {trendView === "weight" && <Check className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setTrendView("calendar");
                    setViewMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    trendView === "calendar"
                      ? "bg-[var(--fp-accent-soft)] text-[var(--fp-accent)]"
                      : "text-[var(--fp-text)] hover:bg-[var(--fp-card2)]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span>Workout calendar</span>
                  </span>
                  {trendView === "calendar" && <Check className="h-3.5 w-3.5" />}
                </button>
              </div>
            )}
          </div>

          {trendView === "weight" ? (
            <div
              aria-label="Timeframe filter"
              role="group"
              className="inline-flex items-center p-1 rounded-full bg-[var(--fp-card2)]"
            >
              {(["7d", "30d", "90d", "all"] as const).map((r) => {
                const active = range === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase transition-colors cursor-pointer ${
                      active
                        ? "bg-[#28763e] text-white shadow-sm"
                        : "text-[var(--fp-muted)] hover:text-[var(--fp-text)]"
                    }`}
                  >
                    {r}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--fp-card2)]">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() =>
                  setMonthCursor((c) => {
                    const d = new Date(c.year, c.month - 1, 1, 12, 0, 0);
                    return { year: d.getFullYear(), month: d.getMonth() };
                  })
                }
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--fp-text)] hover:bg-[var(--fp-card)] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 text-xs font-semibold text-[var(--fp-text)] tabular-nums">
                {calendarMeta.monthTitle}
              </span>
              <button
                type="button"
                aria-label="Next month"
                disabled={calendarMeta.isAtCurrentMonth}
                onClick={() =>
                  setMonthCursor((c) => {
                    const d = new Date(c.year, c.month + 1, 1, 12, 0, 0);
                    return { year: d.getFullYear(), month: d.getMonth() };
                  })
                }
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--fp-text)] hover:bg-[var(--fp-card)] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {trendView === "weight" ? (
          chartData.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--fp-muted)]">
              No weight entries in this timeframe. Log your first weigh-in to
              visualize your trend.
            </div>
          ) : (
            <div className="relative w-full h-52">
              {latestChartPoint && (
                <div className="hidden sm:inline-flex items-center absolute right-2 top-1 z-10 bg-[#18231d] text-white px-2.5 py-1 rounded-full shadow-md text-xs font-semibold tabular-nums pointer-events-none">
                  {latestChartPoint.date} · {latestChartPoint.weight}{" "}
                  {weightUnit}
                </div>
              )}
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 18, right: 8, left: -12, bottom: 2 }}
                >
                  <defs>
                    <linearGradient
                      id="weightAreaGrad"
                      x1="0"
                      x2="0"
                      y1="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="var(--fp-accent)"
                        stopOpacity={0.22}
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--fp-accent)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 4"
                    stroke="var(--fp-line)"
                  />
                  <XAxis
                    dataKey="date"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--fp-muted)" }}
                  />
                  <YAxis
                    domain={yDomain}
                    fontSize={11}
                    width={42}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--fp-muted)" }}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} ${weightUnit}`, "Weight"]}
                    labelFormatter={(label, payload) =>
                      payload?.[0]?.payload?.fullDate ?? String(label)
                    }
                    contentStyle={{
                      backgroundColor: "#18231d",
                      borderColor: "rgba(255,255,255,0.12)",
                      borderRadius: "9999px",
                      padding: "6px 12px",
                      fontSize: "12px",
                      color: "#ffffff",
                    }}
                    itemStyle={{ color: "#a4f5af", fontWeight: 600 }}
                    labelStyle={{ color: "#ffffff", fontWeight: 600 }}
                  />
                  <ReferenceLine
                    y={displayTarget}
                    stroke="var(--fp-accent)"
                    strokeOpacity={0.65}
                    strokeDasharray="5 4"
                    strokeWidth={1.5}
                    label={{
                      value: `Target ${displayTarget} ${weightUnit}`,
                      position: "insideBottomRight",
                      fill: "var(--fp-accent)",
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="weight"
                    stroke="var(--fp-accent)"
                    strokeWidth={2.5}
                    fill="url(#weightAreaGrad)"
                    dot={{ r: 3.5, fill: "var(--fp-accent)", strokeWidth: 0 }}
                    activeDot={{
                      r: 5,
                      fill: "var(--fp-accent)",
                      stroke: "#ffffff",
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )
        ) : (
          <div className="space-y-3">
            {/* Monthly attendance summary pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 dark:bg-emerald-500/25 text-emerald-800 dark:text-emerald-200 font-semibold tabular-nums">
                <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                Worked out: {calendarMeta.workedCount}d
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/12 dark:bg-red-500/20 text-red-700 dark:text-red-300 font-semibold tabular-nums">
                <span className="w-2 h-2 rounded-full bg-red-600 dark:bg-red-400" />
                No workout: {calendarMeta.missedCount}d
              </span>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-[var(--fp-muted)]">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, idx) => (
                <span key={idx}>{d}</span>
              ))}
            </div>

            {/* Day Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {calendarMeta.cells.map((cell, idx) => {
                if (!cell.dateKey) {
                  return <span key={`empty-${idx}`} />;
                }
                const stateLabel = cell.isFuture
                  ? "Upcoming"
                  : cell.hasWorkedOut
                    ? "Worked out"
                    : "No workout";

                const toneClass = cell.isFuture
                  ? "bg-[var(--fp-card2)]/40 border-transparent text-[var(--fp-muted)] opacity-45 cursor-not-allowed"
                  : cell.hasWorkedOut
                    ? "bg-emerald-500/15 border-emerald-600/40 text-emerald-900 dark:bg-emerald-500/25 dark:border-emerald-400/50 dark:text-emerald-200 hover:brightness-95 cursor-pointer"
                    : "bg-red-500/12 border-red-500/35 text-red-800 dark:bg-red-500/20 dark:border-red-400/45 dark:text-red-200 hover:brightness-95 cursor-pointer";

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    disabled={cell.isFuture}
                    aria-label={`${cell.dateKey} ${stateLabel}`}
                    onClick={() => setInspectedDate(cell.dateKey)}
                    className={`min-h-[42px] sm:min-h-[46px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-xs font-semibold tabular-nums transition-transform active:scale-95 ${toneClass} ${
                      cell.isToday
                        ? "ring-2 ring-[var(--fp-accent)] ring-offset-1 ring-offset-[var(--fp-card)]"
                        : ""
                    }`}
                  >
                    <span>{cell.dayNum}</span>
                    {!cell.isFuture && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          cell.hasWorkedOut
                            ? "bg-emerald-600 dark:bg-emerald-400"
                            : "bg-red-600 dark:bg-red-400"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--fp-line)]/50 text-[11px] text-[var(--fp-muted)]">
              <span>Green = worked out · Red = missed</span>
              <span>Tap a day to view workouts</span>
            </div>
          </div>
        )}
      </section>

      {/* 4. Logs & Measurements (Segmented Tabbed Card) */}
      <section className="rounded-3xl bg-[var(--fp-card)] p-5 shadow-[var(--fp-shadow)] border border-[var(--fp-line)]/50 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Progress history type"
            className="inline-flex items-center p-1 rounded-full bg-[var(--fp-card2)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={logTab === "weight"}
              onClick={() => setLogTab("weight")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                logTab === "weight"
                  ? "bg-[var(--fp-card)] text-[var(--fp-text)] shadow-sm"
                  : "text-[var(--fp-muted)] hover:text-[var(--fp-text)]"
              }`}
            >
              Weight history
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={logTab === "measurements"}
              onClick={() => setLogTab("measurements")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                logTab === "measurements"
                  ? "bg-[var(--fp-card)] text-[var(--fp-text)] shadow-sm"
                  : "text-[var(--fp-muted)] hover:text-[var(--fp-text)]"
              }`}
            >
              Measurements
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              openQuickAction({
                type: logTab === "weight" ? "weight" : "measurement",
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--fp-accent-soft)] text-[var(--fp-accent)] text-xs font-semibold hover:opacity-90 active:scale-95 transition-all cursor-pointer"
          >
            <span>+ Add</span>
          </button>
        </div>

        {logTab === "weight" ? (
          sortedWeights.length === 0 ? (
            <p className="text-[13px] text-[var(--fp-muted)] py-2">
              No weight logs yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--fp-card2)] max-h-64 overflow-y-auto">
              {[...sortedWeights].reverse().map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between py-2.5 gap-2"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="text-sm font-semibold text-[var(--fp-text)] tabular-nums">
                      {formatWeight(w.weightKg, weightUnit)}
                    </span>
                    <span className="text-[13px] text-[var(--fp-muted)] tabular-nums">
                      {w.date}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete weight ${w.date}`}
                    onClick={() => deleteWeightLog(w.id)}
                    className="p-1.5 rounded-lg text-[var(--fp-muted)] hover:text-[var(--fp-danger)] hover:bg-[var(--fp-card2)] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )
        ) : dataset.bodyMeasurements.length === 0 ? (
          <p className="text-[13px] text-[var(--fp-muted)] py-2">
            Track waist, chest, arms, shoulders, hips, thighs &amp; optional
            body fat %.
          </p>
        ) : (
          <div className="divide-y divide-[var(--fp-card2)] max-h-64 overflow-y-auto">
            {[...dataset.bodyMeasurements]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((bm) => (
                <div
                  key={bm.id}
                  className="flex items-start justify-between gap-2 py-2.5"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--fp-text)] tabular-nums">
                      {bm.date}
                    </p>
                    <p className="text-[13px] text-[var(--fp-muted)] tabular-nums leading-relaxed">
                      {[
                        bm.waistCm != null &&
                          `Waist ${formatLength(bm.waistCm, lengthUnit)}`,
                        bm.chestCm != null &&
                          `Chest ${formatLength(bm.chestCm, lengthUnit)}`,
                        bm.armCm != null &&
                          `Arms ${formatLength(bm.armCm, lengthUnit)}`,
                        bm.shouldersCm != null &&
                          `Shoulders ${formatLength(
                            bm.shouldersCm,
                            lengthUnit
                          )}`,
                        bm.hipsCm != null &&
                          `Hips ${formatLength(bm.hipsCm, lengthUnit)}`,
                        bm.thighCm != null &&
                          `Thighs ${formatLength(bm.thighCm, lengthUnit)}`,
                        bm.bodyFatPct != null && `BF ${bm.bodyFatPct}%`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete measurement ${bm.date}`}
                    onClick={() => deleteBodyMeasurement(bm.id)}
                    className="p-1.5 rounded-lg text-[var(--fp-muted)] hover:text-[var(--fp-danger)] hover:bg-[var(--fp-card2)] transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* 5. Private Progress Photos (Comparison Studio) */}
      <section className="rounded-3xl bg-[var(--fp-card)] p-5 shadow-[var(--fp-shadow)] border border-[var(--fp-line)]/50 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[17px] leading-[22px] font-semibold text-[var(--fp-text)]">
              Private Progress Photos
            </h2>
            <p className="text-[13px] text-[var(--fp-muted)] mt-0.5">
              Private only — stored locally and in private user-scoped storage
            </p>
          </div>
          <button
            type="button"
            onClick={() => openQuickAction({ type: "photo" })}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-full bg-[#28763e] text-white text-xs font-semibold hover:bg-[#025d28] active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <Camera className="h-4 w-4" />
            <span>Add Photo</span>
          </button>
        </div>

        {photoDates.length === 0 ? (
          <p className="text-[13px] text-[var(--fp-muted)] py-3">
            No progress photos yet. Add Front, Side, and Back photos to compare
            before-and-after changes over time.
          </p>
        ) : (
          <div className="space-y-4">
            {/* Date Comparison Selectors */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="compare-date-a"
                  className="block text-[11px] font-medium text-[var(--fp-muted)] mb-1"
                >
                  Before (Date A)
                </label>
                <select
                  id="compare-date-a"
                  value={effectiveA}
                  onChange={(e) => setCompareDateA(e.target.value)}
                  className="w-full h-10 rounded-xl bg-[var(--fp-card2)] text-[var(--fp-text)] border-0 px-3 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--fp-accent)]"
                >
                  {photoDates.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="compare-date-b"
                  className="block text-[11px] font-medium text-[var(--fp-muted)] mb-1"
                >
                  After (Date B)
                </label>
                <select
                  id="compare-date-b"
                  value={effectiveB}
                  onChange={(e) => setCompareDateB(e.target.value)}
                  className="w-full h-10 rounded-xl bg-[var(--fp-card2)] text-[var(--fp-text)] border-0 px-3 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--fp-accent)]"
                >
                  {photoDates.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {([effectiveA, effectiveB] as string[])
              .filter((d, idx, arr) => d && (idx === 0 || d !== arr[0]))
              .map((dateStr, blockIdx) => (
                <div
                  key={dateStr}
                  className={`space-y-2 ${blockIdx > 0 ? "pt-1" : ""}`}
                >
                  <p className="text-xs font-semibold text-[var(--fp-accent)] tabular-nums">
                    {dateStr}
                  </p>
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    {(["Front", "Side", "Back"] as PhotoAngle[]).map(
                      (angle) => {
                        const photo = dataset.progressPhotos.find(
                          (p) => p.date === dateStr && p.angle === angle
                        );
                        return photo?.dataUrl ? (
                          <div
                            key={angle}
                            className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[var(--fp-card2)] group"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photo.dataUrl}
                              alt={`${angle} progress photo ${dateStr}`}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-md text-white text-[11px] font-medium">
                              {angle}
                            </span>
                            <div className="absolute bottom-2 right-2 flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Download ${angle} photo ${dateStr}`}
                                onClick={() => {
                                  fetch(photo.dataUrl!)
                                    .then((r) => r.blob())
                                    .then((b) =>
                                      downloadFile(
                                        b,
                                        `fitplan-${dateStr}-${angle.toLowerCase()}.jpg`
                                      )
                                    );
                                }}
                                className="p-1.5 rounded-full bg-white/85 backdrop-blur-md text-[#191c1b] hover:bg-white shadow-sm cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${angle} photo ${dateStr}`}
                                onClick={() => deleteProgressPhoto(photo.id)}
                                className="p-1.5 rounded-full bg-white/85 backdrop-blur-md text-[#ba1a1a] hover:bg-white shadow-sm cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            key={angle}
                            type="button"
                            onClick={() =>
                              openQuickAction({
                                type: "photo",
                                date: dateStr,
                              })
                            }
                            className="aspect-[3/4] rounded-2xl border border-dashed border-[var(--fp-line)] bg-[var(--fp-card2)]/70 hover:bg-[var(--fp-card2)] flex flex-col items-center justify-center gap-1 text-[var(--fp-muted)] hover:text-[var(--fp-accent)] transition-colors cursor-pointer"
                          >
                            <span className="text-sm font-semibold">+ Add</span>
                            <span className="text-[11px] font-medium">
                              {angle}
                            </span>
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* 6. 16-Week Guidance (Editorial Callout Card with Left-Accent Rules) */}
      <section className="rounded-3xl bg-[var(--fp-card2)] p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] leading-[22px] font-semibold text-[var(--fp-text)]">
            16-week guidance &amp; adjustment rules
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[var(--fp-card)] text-[11px] font-medium text-[var(--fp-muted)] shrink-0">
            Illustrative only
          </span>
        </div>
        <p className="text-[13px] leading-[18px] text-[var(--fp-muted)]">
          Use 2–3 week rolling averages (~0.3–0.6 kg/week fat loss) before
          adjusting calories.
        </p>
        <div className="space-y-2.5">
          {GUIDANCE_RULES.map((rule) => (
            <div
              key={rule.condition}
              className={`border-l-[3px] pl-3 py-0.5 ${
                rule.highlight
                  ? "border-[var(--fp-accent)]"
                  : "border-[var(--fp-line)]"
              }`}
            >
              <p className="text-sm text-[var(--fp-text)]">{rule.condition}</p>
              <p
                className={`text-xs font-semibold mt-0.5 ${
                  rule.highlight
                    ? "text-[var(--fp-accent)]"
                    : "text-[var(--fp-text)]"
                }`}
              >
                {rule.action}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Day Workout Inspection Modal */}
      {inspectedDate && (
        <Dialog
          open={true}
          onOpenChange={(open) => {
            if (!open) setInspectedDate(null);
          }}
        >
          <DialogContent
            title={formatReadableDate(inspectedDate)}
            subtitle={
              inspectedRoutine
                ? `${inspectedRoutine.dayName} · ${inspectedRoutine.title}`
                : "Workout history"
            }
          >
            <div className="space-y-4">
              {/* Status Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {inspectedSessions.some((s) => s.status === "completed") ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 dark:bg-emerald-500/25 text-emerald-800 dark:text-emerald-200 text-xs font-semibold">
                    <Check className="h-3.5 w-3.5" />
                    Worked out · {inspectedSessions.length}{" "}
                    {inspectedSessions.length === 1 ? "session" : "sessions"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/12 dark:bg-red-500/20 text-red-700 dark:text-red-300 text-xs font-semibold">
                    Didn&apos;t work out
                  </span>
                )}
                {inspectedRoutine && (
                  <span className="px-2.5 py-1 rounded-full bg-[var(--fp-card2)] text-[var(--fp-muted)] text-[11px] font-medium">
                    {inspectedRoutine.isRestDay
                      ? "Scheduled rest day"
                      : `Scheduled: ${inspectedRoutine.title}`}
                  </span>
                )}
              </div>

              {inspectedSessions.length > 0 ? (
                <div className="space-y-3">
                  {inspectedSessions.map((session) => {
                    const exerciseGroups = groupSetsByExercise(session.sets);
                    return (
                      <div
                        key={session.id}
                        className="rounded-2xl bg-[var(--fp-card2)] p-3.5 space-y-2.5 border border-[var(--fp-line)]/50"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <Dumbbell className="h-4 w-4 text-[var(--fp-accent)] shrink-0" />
                              <h3 className="text-sm font-bold text-[var(--fp-text)] truncate">
                                {session.name}
                              </h3>
                            </div>
                            <p className="text-xs text-[var(--fp-muted)] mt-0.5 tabular-nums flex flex-wrap items-center gap-x-2">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {session.time}
                              </span>
                              {session.durationMinutes != null && (
                                <span>· {session.durationMinutes} min</span>
                              )}
                              <span>· {session.sets.length} sets</span>
                              <span>
                                ·{" "}
                                {formatWeight(
                                  session.totalVolumeKg,
                                  weightUnit
                                )}{" "}
                                volume
                              </span>
                            </p>
                          </div>
                        </div>

                        {exerciseGroups.length > 0 ? (
                          <div className="divide-y divide-[var(--fp-line)]/50">
                            {exerciseGroups.map((grp) => (
                              <div
                                key={grp.exerciseName}
                                className="py-2 first:pt-1 last:pb-0 space-y-1.5"
                              >
                                <div className="text-xs font-semibold text-[var(--fp-text)]">
                                  {grp.exerciseName}
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {grp.sets.map((s) => {
                                    const label = s.durationSeconds
                                      ? `${s.durationSeconds}s`
                                      : s.weightKg != null && s.weightKg > 0
                                        ? `${toDisplayWeight(s.weightKg, weightUnit)} ${weightUnit} × ${s.reps ?? "–"}`
                                        : `${s.reps ?? "–"} reps`;
                                    return (
                                      <span
                                        key={s.id}
                                        className="px-2 py-0.5 rounded-lg bg-[var(--fp-card)] border border-[var(--fp-line)] text-[11px] font-medium text-[var(--fp-text)] tabular-nums"
                                      >
                                        {s.setType === "warmup" ? "W · " : ""}
                                        {label}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-[var(--fp-muted)]">
                            Session completed (no individual sets recorded).
                          </p>
                        )}

                        {session.notes?.trim() && (
                          <p className="text-xs text-[var(--fp-muted)] pt-1 border-t border-[var(--fp-line)]/40">
                            {session.notes}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl bg-[var(--fp-card2)] p-3.5 space-y-2 border border-[var(--fp-line)]/50">
                  <p className="text-xs text-[var(--fp-muted)]">
                    No workout session was logged on {inspectedDate}.
                  </p>
                  {inspectedRoutine &&
                    !inspectedRoutine.isRestDay &&
                    inspectedRoutine.exercises.length > 0 && (
                      <div className="pt-1 border-t border-[var(--fp-line)]/40 space-y-1">
                        <div className="text-[11px] font-semibold text-[var(--fp-text)]">
                          Planned routine ({inspectedRoutine.title}):
                        </div>
                        <ul className="space-y-0.5 text-xs text-[var(--fp-muted)]">
                          {inspectedRoutine.exercises.slice(0, 6).map((ex) => (
                            <li
                              key={ex.id}
                              className="flex items-center justify-between gap-2 tabular-nums"
                            >
                              <span className="truncate">{ex.name}</span>
                              <span className="shrink-0 font-medium">
                                {ex.targetSets} × {ex.targetReps}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  const targetDate = inspectedDate;
                  setInspectedDate(null);
                  openQuickAction({ type: "workout", date: targetDate });
                }}
                className="w-full h-11 rounded-full bg-[#28763e] hover:bg-[#025d28] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Log workout for {inspectedDate}</span>
              </button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
