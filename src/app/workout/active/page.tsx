"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Calculator,
  Check,
  CheckCircle2,
  Dumbbell,
  ExternalLink,
  History,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/progress";
import { ExercisePreviewDialog } from "@/components/workout/ExercisePreviewDialog";
import {
  applyPreviousSetsToActiveExercise,
  BAR_WEIGHT_PRESETS,
  calculateBarbellPlates,
  findWorkoutPRs,
  hasPreviousFillableWeights,
  playRestCompleteSound,
  unlockRestAudio,
  type ExercisePRHit,
} from "@/lib/active-workout-helpers";
import { getPreviousExerciseSets } from "@/lib/analytics";
import {
  findLibraryExercise,
  getExerciseVideoHref,
} from "@/lib/exercise-media";
import { fromInputWeight, toDisplayWeight } from "@/lib/nutrition";
import { createUid } from "@/lib/utils";
import type { ExerciseLibraryItem, WorkoutSession } from "@/types/fitplan";

export default function ActiveWorkoutPage() {
  const router = useRouter();
  const {
    dataset,
    allExercises,
    activeWorkout,
    startActiveWorkout,
    togglePauseActiveWorkout,
    updateActiveWorkout,
    startRestTimer,
    pauseRestTimer,
    resetRestTimer,
    finishActiveWorkout,
    discardActiveWorkout,
    showToast,
  } = useFitplan();

  const [elapsedSec, setElapsedSec] = useState(0);
  const [restRemaining, setRestRemaining] = useState(0);
  const [sessionNotes, setSessionNotes] = useState("");
  const [pickerMode, setPickerMode] = useState<
    { kind: "add" } | { kind: "replace"; targetExId: string } | null
  >(null);
  const [selectedLibraryExId, setSelectedLibraryExId] = useState(
    allExercises[0]?.id ?? ""
  );
  const [completedSummary, setCompletedSummary] =
    useState<WorkoutSession | null>(null);
  const [completedPrs, setCompletedPrs] = useState<ExercisePRHit[]>([]);
  const [previewExercise, setPreviewExercise] =
    useState<ExerciseLibraryItem | null>(null);

  const weightUnit = dataset.preferences.weightUnit;
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [plateDialogOpen, setPlateDialogOpen] = useState(false);
  const [plateTarget, setPlateTarget] = useState(() =>
    weightUnit === "kg" ? "60" : "135"
  );
  const [plateBarWeight, setPlateBarWeight] = useState<number>(() =>
    weightUnit === "kg" ? 20 : 45
  );

  // Live ticker for workout duration and rest countdown (persisted across refreshes!)
  useEffect(() => {
    if (!activeWorkout) return;
    const tick = () => {
      const now = Date.now();
      const activeMs =
        activeWorkout.accumulatedActiveMs +
        (!activeWorkout.isPaused && activeWorkout.lastResumedAtMs
          ? now - activeWorkout.lastResumedAtMs
          : 0);
      setElapsedSec(Math.max(0, Math.floor(activeMs / 1000)));

      if (activeWorkout.restTimer.deadlineMs) {
        const rem = Math.max(
          0,
          Math.ceil((activeWorkout.restTimer.deadlineMs - now) / 1000)
        );
        setRestRemaining(rem);
        if (rem === 0) {
          resetRestTimer();
          showToast("Rest period complete");
          if (soundEnabled) {
            playRestCompleteSound();
          }
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            navigator.vibrate(200);
          }
        }
      } else {
        setRestRemaining(activeWorkout.restTimer.remainingSec);
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [activeWorkout, resetRestTimer, showToast, soundEnabled]);

  const completedSetsCount = useMemo(
    () =>
      activeWorkout?.exercises.reduce(
        (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
        0
      ) ?? 0,
    [activeWorkout]
  );

  const workoutPrs = useMemo(
    () =>
      activeWorkout
        ? findWorkoutPRs(
            activeWorkout.exercises,
            dataset.workoutSessions,
            activeWorkout.sessionId
          )
        : { byExerciseId: new Map<string, ExercisePRHit>(), summaryPRs: [] },
    [activeWorkout, dataset.workoutSessions]
  );

  const plateCalculation = useMemo(
    () =>
      calculateBarbellPlates(
        Number(plateTarget),
        weightUnit,
        plateBarWeight
      ),
    [plateTarget, weightUnit, plateBarWeight]
  );

  const openPlateCalculator = () => {
    const latestEnteredKg = activeWorkout?.exercises
      .flatMap((ex) => ex.sets)
      .filter((s) => s.weightKg != null && s.weightKg > 0)
      .at(-1)?.weightKg;
    if (latestEnteredKg != null) {
      setPlateTarget(String(toDisplayWeight(latestEnteredKg, weightUnit)));
    } else {
      setPlateTarget(weightUnit === "kg" ? "60" : "135");
    }
    setPlateBarWeight(weightUnit === "kg" ? 20 : 45);
    setPlateDialogOpen(true);
  };

  if (completedSummary) {
    return (
      <div className="space-y-4">
        <Card accentTop className="text-center space-y-4 p-6">
          <div className="h-12 w-12 rounded-2xl bg-[var(--fp-accent-soft)] text-[var(--fp-accent)] grid place-items-center mx-auto">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <Badge>Workout Saved</Badge>
            <h1 className="text-2xl font-bold mt-2">{completedSummary.name}</h1>
            <p className="text-xs text-[var(--fp-muted)] mt-1">
              {completedSummary.date} · {completedSummary.durationMinutes} min ·{" "}
              {completedSummary.sets.length} completed sets
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="fp-mini p-3">
              <div className="text-[11px] text-[var(--fp-muted)]">
                Total Volume
              </div>
              <div className="text-xl font-bold tabular-nums">
                {toDisplayWeight(
                  completedSummary.totalVolumeKg,
                  weightUnit
                ).toLocaleString()}{" "}
                {weightUnit}
              </div>
            </div>
            <div className="fp-mini p-3">
              <div className="text-[11px] text-[var(--fp-muted)]">
                Working Sets
              </div>
              <div className="text-xl font-bold tabular-nums">
                {
                  completedSummary.sets.filter((s) => s.setType === "working")
                    .length
                }
              </div>
            </div>
          </div>
          {completedPrs.length > 0 && (
            <div className="rounded-xl bg-[var(--fp-accent-soft)]/70 border border-[var(--fp-accent)]/25 p-3.5 text-left space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--fp-accent)]">
                <Award className="h-4 w-4" /> New Personal Records ({completedPrs.length})
              </div>
              <div className="space-y-1 text-xs">
                {completedPrs.map((pr) => (
                  <div
                    key={pr.exerciseId}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="font-semibold truncate">
                      {pr.exerciseName}
                    </span>
                    <span className="tabular-nums shrink-0 font-bold text-[var(--fp-accent)]">
                      {toDisplayWeight(pr.weightKg, weightUnit)} {weightUnit}
                      {pr.reps ? ` × ${pr.reps}` : ""}{" "}
                      <span className="font-normal text-[var(--fp-muted)]">
                        (prev {toDisplayWeight(pr.previousBestKg, weightUnit)})
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Link href="/workout">
              <Button variant="secondary" className="w-full">
                Back to Workouts
              </Button>
            </Link>
            <Link href="/">
              <Button className="w-full">Go to Today</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (!activeWorkout) {
    return (
      <Card accentTop className="space-y-4 text-center py-8">
        <h1 className="text-xl font-bold">No active workout session</h1>
        <p className="text-xs text-[var(--fp-muted)]">
          Start a scheduled routine from the Workout tab or begin a custom
          session now.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={() => startActiveWorkout()}>
            <Play className="h-4 w-4" /> Start Custom Session
          </Button>
          <Link href="/workout">
            <Button variant="secondary">Choose Scheduled Day</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const fmtClock = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-4">
      {/* Top Session Control Bar */}
      <Card accentTop className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Badge>{activeWorkout.isPaused ? "Paused" : "Live"}</Badge>
              <span className="text-xs text-[var(--fp-muted)] tabular-nums">
                {completedSetsCount} sets done
              </span>
            </div>
            <h1 className="text-xl font-bold mt-1">{activeWorkout.name}</h1>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold uppercase text-[var(--fp-muted)]">
              Elapsed
            </div>
            <div className="text-2xl font-extrabold tabular-nums">
              {fmtClock(elapsedSec)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Button variant="secondary" onClick={togglePauseActiveWorkout}>
            {activeWorkout.isPaused ? (
              <>
                <Play className="h-4 w-4" /> Resume
              </>
            ) : (
              <>
                <Pause className="h-4 w-4" /> Pause
              </>
            )}
          </Button>
          <Button
            onClick={async () => {
              const earnedPrs = workoutPrs.summaryPRs;
              const summary = await finishActiveWorkout(sessionNotes);
              if (summary) {
                setCompletedPrs(earnedPrs);
                setCompletedSummary(summary);
              }
            }}
          >
            <Check className="h-4 w-4" /> Finish
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              discardActiveWorkout();
              router.push("/workout");
            }}
          >
            <XCircle className="h-4 w-4" /> Discard
          </Button>
        </div>
      </Card>

      {/* Rest Timer Bar */}
      <Card className="p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-[var(--fp-accent)]" />
            <span className="text-xs font-bold">Rest timer</span>
            <span className="text-lg font-extrabold tabular-nums">
              {fmtClock(restRemaining)}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[60, 90, 120].map((sec) => (
              <Button
                key={sec}
                size="sm"
                variant="secondary"
                onClick={() => {
                  if (soundEnabled) unlockRestAudio();
                  startRestTimer(sec);
                }}
              >
                {sec}s
              </Button>
            ))}
            {activeWorkout.restTimer.deadlineMs ? (
              <Button size="sm" variant="outline" onClick={pauseRestTimer}>
                Pause
              </Button>
            ) : (
              <Button size="sm" variant="outline" onClick={resetRestTimer}>
                Reset
              </Button>
            )}
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                if (next) unlockRestAudio();
                setSoundEnabled(next);
              }}
              aria-label={
                soundEnabled ? "Mute rest timer sound" : "Enable rest timer sound"
              }
              aria-pressed={soundEnabled}
              title={soundEnabled ? "Timer sound on" : "Timer sound muted"}
              className={`h-8 w-8 rounded-lg border grid place-items-center transition-colors cursor-pointer ${
                soundEnabled
                  ? "bg-[var(--fp-accent-soft)] text-[var(--fp-accent)] border-[var(--fp-accent)]/30"
                  : "bg-[var(--fp-card2)] text-[var(--fp-muted)] border-[var(--fp-line)]"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>
            <Button
              size="sm"
              variant="outline"
              aria-label="Open plate calculator"
              onClick={openPlateCalculator}
            >
              <Calculator className="h-3.5 w-3.5" />
              <span>Plates</span>
            </Button>
          </div>
        </div>
      </Card>

      {/* Exercises & Set Rows */}
      {activeWorkout.exercises.map((ex) => {
        const matched = findLibraryExercise(allExercises, ex);
        const videoHref = getExerciseVideoHref(matched);
        const prev = getPreviousExerciseSets(
          dataset.workoutSessions,
          ex.name,
          activeWorkout.date,
          activeWorkout.sessionId
        );
        const canFillPrevious =
          prev != null && hasPreviousFillableWeights(ex.sets, prev.sets);
        const prHit = workoutPrs.byExerciseId.get(ex.id);

        return (
          <Card key={ex.id} className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setPreviewExercise(matched)}
                  aria-label={`Inspect ${ex.name} form photos`}
                  className="w-12 h-12 shrink-0 rounded-xl overflow-hidden bg-[var(--fp-card2)] border border-[var(--fp-line)] flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {matched.imageUrl ? (
                    <Image
                      src={matched.imageUrl}
                      alt={ex.name}
                      width={96}
                      height={96}
                      unoptimized
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Dumbbell className="h-5 w-5 text-[var(--fp-muted)]" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <CardTitle className="leading-snug">{ex.name}</CardTitle>
                    {prHit && (
                      <Badge className="px-2 py-0.5 text-[10px]">
                        <Award className="h-3 w-3" /> New PR
                      </Badge>
                    )}
                    <a
                      href={videoHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Watch ${ex.name} short video`}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--fp-accent-soft)] text-[var(--fp-accent)] text-[11px] font-semibold hover:underline shrink-0"
                    >
                      <Play className="h-2.5 w-2.5 fill-current" />
                      <span>Video</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                  <div className="text-[11px] text-[var(--fp-muted)] mt-0.5">
                    Target: {ex.targetReps} · Rest {ex.restSeconds}s
                  </div>
                  {prev && (
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-[11px] text-[var(--fp-accent)]">
                        Previous ({prev.date}): {prev.summary}
                      </span>
                      {canFillPrevious && (
                        <button
                          type="button"
                          onClick={() => {
                            updateActiveWorkout((prevState) => ({
                              ...prevState,
                              exercises: prevState.exercises.map((e2) =>
                                e2.id === ex.id
                                  ? {
                                      ...e2,
                                      sets: applyPreviousSetsToActiveExercise(
                                        e2.sets,
                                        prev.sets
                                      ),
                                    }
                                  : e2
                              ),
                            }));
                            showToast(`Filled last weights for ${ex.name}`);
                          }}
                          aria-label={`Fill last weights for ${ex.name}`}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--fp-card2)] border border-[var(--fp-line)] text-[10px] font-semibold text-[var(--fp-text)] hover:text-[var(--fp-accent)] cursor-pointer"
                        >
                          <History className="h-2.5 w-2.5" /> Fill last
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setPickerMode({ kind: "replace", targetExId: ex.id })
                  }
                  title="Replace exercise"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    updateActiveWorkout((prev) => ({
                      ...prev,
                      exercises: prev.exercises.filter((x) => x.id !== ex.id),
                    }))
                  }
                  title="Remove exercise"
                >
                  <Trash2 className="h-3.5 w-3.5 text-[var(--fp-danger)]" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              {ex.sets.map((set, idx) => {
                const directPrev = prev?.sets[idx];
                const fallbackPrev = prev?.sets.find((s) => s.weightKg != null);
                const prevSetMatch =
                  directPrev?.weightKg != null ? directPrev : fallbackPrev;
                const weightPlaceholder =
                  prevSetMatch?.weightKg != null
                    ? String(toDisplayWeight(prevSetMatch.weightKg, weightUnit))
                    : weightUnit;
                const isBestPrSet = prHit?.bestSetId === set.id;

                return (
                  <div
                    key={set.id}
                    className={`grid grid-cols-12 gap-1.5 items-center rounded-xl p-1.5 ${
                      set.completed
                        ? isBestPrSet
                          ? "bg-[var(--fp-accent-soft)] ring-1 ring-[var(--fp-accent)]"
                          : "bg-[var(--fp-accent-soft)]"
                        : "bg-[var(--fp-card2)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveWorkout((prev) => ({
                          ...prev,
                          exercises: prev.exercises.map((e) =>
                            e.id === ex.id
                              ? {
                                  ...e,
                                  sets: e.sets.map((s) =>
                                    s.id === set.id
                                      ? {
                                          ...s,
                                          setType:
                                            s.setType === "working"
                                              ? "warmup"
                                              : "working",
                                        }
                                      : s
                                  ),
                                }
                              : e
                          ),
                        }))
                      }
                      className="col-span-3 text-[11px] font-bold py-2 rounded-lg bg-[var(--fp-card)] border border-[var(--fp-line)] cursor-pointer truncate px-1"
                      title="Tap to toggle warmup / working set"
                    >
                      {set.setType === "warmup"
                        ? `W${idx + 1}`
                        : isBestPrSet
                          ? `S${idx + 1} · PR`
                          : `Set ${idx + 1}`}
                    </button>

                    <Input
                      type="number"
                      min="0"
                      step="any"
                      placeholder={weightPlaceholder}
                      aria-label={`${ex.name} set ${idx + 1} weight`}
                      className="col-span-4 min-h-[38px] text-xs px-2"
                      value={
                        set.weightKg != null
                          ? toDisplayWeight(set.weightKg, weightUnit)
                          : ""
                      }
                      onChange={(e) => {
                        const val = e.target.value
                          ? fromInputWeight(Number(e.target.value), weightUnit)
                          : null;
                        updateActiveWorkout((prev) => ({
                          ...prev,
                          exercises: prev.exercises.map((e2) =>
                            e2.id === ex.id
                              ? {
                                  ...e2,
                                  sets: e2.sets.map((s) =>
                                    s.id === set.id ? { ...s, weightKg: val } : s
                                  ),
                                }
                              : e2
                          ),
                        }));
                      }}
                    />

                    <Input
                      type="number"
                      min="0"
                      placeholder={
                        prevSetMatch?.reps != null
                          ? String(prevSetMatch.reps)
                          : "Reps"
                      }
                      aria-label={`${ex.name} set ${idx + 1} reps`}
                      className="col-span-3 min-h-[38px] text-xs px-2"
                      value={set.reps ?? ""}
                      onChange={(e) => {
                        const val = e.target.value ? Number(e.target.value) : null;
                        updateActiveWorkout((prev) => ({
                          ...prev,
                          exercises: prev.exercises.map((e2) =>
                            e2.id === ex.id
                              ? {
                                  ...e2,
                                  sets: e2.sets.map((s) =>
                                    s.id === set.id ? { ...s, reps: val } : s
                                  ),
                                }
                              : e2
                          ),
                        }));
                      }}
                    />

                    <button
                      type="button"
                      aria-label={`Complete set ${idx + 1}`}
                      onClick={() => {
                        const nextDone = !set.completed;
                        updateActiveWorkout((prev) => ({
                          ...prev,
                          exercises: prev.exercises.map((e2) =>
                            e2.id === ex.id
                              ? {
                                  ...e2,
                                  sets: e2.sets.map((s) =>
                                    s.id === set.id
                                      ? { ...s, completed: nextDone }
                                      : s
                                  ),
                                }
                              : e2
                          ),
                        }));
                        if (nextDone) {
                          if (soundEnabled) unlockRestAudio();
                          startRestTimer(ex.restSeconds || 90);
                        }
                      }}
                      className={`col-span-2 h-9 rounded-lg grid place-items-center cursor-pointer ${
                        set.completed
                          ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)]"
                          : "bg-[var(--fp-card)] border border-[var(--fp-line)] text-[var(--fp-muted)]"
                      }`}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  updateActiveWorkout((prev) => ({
                    ...prev,
                    exercises: prev.exercises.map((e2) =>
                      e2.id === ex.id
                        ? {
                            ...e2,
                            sets: [
                              ...e2.sets,
                              {
                                id: createUid("aset"),
                                exerciseId: ex.exerciseId,
                                exerciseName: ex.name,
                                setNumber: e2.sets.length + 1,
                                setType: "working",
                                reps: e2.sets.at(-1)?.reps ?? 10,
                                weightKg: e2.sets.at(-1)?.weightKg ?? null,
                                completed: false,
                              },
                            ],
                          }
                        : e2
                    ),
                  }))
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Set
              </Button>
              <Input
                placeholder="Exercise note..."
                value={ex.notes}
                onChange={(e) =>
                  updateActiveWorkout((prev) => ({
                    ...prev,
                    exercises: prev.exercises.map((e2) =>
                      e2.id === ex.id ? { ...e2, notes: e.target.value } : e2
                    ),
                  }))
                }
                className="min-h-[36px] text-xs max-w-[210px]"
              />
            </div>
          </Card>
        );
      })}

      <Button
        variant="secondary"
        className="w-full"
        onClick={() => setPickerMode({ kind: "add" })}
      >
        <Plus className="h-4 w-4" /> Add Exercise to Session
      </Button>

      <Card>
        <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
          Session notes
        </label>
        <Textarea
          placeholder="Overall energy, joint feel, progression notes..."
          value={sessionNotes}
          onChange={(e) => setSessionNotes(e.target.value)}
        />
      </Card>

      {pickerMode && (
        <Dialog open={true} onOpenChange={(o) => !o && setPickerMode(null)}>
          <DialogContent
            title={
              pickerMode.kind === "add" ? "Add exercise" : "Replace exercise"
            }
            subtitle="Exercise library"
          >
            <div className="space-y-3">
              <Select
                value={selectedLibraryExId}
                onChange={(e) => setSelectedLibraryExId(e.target.value)}
              >
                {allExercises.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name} ({ex.muscleGroup} · {ex.equipment})
                  </option>
                ))}
              </Select>
              <Button
                className="w-full"
                onClick={() => {
                  const chosen = allExercises.find(
                    (e) => e.id === selectedLibraryExId
                  );
                  if (!chosen) return;
                  if (pickerMode.kind === "add") {
                    updateActiveWorkout((prev) => ({
                      ...prev,
                      exercises: [
                        ...prev.exercises,
                        {
                          id: createUid("aex"),
                          exerciseId: chosen.id,
                          name: chosen.name,
                          targetReps: "10",
                          restSeconds: 90,
                          notes: "",
                          sets: [
                            {
                              id: createUid("aset"),
                              exerciseId: chosen.id,
                              exerciseName: chosen.name,
                              setNumber: 1,
                              setType: "working",
                              reps: 10,
                              weightKg: null,
                              completed: false,
                            },
                          ],
                        },
                      ],
                    }));
                  } else {
                    updateActiveWorkout((prev) => ({
                      ...prev,
                      exercises: prev.exercises.map((e) =>
                        e.id === pickerMode.targetExId
                          ? {
                              ...e,
                              exerciseId: chosen.id,
                              name: chosen.name,
                            }
                          : e
                      ),
                    }));
                  }
                  setPickerMode(null);
                }}
              >
                {pickerMode.kind === "add" ? "Add to Workout" : "Replace"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {plateDialogOpen && (
        <Dialog
          open={true}
          onOpenChange={(open) => !open && setPlateDialogOpen(false)}
        >
          <DialogContent
            title="Plate calculator"
            subtitle={`Per-side plate loading (${weightUnit})`}
          >
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="plate-target-weight"
                  className="block text-xs font-semibold"
                >
                  Target total weight ({weightUnit})
                </label>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    aria-label={`Decrease target weight by ${weightUnit === "kg" ? 2.5 : 5} ${weightUnit}`}
                    onClick={() => {
                      const step = weightUnit === "kg" ? 2.5 : 5;
                      const next = Math.max(0, (Number(plateTarget) || 0) - step);
                      setPlateTarget(String(next));
                    }}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    id="plate-target-weight"
                    aria-label="Target total weight"
                    type="number"
                    min="0"
                    step="any"
                    value={plateTarget}
                    onChange={(e) => setPlateTarget(e.target.value)}
                    className="text-center font-bold tabular-nums"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    aria-label={`Increase target weight by ${weightUnit === "kg" ? 2.5 : 5} ${weightUnit}`}
                    onClick={() => {
                      const step = weightUnit === "kg" ? 2.5 : 5;
                      const next = (Number(plateTarget) || 0) + step;
                      setPlateTarget(String(next));
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold">Bar / sled weight</div>
                <div className="flex flex-wrap gap-1.5">
                  {BAR_WEIGHT_PRESETS[weightUnit].map((bw) => {
                    const active = plateBarWeight === bw;
                    return (
                      <button
                        key={bw}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPlateBarWeight(bw)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] border-transparent"
                            : "bg-[var(--fp-card2)] text-[var(--fp-muted)] border-[var(--fp-line)] hover:text-[var(--fp-text)]"
                        }`}
                      >
                        {bw === 0 ? "0 (Sled / DB)" : `${bw} ${weightUnit}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl bg-[var(--fp-card2)]/70 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--fp-muted)] font-medium">
                    Load per side
                  </span>
                  <span className="font-bold tabular-nums">
                    {plateCalculation.perSideWeight} {weightUnit} / side
                  </span>
                </div>

                {plateCalculation.platesPerSide.length === 0 ? (
                  <p className="text-xs text-[var(--fp-muted)] py-1">
                    {plateCalculation.targetWeight < plateCalculation.barWeight
                      ? `Target is below the ${plateCalculation.barWeight} ${weightUnit} bar — pick 0 (Sled / DB) if plate-loaded.`
                      : "No extra plates needed (bar weight only)."}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {plateCalculation.platesPerSide.map((p) => (
                      <div
                        key={p.weight}
                        className="px-3 py-1.5 rounded-xl bg-[var(--fp-card)] border border-[var(--fp-line)] text-xs font-bold tabular-nums"
                      >
                        {p.count} × {p.weight} {weightUnit}
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2 border-t border-[var(--fp-line)]/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fp-muted)]">
                  <span>
                    Total loaded:{" "}
                    <strong className="text-[var(--fp-text)] tabular-nums">
                      {plateCalculation.achievableWeight} {weightUnit}
                    </strong>
                  </span>
                  {plateCalculation.remainder > 0 && (
                    <span className="text-[var(--fp-orange)] font-semibold">
                      Remainder: {plateCalculation.remainder} {weightUnit}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <ExercisePreviewDialog
        exercise={previewExercise}
        onClose={() => setPreviewExercise(null)}
      />
    </div>
  );
}
