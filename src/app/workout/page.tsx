"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Award,
  ChevronRight,
  Copy,
  Dumbbell,
  ExternalLink,
  Layers,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Timer,
  Trash2,
  X,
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
import { ExercisePreviewDialog } from "@/components/workout/ExercisePreviewDialog";
import { WeeklyPlanSwitcherDialog } from "@/components/workout/WeeklyPlanSwitcherDialog";
import { computeStrengthAnalytics } from "@/lib/analytics";
import {
  addExerciseToWorkoutProgram,
  buildRoutineCategoryLookup,
  findRecommendedRoutineDayIndex,
  getDefaultExerciseTargets,
  getExerciseWorkoutCategories,
  hasExerciseInRoutineDay,
  isPrimaryRoutineExerciseForCategory,
  WORKOUT_SPLIT_CATEGORIES,
  type WorkoutSplitCategory,
} from "@/lib/exercise-categories";
import {
  findLibraryExercise,
  getExerciseVideoHref,
} from "@/lib/exercise-media";
import { formatWeight, toDisplayWeight } from "@/lib/nutrition";
import {
  detectActivePlanTemplateId,
  WEEKLY_PLAN_TEMPLATES,
} from "@/lib/plan-builder";
import { getDayIndexMonSun } from "@/lib/sleep";
import { createUid } from "@/lib/utils";
import type {
  ExerciseLibraryItem,
  RoutineExercise,
  WorkoutDayRoutine,
} from "@/types/fitplan";

export default function WorkoutPage() {
  const router = useRouter();
  const {
    dataset,
    allExercises,
    activeWorkout,
    selectedDate,
    openQuickAction,
    updateProfileAndGoals,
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
  const [planSwitcherOpen, setPlanSwitcherOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] =
    useState<WorkoutDayRoutine | null>(null);
  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [addMuscleFilter, setAddMuscleFilter] = useState("All");
  const [addExerciseId, setAddExerciseId] = useState<string>("");
  const [addCustomName, setAddCustomName] = useState("");
  const [addSets, setAddSets] = useState("3");
  const [addReps, setAddReps] = useState("10");
  const [lastAddedExId, setLastAddedExId] = useState<string | null>(null);
  const exerciseRowRefs = useRef<Record<string, HTMLDivElement | null>>({});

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

  // Exercise library search, filters & modal preview
  const [exQuery, setExQuery] = useState("");
  const [splitFilter, setSplitFilter] = useState<"All" | WorkoutSplitCategory>("All");
  const [muscleFilter, setMuscleFilter] = useState("All");
  const [equipFilter, setEquipFilter] = useState("All");
  const [previewExercise, setPreviewExercise] =
    useState<ExerciseLibraryItem | null>(null);
  const [routinePickerEx, setRoutinePickerEx] =
    useState<ExerciseLibraryItem | null>(null);
  const [pickerDayIdx, setPickerDayIdx] = useState<number>(0);
  const [pickerSets, setPickerSets] = useState("3");
  const [pickerReps, setPickerReps] = useState("10");

  const hasActiveFilters =
    splitFilter !== "All" ||
    muscleFilter !== "All" ||
    equipFilter !== "All" ||
    exQuery.trim() !== "";

  const resetLibraryFilters = () => {
    setSplitFilter("All");
    setMuscleFilter("All");
    setEquipFilter("All");
    setExQuery("");
  };

  const routineCategoryLookup = useMemo(
    () => buildRoutineCategoryLookup(dataset.workoutProgram),
    [dataset.workoutProgram]
  );

  const splitCategoriesByExId = useMemo(() => {
    const map = new Map<string, WorkoutSplitCategory[]>();
    for (const ex of allExercises) {
      map.set(ex.id, getExerciseWorkoutCategories(ex, routineCategoryLookup));
    }
    return map;
  }, [allExercises, routineCategoryLookup]);

  const openAddRoutineDialog = (ex: ExerciseLibraryItem) => {
    const cats = splitCategoriesByExId.get(ex.id) ?? [];
    const recommendedDay = findRecommendedRoutineDayIndex(
      dataset.workoutProgram,
      cats,
      splitFilter,
      selectedDayIdx
    );
    const defaults = getDefaultExerciseTargets(ex);
    setRoutinePickerEx(ex);
    setPickerDayIdx(recommendedDay);
    setPickerSets(String(defaults.targetSets));
    setPickerReps(defaults.targetReps);
  };

  const muscleCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ex of allExercises) {
      counts.set(ex.muscleGroup, (counts.get(ex.muscleGroup) ?? 0) + 1);
    }
    return counts;
  }, [allExercises]);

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
    const list = allExercises.filter((e) => {
      const exCats = splitCategoriesByExId.get(e.id) ?? [];
      if (splitFilter !== "All" && !exCats.includes(splitFilter)) return false;
      if (muscleFilter !== "All" && e.muscleGroup !== muscleFilter) return false;
      if (equipFilter !== "All" && e.equipment !== equipFilter) return false;
      if (
        q &&
        !e.name.toLowerCase().includes(q) &&
        !e.muscleGroup.toLowerCase().includes(q) &&
        !e.equipment.toLowerCase().includes(q) &&
        !e.secondaryMuscles.some((m) => m.toLowerCase().includes(q)) &&
        !exCats.some((c) => c.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

    if (splitFilter !== "All") {
      return [...list].sort((a, b) => {
        const aPrimary = isPrimaryRoutineExerciseForCategory(
          a,
          splitFilter,
          routineCategoryLookup
        )
          ? 0
          : 1;
        const bPrimary = isPrimaryRoutineExerciseForCategory(
          b,
          splitFilter,
          routineCategoryLookup
        )
          ? 0
          : 1;
        return aPrimary - bPrimary;
      });
    }

    return list;
  }, [
    allExercises,
    exQuery,
    splitFilter,
    muscleFilter,
    equipFilter,
    splitCategoriesByExId,
    routineCategoryLookup,
  ]);

  const analytics = useMemo(
    () => computeStrengthAnalytics(dataset.workoutSessions, allExercises),
    [dataset.workoutSessions, allExercises]
  );

  const activeTemplateId = useMemo(
    () => detectActivePlanTemplateId(dataset.workoutProgram),
    [dataset.workoutProgram]
  );

  const activeTemplateName = useMemo(
    () =>
      activeTemplateId
        ? WEEKLY_PLAN_TEMPLATES.find((t) => t.id === activeTemplateId)?.name ??
          "Custom split"
        : "Custom split",
    [activeTemplateId]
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
    <div className="space-y-5">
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
            className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${tab === key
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
          {/* Active weekly split bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="min-w-0 text-xs text-[var(--fp-muted)] truncate">
              Plan:{" "}
              <span className="font-semibold text-[var(--fp-text)]">
                {activeTemplateName}
              </span>{" "}
              · <span className="capitalize">{dataset.goals.experience}</span>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setPlanSwitcherOpen(true)}
            >
              <Layers className="h-3.5 w-3.5" /> Switch Plan
            </Button>
          </div>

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
                  className={`min-h-[44px] rounded-xl border text-xs font-bold transition-colors cursor-pointer ${active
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
                    onClick={() => {
                      setEditingRoutine(structuredClone(selectedRoutine));
                      setAddPanelOpen(false);
                      setAddMuscleFilter("All");
                      setAddExerciseId(allExercises[0]?.id ?? "custom");
                      setAddCustomName("");
                      setAddSets("3");
                      setAddReps("10");
                      setLastAddedExId(null);
                    }}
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
                  {selectedRoutine.exercises.map((ex, i) => {
                    const matched = findLibraryExercise(allExercises, ex);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => setPreviewExercise(matched)}
                        aria-label={`Inspect ${ex.name} form guide`}
                        className="w-full py-2.5 px-1.5 -mx-1.5 rounded-xl flex items-center justify-between gap-2.5 text-left text-xs hover:bg-[var(--fp-card2)] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 shrink-0 rounded-lg overflow-hidden bg-[var(--fp-card2)] border border-[var(--fp-line)] flex items-center justify-center">
                            {matched.imageUrl ? (
                              <Image
                                src={matched.imageUrl}
                                alt={ex.name}
                                width={80}
                                height={80}
                                unoptimized
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Dumbbell className="h-4 w-4 text-[var(--fp-muted)]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="font-semibold block truncate">
                              {i + 1}. {ex.name}
                            </span>
                            {ex.notes ? (
                              <p className="text-[11px] text-[var(--fp-muted)] truncate">
                                {ex.notes}
                              </p>
                            ) : (
                              <p className="text-[11px] text-[var(--fp-muted)] truncate">
                                {matched.muscleGroup} · Tap for photos &amp; video
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Badge variant="muted">
                            {ex.targetSets} × {ex.targetReps}
                          </Badge>
                          <ChevronRight className="h-4 w-4 text-[var(--fp-muted)]" />
                        </div>
                      </button>
                    );
                  })}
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
                onClick={() => {
                  saveWorkoutProgram(DEFAULT_V4_WORKOUT_PROGRAM, true);
                  updateProfileAndGoals(undefined, {
                    gymDaysPerWeek: 5,
                    availableDays: [0, 1, 2, 3, 4],
                  });
                  showToast("Restored V4 Balanced weekly split");
                }}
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
        <div className="space-y-4 min-w-0">
          <Card className="p-4 sm:p-5 space-y-3.5">
            <div className="relative">
              <Input
                placeholder="Search exercises..."
                value={exQuery}
                onChange={(e) => setExQuery(e.target.value)}
                className="pl-10 pr-9"
              />
              <Search className="h-4 w-4 text-[var(--fp-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              {exQuery && (
                <button
                  type="button"
                  onClick={() => setExQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[var(--fp-muted)] hover:text-[var(--fp-text)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label="Filter by workout category"
              className="flex items-center gap-2 overflow-x-auto sm:flex-wrap pb-0.5"
            >
              {(["All", ...WORKOUT_SPLIT_CATEGORIES] as const).map((cat) => {
                const active = splitFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSplitFilter(cat)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${active
                        ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] border-transparent"
                        : "bg-[var(--fp-card2)] text-[var(--fp-muted)] border-[var(--fp-line)] hover:text-[var(--fp-text)]"
                      }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Select
                aria-label="Filter by muscle group"
                value={muscleFilter}
                onChange={(e) => setMuscleFilter(e.target.value)}
              >
                {muscleGroups.map((m) => (
                  <option key={m} value={m}>
                    {m === "All"
                      ? `All muscles (${allExercises.length})`
                      : `${m} (${muscleCounts.get(m) ?? 0})`}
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
                    {eq === "All" ? "All equipment" : eq}
                  </option>
                ))}
              </Select>
            </div>
          </Card>

          <div className="flex items-center justify-between gap-2 px-1 text-xs text-[var(--fp-muted)]">
            <span>
              Showing {filteredExercises.length} of {allExercises.length}{" "}
              exercises{splitFilter !== "All" ? ` · ${splitFilter}` : ""}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetLibraryFilters}
                className="font-semibold text-[var(--fp-accent)] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          {filteredExercises.length === 0 ? (
            <Card className="py-12 px-6 text-center space-y-3">
              <div className="text-sm font-semibold">
                No exercises match those filters
              </div>
              <p className="text-xs text-[var(--fp-muted)]">
                Try clearing a filter or searching by muscle group or equipment.
              </p>
              <div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={resetLibraryFilters}
                >
                  Reset filters
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {filteredExercises.map((ex) => {
                const videoHref = getExerciseVideoHref(ex);
                const exSplitCategories = splitCategoriesByExId.get(ex.id) ?? [];

                return (
                  <Card
                    key={ex.id}
                    className="p-4 sm:p-5 flex flex-col justify-between gap-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewExercise(ex)}
                      aria-label={`Open ${ex.name} form guide`}
                      className="w-full text-left flex items-start gap-3.5 group cursor-pointer"
                    >
                      <div className="w-[76px] h-[76px] shrink-0 rounded-2xl overflow-hidden bg-[var(--fp-card2)] border border-[var(--fp-line)] flex items-center justify-center">
                        {ex.imageUrl ? (
                          <Image
                            src={ex.imageUrl}
                            alt={ex.name}
                            width={240}
                            height={240}
                            unoptimized
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Dumbbell className="h-5 w-5 text-[var(--fp-muted)]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <h3 className="text-[15px] font-bold leading-snug text-[var(--fp-text)] group-hover:text-[var(--fp-accent)] transition-colors line-clamp-2">
                          {ex.name}
                        </h3>
                        <p className="text-xs text-[var(--fp-muted)] truncate">
                          {ex.muscleGroup} · {ex.equipment}
                        </p>
                        {exSplitCategories.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {exSplitCategories.map((cat) => (
                              <span
                                key={cat}
                                className="px-2 py-0.5 rounded-md bg-[var(--fp-accent-soft)] text-[var(--fp-accent)] text-[10px] font-semibold"
                              >
                                {cat}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </button>

                    <div className="pt-3 border-t border-[var(--fp-line)]/70 flex items-center justify-between gap-2">
                      <a
                        href={videoHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fp-accent)] hover:underline shrink-0"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Short Video
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => openAddRoutineDialog(ex)}
                          aria-label={`Add ${ex.name} to weekly routine`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--fp-accent)] hover:underline cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewExercise(ex)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--fp-muted)] hover:text-[var(--fp-text)] cursor-pointer"
                        >
                          Form guide
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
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
          onOpenChange={(open) => {
            if (!open) {
              setEditingRoutine(null);
              setAddPanelOpen(false);
            }
          }}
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
                  <span className="text-xs font-bold">
                    Exercises ({editingRoutine.exercises.length})
                  </span>
                  <Button
                    size="sm"
                    variant={addPanelOpen ? "default" : "secondary"}
                    onClick={() => {
                      const nextOpen = !addPanelOpen;
                      setAddPanelOpen(nextOpen);
                      if (nextOpen && !addExerciseId) {
                        setAddExerciseId(allExercises[0]?.id ?? "custom");
                      }
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </div>

                {addPanelOpen && (() => {
                  const pool =
                    addMuscleFilter === "All"
                      ? allExercises
                      : allExercises.filter(
                        (item) => item.muscleGroup === addMuscleFilter
                      );
                  const chosen =
                    addExerciseId === "custom"
                      ? undefined
                      : pool.find((item) => item.id === addExerciseId) ??
                      pool[0];
                  const resolvedId =
                    addExerciseId === "custom" ? "custom" : chosen?.id ?? "custom";

                  return (
                    <div className="fp-mini p-3 space-y-2.5 border-2 border-[var(--fp-accent)] bg-[var(--fp-card2)]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--fp-accent)]">
                          Add exercise to {editingRoutine.dayName}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAddPanelOpen(false)}
                          className="text-[11px] font-semibold text-[var(--fp-muted)] hover:text-[var(--fp-text)] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Select
                          aria-label="Filter muscle to add"
                          value={addMuscleFilter}
                          onChange={(e) => {
                            const nextMuscle = e.target.value;
                            setAddMuscleFilter(nextMuscle);
                            const nextList =
                              nextMuscle === "All"
                                ? allExercises
                                : allExercises.filter(
                                  (item) => item.muscleGroup === nextMuscle
                                );
                            setAddExerciseId(nextList[0]?.id ?? "custom");
                          }}
                        >
                          {muscleGroups.map((m) => (
                            <option key={m} value={m}>
                              Muscle: {m}
                            </option>
                          ))}
                        </Select>

                        <Select
                          aria-label="Choose exercise to add"
                          value={resolvedId}
                          onChange={(e) => setAddExerciseId(e.target.value)}
                        >
                          {pool.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                            </option>
                          ))}
                          <option value="custom">+ Custom exercise...</option>
                        </Select>
                      </div>

                      {resolvedId === "custom" ? (
                        <Input
                          aria-label="Custom exercise name"
                          placeholder="Enter custom exercise name..."
                          value={addCustomName}
                          onChange={(e) => setAddCustomName(e.target.value)}
                        />
                      ) : (
                        chosen && (
                          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[var(--fp-card)] border border-[var(--fp-line)] text-xs">
                            {chosen.imageUrl ? (
                              <Image
                                src={chosen.imageUrl}
                                alt={chosen.name}
                                width={72}
                                height={72}
                                unoptimized
                                className="w-10 h-10 rounded-lg object-cover shrink-0 bg-[var(--fp-card2)]"
                              />
                            ) : (
                              <Dumbbell className="h-5 w-5 text-[var(--fp-muted)] shrink-0" />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold truncate">
                                {chosen.name}
                              </div>
                              <div className="text-[11px] text-[var(--fp-muted)] truncate">
                                {chosen.muscleGroup} · {chosen.equipment}
                              </div>
                            </div>
                          </div>
                        )
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-[var(--fp-muted)] mb-1">
                            Sets
                          </label>
                          <Input
                            aria-label="New exercise sets"
                            type="number"
                            min="1"
                            max="20"
                            value={addSets}
                            onChange={(e) => setAddSets(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-[var(--fp-muted)] mb-1">
                            Reps / Duration
                          </label>
                          <Input
                            aria-label="New exercise reps"
                            value={addReps}
                            onChange={(e) => setAddReps(e.target.value)}
                            placeholder="e.g. 10"
                          />
                        </div>
                      </div>

                      <Button
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          const newName =
                            resolvedId === "custom"
                              ? addCustomName.trim() || "Custom Exercise"
                              : chosen?.name ?? "Custom Exercise";
                          const newId = createUid("rex");
                          const newEx: RoutineExercise = {
                            id: newId,
                            exerciseId:
                              resolvedId === "custom" ? undefined : chosen?.id,
                            name: newName,
                            targetSets: Math.max(1, Number(addSets) || 3),
                            targetReps: addReps.trim() || "10",
                            restSeconds: 90,
                          };
                          setEditingRoutine({
                            ...editingRoutine,
                            isRestDay: false,
                            exercises: [...editingRoutine.exercises, newEx],
                          });
                          setLastAddedExId(newId);
                          setAddPanelOpen(false);
                          setAddCustomName("");
                          requestAnimationFrame(() => {
                            exerciseRowRefs.current[newId]?.scrollIntoView({
                              behavior: "smooth",
                              block: "nearest",
                            });
                          });
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Exercise
                      </Button>
                    </div>
                  );
                })()}

                {editingRoutine.exercises.map((ex, idx) => (
                  <div
                    key={ex.id}
                    ref={(el) => {
                      exerciseRowRefs.current[ex.id] = el;
                    }}
                    className={`fp-mini p-2.5 space-y-2 border transition-colors ${lastAddedExId === ex.id
                        ? "border-[var(--fp-accent)]"
                        : "border-[var(--fp-line)]"
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Input
                        aria-label={`Exercise ${idx + 1} name`}
                        value={ex.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          const matched = allExercises.find(
                            (item) =>
                              item.name.trim().toLowerCase() ===
                              val.trim().toLowerCase()
                          );
                          setEditingRoutine({
                            ...editingRoutine,
                            exercises: editingRoutine.exercises.map((x) =>
                              x.id === ex.id
                                ? {
                                  ...x,
                                  name: val,
                                  exerciseId: matched?.id ?? undefined,
                                }
                                : x
                            ),
                          });
                        }}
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
                    d.id === editingRoutine.id ||
                      d.dayIndex === editingRoutine.dayIndex
                      ? editingRoutine
                      : d
                  );
                  saveWorkoutProgram(updated);
                  setEditingRoutine(null);
                  setAddPanelOpen(false);
                }}
              >
                Save routine
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Add Exercise to Weekly Plan Dialog */}
      {routinePickerEx && (() => {
        const selectedTargetDay =
          dataset.workoutProgram.find((d) => d.dayIndex === pickerDayIdx) ??
          dataset.workoutProgram[0];
        const alreadyInTarget = selectedTargetDay
          ? hasExerciseInRoutineDay(selectedTargetDay, routinePickerEx)
          : false;

        return (
          <Dialog
            open={true}
            onOpenChange={(open) => !open && setRoutinePickerEx(null)}
          >
            <DialogContent
              title="Add to weekly plan"
              subtitle={`${routinePickerEx.name} · ${routinePickerEx.muscleGroup}`}
            >
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="library-routine-day"
                    className="block text-xs font-semibold"
                  >
                    Training day
                  </label>
                  <Select
                    id="library-routine-day"
                    aria-label="Select training day"
                    value={String(pickerDayIdx)}
                    onChange={(e) => setPickerDayIdx(Number(e.target.value))}
                  >
                    {dataset.workoutProgram.map((day) => {
                      const inPlan = hasExerciseInRoutineDay(day, routinePickerEx);
                      return (
                        <option key={day.id} value={String(day.dayIndex)}>
                          {day.shortLabel} · {day.title}
                          {inPlan ? " (in plan)" : ""}
                        </option>
                      );
                    })}
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="library-routine-sets"
                      className="block text-xs font-semibold"
                    >
                      Sets
                    </label>
                    <Input
                      id="library-routine-sets"
                      type="number"
                      min="1"
                      max="20"
                      value={pickerSets}
                      onChange={(e) => setPickerSets(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="library-routine-reps"
                      className="block text-xs font-semibold"
                    >
                      Reps / duration
                    </label>
                    <Input
                      id="library-routine-reps"
                      value={pickerReps}
                      onChange={(e) => setPickerReps(e.target.value)}
                      placeholder="e.g. 10 or 15 min"
                    />
                  </div>
                </div>

                {(alreadyInTarget || selectedTargetDay?.isRestDay) && (
                  <p className="text-xs text-[var(--fp-muted)] rounded-xl bg-[var(--fp-card2)]/70 px-3 py-2">
                    {alreadyInTarget
                      ? `${selectedTargetDay?.dayName} already includes this exercise — adding another entry.`
                      : `${selectedTargetDay?.dayName} is currently a Rest day — adding will activate it for training.`}
                  </p>
                )}

                <Button
                  className="w-full"
                  disabled={!selectedTargetDay}
                  onClick={() => {
                    if (!selectedTargetDay) return;
                    const updated = addExerciseToWorkoutProgram(
                      dataset.workoutProgram,
                      selectedTargetDay.dayIndex,
                      routinePickerEx,
                      {
                        targetSets: Number(pickerSets),
                        targetReps: pickerReps,
                      }
                    );
                    saveWorkoutProgram(updated, true);
                    setSelectedDayIdx(selectedTargetDay.dayIndex);
                    const updatedDay = updated.find(
                      (d) => d.dayIndex === selectedTargetDay.dayIndex
                    );
                    showToast(
                      `Added ${routinePickerEx.name} to ${selectedTargetDay.shortLabel} · ${updatedDay?.title ?? selectedTargetDay.title}`
                    );
                    setRoutinePickerEx(null);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add to {selectedTargetDay?.shortLabel} ·{" "}
                  {selectedTargetDay?.title}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        );
      })()}

      {/* Weekly Plan Switcher Dialog */}
      {planSwitcherOpen && (
        <WeeklyPlanSwitcherDialog
          open={true}
          onClose={() => setPlanSwitcherOpen(false)}
          activeTemplateId={activeTemplateId}
          initialExperience={dataset.goals.experience}
          objective={dataset.goals.objective}
          onApply={(templateId, exp, newProgram) => {
            const tpl = WEEKLY_PLAN_TEMPLATES.find((t) => t.id === templateId);
            updateProfileAndGoals(undefined, {
              experience: exp,
              gymDaysPerWeek:
                tpl?.trainingDays ??
                newProgram.filter((d) => !d.isRestDay).length,
              availableDays: tpl
                ? [...tpl.trainingDayIndices]
                : newProgram.filter((d) => !d.isRestDay).map((d) => d.dayIndex),
            });
            saveWorkoutProgram(newProgram, true);
            const firstTrainingDay =
              newProgram.find((d) => !d.isRestDay)?.dayIndex ?? 0;
            setSelectedDayIdx(firstTrainingDay);
            setPlanSwitcherOpen(false);
            showToast(`Applied ${tpl?.name ?? "plan"} (${exp})`);
          }}
        />
      )}

      {/* Exercise Form & Demonstration Preview Modal */}
      <ExercisePreviewDialog
        exercise={previewExercise}
        categories={
          previewExercise
            ? splitCategoriesByExId.get(previewExercise.id)
            : undefined
        }
        onAddToRoutine={(ex) => {
          setPreviewExercise(null);
          openAddRoutineDialog(ex);
        }}
        onClose={() => setPreviewExercise(null)}
      />
    </div>
  );
}
