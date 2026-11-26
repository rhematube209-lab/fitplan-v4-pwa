"use client";

import React, { useMemo, useState } from "react";
import { Camera, Download, Plus, Ruler, Scale, Trash2 } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Badge, Progress } from "@/components/ui/progress";
import { getLocalDateKey } from "@/data/defaults";
import {
  formatLength,
  formatWeight,
  roundTo,
  toDisplayWeight,
} from "@/lib/nutrition";
import { shiftDateKey } from "@/lib/sleep";
import { downloadFile } from "@/lib/utils";
import type { PhotoAngle } from "@/types/fitplan";

type RangeOption = "7d" | "30d" | "90d" | "all";

export default function ProgressPage() {
  const {
    dataset,
    openQuickAction,
    deleteWeightLog,
    deleteBodyMeasurement,
    deleteProgressPhoto,
  } = useFitplan();

  const [range, setRange] = useState<RangeOption>("30d");
  const todayKey = getLocalDateKey();
  const weightUnit = dataset.preferences.weightUnit;
  const lengthUnit = dataset.preferences.lengthUnit;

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
  const totalChange = roundTo(currentWeight - startWeight, 1);

  const totalGoalDelta = Math.abs(startWeight - targetWeight);
  const achievedDelta =
    startWeight >= targetWeight
      ? Math.max(0, startWeight - currentWeight)
      : Math.max(0, currentWeight - startWeight);
  const pct =
    totalGoalDelta > 0
      ? Math.min(100, Math.round((achievedDelta / totalGoalDelta) * 100))
      : 100;

  // Photo comparison dates
  const photoDates = useMemo(
    () =>
      [...new Set(dataset.progressPhotos.map((p) => p.date))].sort(),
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">Progress</h1>
          <p className="text-xs text-[var(--fp-muted)]">
            Body weight, measurements & private transformation photos
          </p>
        </div>
        <div className="flex gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => openQuickAction({ type: "measurement" })}
          >
            <Ruler className="h-3.5 w-3.5" /> Measure
          </Button>
          <Button size="sm" onClick={() => openQuickAction({ type: "weight" })}>
            <Scale className="h-3.5 w-3.5" /> Weigh in
          </Button>
        </div>
      </div>

      {/* Weight Overview */}
      <Card accentTop className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <div className="text-[11px] text-[var(--fp-muted)]">Current</div>
            <div className="text-xl font-bold tabular-nums">
              {formatWeight(currentWeight, weightUnit)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--fp-muted)]">Starting</div>
            <div className="text-xl font-bold tabular-nums">
              {formatWeight(startWeight, weightUnit)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--fp-muted)]">Target</div>
            <div className="text-xl font-bold tabular-nums">
              {formatWeight(targetWeight, weightUnit)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--fp-muted)]">
              Total change
            </div>
            <div className="text-xl font-bold tabular-nums text-[var(--fp-accent)]">
              {totalChange > 0 ? `+${totalChange}` : totalChange} kg
            </div>
          </div>
        </div>

        <Progress value={pct} />
        <div className="flex justify-between text-[11px] text-[var(--fp-muted)]">
          <span>
            {weeklyAverageKg != null
              ? `7-day average: ${formatWeight(weeklyAverageKg, weightUnit)}`
              : "Log weigh-ins to compute 7-day average"}
          </span>
          <span>{pct}% of goal</span>
        </div>
      </Card>

      {/* Weight Trend Chart */}
      <Card>
        <CardHeader className="mb-2">
          <CardTitle>Weight trend</CardTitle>
          <div className="flex gap-1">
            {(["7d", "30d", "90d", "all"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase cursor-pointer ${
                  range === r
                    ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)]"
                    : "bg-[var(--fp-card2)] text-[var(--fp-muted)]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </CardHeader>

        {chartData.length === 0 ? (
          <div className="py-10 text-center text-xs text-[var(--fp-muted)]">
            No weight entries in this timeframe. Log your first weigh-in to
            visualize your trend.
          </div>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--fp-line)" />
                <XAxis dataKey="date" fontSize={11} />
                <YAxis
                  domain={["auto", "auto"]}
                  fontSize={11}
                  width={42}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--fp-card)",
                    borderColor: "var(--fp-line)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "var(--fp-text)",
                  }}
                />
                <ReferenceLine
                  y={toDisplayWeight(targetWeight, weightUnit)}
                  stroke="var(--fp-accent)"
                  strokeDasharray="4 4"
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="var(--fp-accent)"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "var(--fp-accent)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Weight & Body Measurements History */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="mb-2">
            <CardTitle>Weight history</CardTitle>
            <Button
              size="sm"
              variant="ghost"
              className="text-[var(--fp-accent)]"
              onClick={() => openQuickAction({ type: "weight" })}
            >
              + Add
            </Button>
          </CardHeader>
          {sortedWeights.length === 0 ? (
            <p className="text-xs text-[var(--fp-muted)]">No weight logs yet.</p>
          ) : (
            <div className="divide-y divide-[var(--fp-line)] max-h-64 overflow-y-auto text-xs">
              {[...sortedWeights].reverse().map((w) => (
                <div
                  key={w.id}
                  className="py-2 flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-bold tabular-nums">
                      {formatWeight(w.weightKg, weightUnit)}
                    </span>
                    <span className="text-[var(--fp-muted)] ml-2">
                      {w.date}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete weight ${w.date}`}
                    onClick={() => deleteWeightLog(w.id)}
                    className="p-1.5 text-[var(--fp-danger)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader className="mb-2">
            <CardTitle>Body measurements</CardTitle>
            <Button
              size="sm"
              variant="ghost"
              className="text-[var(--fp-accent)]"
              onClick={() => openQuickAction({ type: "measurement" })}
            >
              + Add
            </Button>
          </CardHeader>
          {dataset.bodyMeasurements.length === 0 ? (
            <p className="text-xs text-[var(--fp-muted)]">
              Track waist, chest, arms, shoulders, hips, thighs & optional body
              fat %.
            </p>
          ) : (
            <div className="divide-y divide-[var(--fp-line)] max-h-64 overflow-y-auto text-xs">
              {[...dataset.bodyMeasurements]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((bm) => (
                  <div
                    key={bm.id}
                    className="py-2 flex items-start justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold">{bm.date}</div>
                      <div className="text-[11px] text-[var(--fp-muted)]">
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
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete measurement ${bm.date}`}
                      onClick={() => deleteBodyMeasurement(bm.id)}
                      className="p-1.5 text-[var(--fp-danger)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
            </div>
          )}
        </Card>
      </div>

      {/* Private Progress Photos */}
      <Card className="space-y-3">
        <CardHeader className="mb-1">
          <div>
            <CardTitle>Private Progress Photos</CardTitle>
            <p className="text-[11px] text-[var(--fp-muted)]">
              Private only — stored locally and in private user-scoped storage.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => openQuickAction({ type: "photo" })}
          >
            <Camera className="h-3.5 w-3.5" /> Add Photo
          </Button>
        </CardHeader>

        {photoDates.length === 0 ? (
          <p className="text-xs text-[var(--fp-muted)] py-3">
            No progress photos yet. Add Front, Side, and Back photos to compare
            before-and-after changes over time.
          </p>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Before (Date A)
                </label>
                <Select
                  value={effectiveA}
                  onChange={(e) => setCompareDateA(e.target.value)}
                >
                  {photoDates.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  After (Date B)
                </label>
                <Select
                  value={effectiveB}
                  onChange={(e) => setCompareDateB(e.target.value)}
                >
                  {photoDates.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {([effectiveA, effectiveB] as string[])
              .filter((d, idx, arr) => d && (idx === 0 || d !== arr[0]))
              .map((dateStr) => (
                <div key={dateStr} className="space-y-2">
                  <div className="text-xs font-bold text-[var(--fp-accent)]">
                    {dateStr}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Front", "Side", "Back"] as PhotoAngle[]).map(
                      (angle) => {
                        const photo = dataset.progressPhotos.find(
                          (p) => p.date === dateStr && p.angle === angle
                        );
                        return (
                          <div
                            key={angle}
                            className="fp-mini p-2 space-y-1.5 text-center"
                          >
                            <div className="text-[11px] font-semibold text-[var(--fp-muted)]">
                              {angle}
                            </div>
                            {photo?.dataUrl ? (
                              <>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={photo.dataUrl}
                                  alt={`${angle} progress photo ${dateStr}`}
                                  className="w-full aspect-[3/4] object-cover rounded-lg bg-black/10"
                                />
                                <div className="flex gap-1">
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    className="flex-1 px-1"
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
                                  >
                                    <Download className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="flex-1 px-1 text-[var(--fp-danger)]"
                                    aria-label={`Delete ${angle} photo ${dateStr}`}
                                    onClick={() =>
                                      deleteProgressPhoto(photo.id)
                                    }
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  openQuickAction({
                                    type: "photo",
                                    date: dateStr,
                                  })
                                }
                                className="w-full aspect-[3/4] rounded-lg border border-dashed border-[var(--fp-line)] grid place-items-center text-[11px] text-[var(--fp-muted)] cursor-pointer"
                              >
                                <span className="flex flex-col items-center gap-1">
                                  <Plus className="h-4 w-4" /> Add
                                </span>
                              </button>
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </Card>

      {/* 16-week guidance */}
      <Card>
        <CardHeader className="mb-2">
          <CardTitle>16-week guidance & adjustment rules</CardTitle>
          <Badge variant="muted">Illustrative only</Badge>
        </CardHeader>
        <p className="text-xs text-[var(--fp-muted)] mb-2">
          Aim for steady weekly trends (~0.3–0.6 kg/week for fat loss) and
          reassess using 2–3 week averages rather than single weigh-ins.
        </p>
        <div className="divide-y divide-[var(--fp-line)] text-xs">
          <div className="py-1.5 flex justify-between">
            <span className="text-[var(--fp-muted)]">
              Losing 0.3–0.6 kg/week
            </span>
            <span className="font-semibold">Keep current target</span>
          </div>
          <div className="py-1.5 flex justify-between">
            <span className="text-[var(--fp-muted)]">
              Stable weight, smaller waist
            </span>
            <span className="font-semibold">Keep plan (recomposition)</span>
          </div>
          <div className="py-1.5 flex justify-between">
            <span className="text-[var(--fp-muted)]">
              No weight or waist change (3 wks)
            </span>
            <span className="font-semibold">Adjust −150 kcal gently</span>
          </div>
          <div className="py-1.5 flex justify-between">
            <span className="text-[var(--fp-muted)]">
              Losing too fast or fatigue
            </span>
            <span className="font-semibold">Increase +150–200 kcal</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
