import { describe, expect, it } from "vitest";
import {
  applyPreviousSetsToActiveExercise,
  calculateBarbellPlates,
  findWorkoutPRs,
  hasPreviousFillableWeights,
} from "@/lib/active-workout-helpers";
import type { ActiveWorkoutState, WorkoutSession } from "@/types/fitplan";

describe("Active workout helpers (plates, fill-last weights, and live PRs)", () => {
  it("calculates exact per-side plates in kg, lb, and zero-bar sled mode", () => {
    const kg100 = calculateBarbellPlates(100, "kg", 20);
    expect(kg100).toMatchObject({
      barWeight: 20,
      perSideWeight: 40,
      achievableWeight: 100,
      remainder: 0,
      platesPerSide: [{ weight: 20, count: 2 }],
    });

    const fractionalKg = calculateBarbellPlates(42.5, "kg", 20);
    expect(fractionalKg.platesPerSide).toEqual([
      { weight: 10, count: 1 },
      { weight: 1.25, count: 1 },
    ]);
    expect(fractionalKg.remainder).toBe(0);

    const lb225 = calculateBarbellPlates(225, "lb", 45);
    expect(lb225.platesPerSide).toEqual([{ weight: 45, count: 2 }]);
    expect(lb225.achievableWeight).toBe(225);

    const sled120 = calculateBarbellPlates(120, "kg", 0);
    expect(sled120.perSideWeight).toBe(60);
    expect(sled120.platesPerSide).toEqual([{ weight: 20, count: 3 }]);

    const nonExact = calculateBarbellPlates(61, "kg", 20);
    expect(nonExact.achievableWeight).toBe(60);
    expect(nonExact.remainder).toBe(1);
  });

  it("fills blank set weights from previous session without wiping completed edits", () => {
    const prevSets = [
      { setType: "working" as const, reps: 10, weightKg: 70 },
      { setType: "working" as const, reps: 10, weightKg: 72.5 },
    ];
    const currentSets = [
      {
        id: "s1",
        exerciseName: "Bench press",
        setNumber: 1,
        setType: "working" as const,
        reps: 10,
        weightKg: 75,
        completed: false,
      },
      {
        id: "s2",
        exerciseName: "Bench press",
        setNumber: 2,
        setType: "working" as const,
        reps: null,
        weightKg: null,
        completed: false,
      },
    ];

    expect(hasPreviousFillableWeights(currentSets, prevSets)).toBe(true);
    const filled = applyPreviousSetsToActiveExercise(currentSets, prevSets);
    expect(filled[0].weightKg).toBe(75);
    expect(filled[1].weightKg).toBe(72.5);
    expect(filled[1].reps).toBe(10);

    // Falls back cleanly when prior later sets were left blank
    const sparsePrev = [
      { setType: "working" as const, reps: 10, weightKg: 70 },
      { setType: "working" as const, reps: 10, weightKg: null },
    ];
    const sparseCurr = [
      { ...currentSets[0], weightKg: 70 },
      { ...currentSets[1], weightKg: null },
    ];
    expect(hasPreviousFillableWeights(sparseCurr, sparsePrev)).toBe(true);
    expect(applyPreviousSetsToActiveExercise(sparseCurr, sparsePrev)[1].weightKg).toBe(
      70
    );
  });

  it("detects live working-set PRs against completed prior sessions", () => {
    const priorSessions: WorkoutSession[] = [
      {
        id: "wk-prev",
        name: "Upper Body A",
        date: "2026-12-01",
        time: "09:00",
        durationMinutes: 45,
        status: "completed",
        totalVolumeKg: 700,
        notes: "",
        updatedAt: "2026-12-01T09:45:00.000Z",
        sets: [
          {
            id: "old-1",
            exerciseName: "Machine chest press",
            setNumber: 1,
            setType: "working",
            reps: 10,
            weightKg: 70,
            completed: true,
          },
        ],
      },
    ];

    const activeExercises: ActiveWorkoutState["exercises"] = [
      {
        id: "ex-1",
        name: "Machine chest press",
        targetReps: "10",
        restSeconds: 120,
        notes: "",
        sets: [
          {
            id: "set-warmup",
            exerciseName: "Machine chest press",
            setNumber: 1,
            setType: "warmup",
            reps: 5,
            weightKg: 80,
            completed: true,
          },
          {
            id: "set-1",
            exerciseName: "Machine chest press",
            setNumber: 2,
            setType: "working",
            reps: 10,
            weightKg: 72.5,
            completed: true,
          },
          {
            id: "set-2",
            exerciseName: "Machine chest press",
            setNumber: 3,
            setType: "working",
            reps: 8,
            weightKg: 75,
            completed: true,
          },
        ],
      },
      {
        id: "ex-2",
        name: "Brand new lift",
        targetReps: "12",
        restSeconds: 90,
        notes: "",
        sets: [
          {
            id: "brand-1",
            exerciseName: "Brand new lift",
            setNumber: 1,
            setType: "working",
            reps: 12,
            weightKg: 40,
            completed: true,
          },
        ],
      },
    ];

    const prs = findWorkoutPRs(activeExercises, priorSessions);
    expect(prs.summaryPRs).toHaveLength(1);
    expect(prs.byExerciseId.get("ex-1")).toMatchObject({
      bestSetId: "set-2",
      weightKg: 75,
      previousBestKg: 70,
    });
    expect(prs.byExerciseId.has("ex-2")).toBe(false);
  });
});
