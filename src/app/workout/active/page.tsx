"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Dumbbell,
  ExternalLink,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Timer,
  Trash2,
  XCircle,
} from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/progress";
import { ExercisePreviewDialog } from "@/components/workout/ExercisePreviewDialog";
import { getPreviousExercisePerformance } from "@/lib/analytics";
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
  const [previewExercise, setPreviewExercise] =
    useState<ExerciseLibraryItem | null>(null);

  const weightUnit = dataset.preferences.weightUnit;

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
  }, [activeWorkout, resetRestTimer, showToast]);

  const completedSetsCount = useMemo(
    () =>
      activeWorkout?.exercises.reduce(
        (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
        0
      ) ?? 0,
    [activeWorkout]
  );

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
              const summary = await finishActiveWorkout(sessionNotes);
              if (summary) setCompletedSummary(summary);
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
          <div className="flex items-center gap-1.5">
            {[60, 90, 120].map((sec) => (
              <Button
                key={sec}
                size="sm"
                variant="secondary"
                onClick={() => startRestTimer(sec)}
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
          </div>
        </div>
      </Card>

      {/* Exercises & Set Rows */}
      {activeWorkout.exercises.map((ex) => {
        const matched = findLibraryExercise(allExercises, ex);
        const videoHref = getExerciseVideoHref(matched);
        const prev = getPreviousExercisePerformance(
          dataset.workoutSessions,
          ex.name,
          activeWorkout.date
        );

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
                    <div className="text-[11px] text-[var(--fp-accent)] mt-0.5">
                      Previous ({prev.date}): {prev.summary}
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
              {ex.sets.map((set, idx) => (
                <div
                  key={set.id}
                  className={`grid grid-cols-12 gap-1.5 items-center rounded-xl p-1.5 ${
                    set.completed
                      ? "bg-[var(--fp-accent-soft)]"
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
                    className="col-span-3 text-[11px] font-bold py-2 rounded-lg bg-[var(--fp-card)] border border-[var(--fp-line)] cursor-pointer"
                    title="Tap to toggle warmup / working set"
                  >
                    {set.setType === "warmup" ? `W${idx + 1}` : `Set ${idx + 1}`}
                  </button>

                  <Input
                    type="number"
                    min="0"
                    step="any"
                    placeholder={weightUnit}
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
                    placeholder="Reps"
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
              ))}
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

      <ExercisePreviewDialog
        exercise={previewExercise}
        onClose={() => setPreviewExercise(null)}
      />
    </div>
  );
}
