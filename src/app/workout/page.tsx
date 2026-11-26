"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Award,
  Copy,
  ExternalLink,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Timer,
  Trash2,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/progress";
import {
  DEFAULT_V4_WORKOUT_PROGRAM,
  STEP_PROGRESSION_MILESTONES,
  TRAINING_RULES,
} from "@/data/defaults";
import { computeStrengthAnalytics } from "@/lib/analytics";
import { formatWeight, toDisplayWeight } from "@/lib/nutrition";
import { getDayIndexMonSun } from "@/lib/sleep";
import { createUid } from "@/lib/utils";
import type { WorkoutDayRoutine } from "@/types/fitplan";

export default function WorkoutPage() {
  const router = useRouter();
  const {
    dataset,
    allExercises,
    activeWorkout,
    selectedDate,
    openQuickAction,
    startActiveWorkout,
    saveWorkoutProgram,
    deleteWorkoutSession,
    duplicateWorkoutSession,
    showToast,
  } = useFitplan();

  const [tab, setTab] = useState<"plan" | "library" | "analytics">("plan");
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(() =>
    getDayIndexMonSun(selectedDate)
  );
  const [editingRoutine, setEditingRoutine] =
    useState<WorkoutDayRoutine | null>(null);

  // Rest timer state
  const [restSeconds, setRestSeconds] = useState(90);
  const [remaining, setRemaining] = useState(90);
  const [deadline, setDeadline] = useState<number | null>(null);

  useEffect(() => {
    if (!deadline) return;
    const id = setInterval(() => {
      const rem = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(rem);
      if (rem === 0) {
        setDeadline(null);
        showToast("Rest complete");
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(200);
        }
      }
    }, 200);
    return () => clearInterval(id);
  }, [deadline, showToast]);

  // Exercise library search & filters
  const [exQuery, setExQuery] = useState("");
  const [muscleFilter, setMuscleFilter] = useState("All");
  const [equipFilter, setEquipFilter] = useState("All");

  const muscleGroups = useMemo(
    () => ["All", ...new Set(allExercises.map((e) => e.muscleGroup))],
    [allExercises]
  );
  const equipmentTypes = useMemo(
    () => ["All", ...new Set(allExercises.map((e) => e.equipment))],
    [allExercises]
  );

  const filteredExercises = useMemo(() => {
    const q = exQuery.trim().toLowerCase();
    return allExercises.filter((e) => {
      if (muscleFilter !== "All" && e.muscleGroup !== muscleFilter) return false;
      if (equipFilter !== "All" && e.equipment !== equipFilter) return false;
      if (
        q &&
        !e.name.toLowerCase().includes(q) &&
        !e.muscleGroup.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allExercises, exQuery, muscleFilter, equipFilter]);

  const analytics = useMemo(
    () => computeStrengthAnalytics(dataset.workoutSessions, allExercises),
    [dataset.workoutSessions, allExercises]
  );

  const selectedRoutine =
    dataset.workoutProgram.find((d) => d.dayIndex === selectedDayIdx) ??
    dataset.workoutProgram[0];

  const duplicateDayRoutine = () => {
    if (!selectedRoutine) return;
    const nextIdx = (selectedRoutine.dayIndex + 1) % 7;
    const targetDay = dataset.workoutProgram[nextIdx];
    if (!targetDay) return;
    const updated = dataset.workoutProgram.map((d) =>
      d.dayIndex === nextIdx
        ? {
            ...d,
            title: `${selectedRoutine.title} (Copy)`,
            focus: selectedRoutine.focus,
            estimatedDuration: selectedRoutine.estimatedDuration,
            isRestDay: selectedRoutine.isRestDay,
            exercises: selectedRoutine.exercises.map((ex) => ({
              ...ex,
              id: createUid("rex"),
            })),
          }
        : d
    );
    saveWorkoutProgram(updated);
    setSelectedDayIdx(nextIdx);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">Workout</h1>
          <p className="text-xs text-[var(--fp-muted)]">
            {dataset.goals.gymDaysPerWeek}-day program ·{" "}
            {dataset.goals.programWeeks}-week phase
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeWorkout ? (
            <Link href="/workout/active">
              <Button size="sm">
                <Play className="h-4 w-4" /> Resume Active
              </Button>
            </Link>
          ) : (
            <Button
              size="sm"
              onClick={() => {
                startActiveWorkout(selectedRoutine);
                router.push("/workout/active");
              }}
            >
              <Play className="h-4 w-4" /> Start Workout
            </Button>
          )}
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="grid grid-cols-3 gap-1.5 bg-[var(--fp-card)] border border-[var(--fp-line)] p-1 rounded-xl">
        {(
          [
            ["plan", "Weekly Plan"],
            ["library", "Exercise Library"],
            ["analytics", "Strength Stats"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              tab === key
                ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)]"
                : "text-[var(--fp-muted)] hover:text-[var(--fp-text)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "plan" && (
        <>
          {/* Day selector */}
          <div
            role="tablist"
            aria-label="Workout day"
            className="grid grid-cols-7 gap-1.5"
          >
            {dataset.workoutProgram.map((day) => {
              const active = day.dayIndex === selectedDayIdx;
              return (
                <button
                  key={day.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedDayIdx(day.dayIndex)}
                  className={`min-h-[44px] rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] border-transparent"
                      : "bg-[var(--fp-card)] text-[var(--fp-text)] border-[var(--fp-line)]"
                  }`}
                >
                  {day.shortLabel}
                </button>
              );
            })}
          </div>

          {selectedRoutine && (
            <Card accentTop>
              <CardHeader>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--fp-muted)]">
                    {selectedRoutine.dayName}
                  </div>
                  <CardTitle className="text-lg">
                    {selectedRoutine.title}
                  </CardTitle>
                  <p className="text-xs text-[var(--fp-muted)]">
                    {selectedRoutine.focus} ·{" "}
                    {selectedRoutine.estimatedDuration}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setEditingRoutine(structuredClone(selectedRoutine))}
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={duplicateDayRoutine}
                    title="Copy routine to next day"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardHeader>

              {selectedRoutine.exercises.length === 0 ? (
                <p className="text-xs text-[var(--fp-muted)] py-3">
                  Rest and muscle recovery today. Keep hydration and protein on
                  track.
                </p>
              ) : (
                <div className="divide-y divide-[var(--fp-line)]">
                  {selectedRoutine.exercises.map((ex, i) => (
                    <div
                      key={ex.id}
                      className="py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold">
                          {i + 1}. {ex.name}
                        </span>
                        {ex.notes && (
                          <p className="text-[11px] text-[var(--fp-muted)]">
                            {ex.notes}
                          </p>
                        )}
                      </div>
                      <Badge variant="muted">
                        {ex.targetSets} × {ex.targetReps}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-[var(--fp-line)]">
                <Button
                  disabled={selectedRoutine.isRestDay}
                  onClick={() => {
                    startActiveWorkout(selectedRoutine);
                    router.push("/workout/active");
                  }}
                >
                  <Play className="h-4 w-4" /> Start Active Mode
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => openQuickAction({ type: "workout" })}
                >
                  + Quick Log
                </Button>
              </div>
            </Card>
          )}

          {/* Rest Timer */}
          <Card>
            <CardHeader className="mb-2">
              <CardTitle className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-[var(--fp-accent)]" /> Rest
                timer
              </CardTitle>
              <span className="text-xs text-[var(--fp-muted)]">
                Preset: {restSeconds}s
              </span>
            </CardHeader>
            <div className="text-4xl font-extrabold text-center tracking-tight tabular-nums py-2">
              {String(Math.floor(remaining / 60)).padStart(2, "0")}:
              {String(remaining % 60).padStart(2, "0")}
            </div>
            <div className="grid grid-cols-4 gap-2 my-3">
              {[60, 90, 120, 180].map((sec) => (
                <Button
                  key={sec}
                  size="sm"
                  variant={restSeconds === sec ? "default" : "secondary"}
                  onClick={() => {
                    setDeadline(null);
                    setRestSeconds(sec);
                    setRemaining(sec);
                  }}
                >
                  {sec}s
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={() => {
                  if (deadline) {
                    setDeadline(null);
                  } else {
                    const base = remaining > 0 ? remaining : restSeconds;
                    setDeadline(Date.now() + base * 1000);
                  }
                }}
              >
                {deadline ? "Pause" : "Start"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setDeadline(null);
                  setRemaining(restSeconds);
                }}
              >
                Reset
              </Button>
            </div>
          </Card>

          {/* Recent Workout History */}
          <Card>
            <CardHeader className="mb-2">
              <CardTitle>Workout log</CardTitle>
              <Button
                size="sm"
                variant="ghost"
                className="text-[var(--fp-accent)]"
                onClick={() => openQuickAction({ type: "workout" })}
              >
                + Log workout
              </Button>
            </CardHeader>
            {dataset.workoutSessions.length === 0 ? (
              <p className="text-xs text-[var(--fp-muted)] py-2">
                No workouts logged yet. Start an active workout or tap + Quick
                Log.
              </p>
            ) : (
              <div className="divide-y divide-[var(--fp-line)]">
                {[...dataset.workoutSessions]
                  .sort((a, b) =>
                    `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)
                  )
                  .slice(0, 12)
                  .map((session) => (
                    <div
                      key={session.id}
                      className="py-2.5 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {session.name}
                        </div>
                        <div className="text-[11px] text-[var(--fp-muted)]">
                          {session.date} · {session.time} · {session.sets.length}{" "}
                          sets ·{" "}
                          {formatWeight(
                            session.totalVolumeKg,
                            dataset.preferences.weightUnit
                          )}{" "}
                          volume
                          {session.durationMinutes
                            ? ` · ${session.durationMinutes} min`
                            : ""}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={`Edit ${session.name}`}
                          onClick={() =>
                            openQuickAction({
                              type: "workout",
                              editWorkout: session,
                            })
                          }
                          className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Duplicate ${session.name}`}
                          onClick={() => duplicateWorkoutSession(session.id)}
                          className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${session.name}`}
                          onClick={() => deleteWorkoutSession(session.id)}
                          className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-danger)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </Card>

          {/* Training rules & step progression */}
          <Card>
            <CardHeader className="mb-2">
              <CardTitle>Training principles & step progression</CardTitle>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => saveWorkoutProgram(DEFAULT_V4_WORKOUT_PROGRAM)}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset V4 split
              </Button>
            </CardHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="divide-y divide-[var(--fp-line)] text-xs">
                {TRAINING_RULES.map((r) => (
                  <div key={r.label} className="py-1.5 flex justify-between">
                    <span className="text-[var(--fp-muted)]">{r.label}</span>
                    <span className="font-semibold">{r.value}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 text-xs">
                {STEP_PROGRESSION_MILESTONES.map((s) => (
                  <div key={s.weeks} className="fp-mini p-2.5 flex justify-between">
                    <span className="text-[var(--fp-muted)]">{s.weeks}</span>
                    <span className="font-bold tabular-nums">
                      {s.steps.toLocaleString()} steps/day
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </>
      )}

      {tab === "library" && (
        <div className="space-y-3">
          <Card className="space-y-3">
            <div className="relative">
              <Input
                placeholder="Search exercises or muscle group..."
                value={exQuery}
                onChange={(e) => setExQuery(e.target.value)}
                className="pl-9"
              />
              <Search className="h-4 w-4 text-[var(--fp-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Select
                aria-label="Filter by muscle group"
                value={muscleFilter}
                onChange={(e) => setMuscleFilter(e.target.value)}
              >
                {muscleGroups.map((m) => (
                  <option key={m} value={m}>
                    Muscle: {m}
                  </option>
                ))}
              </Select>
              <Select
                aria-label="Filter by equipment"
                value={equipFilter}
                onChange={(e) => setEquipFilter(e.target.value)}
              >
                {equipmentTypes.map((eq) => (
                  <option key={eq} value={eq}>
                    Equipment: {eq}
                  </option>
                ))}
              </Select>
            </div>
            <div className="text-xs text-[var(--fp-muted)]">
              Showing {filteredExercises.length} exercises
            </div>
          </Card>

          {filteredExercises.map((ex) => (
            <Card key={ex.id} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold">{ex.name}</h3>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    <Badge>{ex.muscleGroup}</Badge>
                    <Badge variant="muted">{ex.equipment}</Badge>
                    <Badge variant="muted">{ex.difficulty}</Badge>
                  </div>
                </div>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                    ex.videoSearchQuery
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--fp-accent)] hover:underline shrink-0"
                >
                  Video <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <p className="text-xs text-[var(--fp-text)] leading-relaxed">
                {ex.instructions}
              </p>
              {ex.secondaryMuscles.length > 0 && (
                <div className="text-[11px] text-[var(--fp-muted)]">
                  <strong>Secondary:</strong> {ex.secondaryMuscles.join(", ")}
                </div>
              )}
              {ex.commonMistakes.length > 0 && (
                <div className="text-[11px] text-[var(--fp-muted)]">
                  <strong>Avoid:</strong> {ex.commonMistakes.join(" · ")}
                </div>
              )}
              {ex.alternatives.length > 0 && (
                <div className="text-[11px] text-[var(--fp-muted)]">
                  <strong>Alternatives:</strong> {ex.alternatives.join(", ")}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === "analytics" && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2.5">
            <Card className="p-3">
              <div className="text-[11px] text-[var(--fp-muted)]">Sessions</div>
              <div className="text-xl font-bold tabular-nums">
                {analytics.totalSessions}
              </div>
            </Card>
            <Card className="p-3">
              <div className="text-[11px] text-[var(--fp-muted)]">
                Total Volume
              </div>
              <div className="text-xl font-bold tabular-nums">
                {toDisplayWeight(
                  analytics.totalVolumeKg,
                  dataset.preferences.weightUnit
                ).toLocaleString()}{" "}
                <span className="text-xs">
                  {dataset.preferences.weightUnit}
                </span>
              </div>
            </Card>
            <Card className="p-3">
              <div className="text-[11px] text-[var(--fp-muted)]">
                Avg Duration
              </div>
              <div className="text-xl font-bold tabular-nums">
                {analytics.avgDurationMin} min
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader className="mb-2">
              <CardTitle className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[var(--fp-accent)]" /> Personal
                records
              </CardTitle>
            </CardHeader>
            {analytics.personalRecords.length === 0 ? (
              <p className="text-xs text-[var(--fp-muted)]">
                Log working weights in Active Mode or Quick Log to track
                personal records.
              </p>
            ) : (
              <div className="divide-y divide-[var(--fp-line)] text-xs">
                {analytics.personalRecords.map((pr) => (
                  <div
                    key={pr.exerciseName}
                    className="py-2 flex items-center justify-between gap-2"
                  >
                    <span className="font-semibold">{pr.exerciseName}</span>
                    <span className="tabular-nums text-[var(--fp-muted)]">
                      <strong className="text-[var(--fp-text)]">
                        {formatWeight(
                          pr.maxWeightKg,
                          dataset.preferences.weightUnit
                        )}
                      </strong>{" "}
                      {pr.bestRepsAtMax ? `× ${pr.bestRepsAtMax}` : ""} ·{" "}
                      {pr.date}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {analytics.muscleDistribution.length > 0 && (
            <Card>
              <CardHeader className="mb-2">
                <CardTitle>Muscle group distribution (working sets)</CardTitle>
              </CardHeader>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.muscleDistribution}>
                    <XAxis dataKey="muscleGroup" fontSize={11} />
                    <YAxis fontSize={11} allowDecimals={false} />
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
                      dataKey="workingSets"
                      fill="var(--fp-accent)"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {analytics.exerciseFrequency.length > 0 && (
            <Card>
              <CardHeader className="mb-2">
                <CardTitle>Most frequent exercises</CardTitle>
              </CardHeader>
              <div className="divide-y divide-[var(--fp-line)] text-xs">
                {analytics.exerciseFrequency.slice(0, 8).map((ef) => (
                  <div key={ef.name} className="py-1.5 flex justify-between">
                    <span>{ef.name}</span>
                    <span className="font-bold tabular-nums">
                      {ef.count} sessions
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Routine Editor Modal */}
      {editingRoutine && (
        <Dialog
          open={true}
          onOpenChange={(open) => !open && setEditingRoutine(null)}
        >
          <DialogContent
            title={`Edit ${editingRoutine.dayName}`}
            subtitle="Workout routine editor"
          >
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Routine title
                </label>
                <Input
                  value={editingRoutine.title}
                  onChange={(e) =>
                    setEditingRoutine({
                      ...editingRoutine,
                      title: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Focus
                </label>
                <Input
                  value={editingRoutine.focus}
                  onChange={(e) =>
                    setEditingRoutine({
                      ...editingRoutine,
                      focus: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Exercises</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setEditingRoutine({
                        ...editingRoutine,
                        isRestDay: false,
                        exercises: [
                          ...editingRoutine.exercises,
                          {
                            id: createUid("rex"),
                            name: allExercises[0]?.name ?? "Custom Exercise",
                            targetSets: 3,
                            targetReps: "10",
                            restSeconds: 90,
                          },
                        ],
                      })
                    }
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </div>

                {editingRoutine.exercises.map((ex, idx) => (
                  <div
                    key={ex.id}
                    className="fp-mini p-2.5 space-y-2 border border-[var(--fp-line)]"
                  >
                    <div className="flex items-center gap-1.5">
                      <Input
                        value={ex.name}
                        onChange={(e) =>
                          setEditingRoutine({
                            ...editingRoutine,
                            exercises: editingRoutine.exercises.map((x) =>
                              x.id === ex.id
                                ? { ...x, name: e.target.value }
                                : x
                            ),
                          })
                        }
                      />
                      <button
                        type="button"
                        aria-label="Move up"
                        disabled={idx === 0}
                        onClick={() => {
                          const arr = [...editingRoutine.exercises];
                          [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                          setEditingRoutine({ ...editingRoutine, exercises: arr });
                        }}
                        className="p-2 text-[var(--fp-muted)] cursor-pointer disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move down"
                        disabled={idx === editingRoutine.exercises.length - 1}
                        onClick={() => {
                          const arr = [...editingRoutine.exercises];
                          [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
                          setEditingRoutine({ ...editingRoutine, exercises: arr });
                        }}
                        className="p-2 text-[var(--fp-muted)] cursor-pointer disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete exercise"
                        onClick={() =>
                          setEditingRoutine({
                            ...editingRoutine,
                            exercises: editingRoutine.exercises.filter(
                              (x) => x.id !== ex.id
                            ),
                          })
                        }
                        className="p-2 text-[var(--fp-danger)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="number"
                        min="1"
                        max="20"
                        value={ex.targetSets}
                        onChange={(e) =>
                          setEditingRoutine({
                            ...editingRoutine,
                            exercises: editingRoutine.exercises.map((x) =>
                              x.id === ex.id
                                ? {
                                    ...x,
                                    targetSets: Number(e.target.value) || 1,
                                  }
                                : x
                            ),
                          })
                        }
                        placeholder="Sets"
                      />
                      <Input
                        value={ex.targetReps}
                        onChange={(e) =>
                          setEditingRoutine({
                            ...editingRoutine,
                            exercises: editingRoutine.exercises.map((x) =>
                              x.id === ex.id
                                ? { ...x, targetReps: e.target.value }
                                : x
                            ),
                          })
                        }
                        placeholder="Reps (e.g. 10)"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <Button
                className="w-full"
                onClick={() => {
                  const updated = dataset.workoutProgram.map((d) =>
                    d.id === editingRoutine.id ? editingRoutine : d
                  );
                  saveWorkoutProgram(updated);
                  setEditingRoutine(null);
                }}
              >
                Save routine
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
