import { describe, expect, it } from "vitest";
import { createInitialDataset } from "@/data/defaults";
import { SYSTEM_EXERCISES } from "@/data/exercises";
import {
  buildPeriodReport,
  computeLoggingStreak,
  computePersonalRecords,
  computeStrengthAnalytics,
  getPreviousExercisePerformance,
} from "@/lib/analytics";
import { buildSmartRecommendations } from "@/lib/recommendations";
import { calculateSleepDurationHours } from "@/lib/sleep";

describe("Sleep, analytics, and smart recommendations", () => {
  it("calculates sleep duration across midnight accurately", () => {
    expect(calculateSleepDurationHours("01:00", "09:00")).toBe(8);
    expect(calculateSleepDurationHours("23:30", "07:00")).toBe(7.5);
    expect(calculateSleepDurationHours("22:15", "05:45")).toBe(7.5);
    expect(calculateSleepDurationHours("00:00", "06:30")).toBe(6.5);
  });

  it("computes personal records, volume, muscle distribution & previous performance", () => {
    const dataset = createInitialDataset();
    dataset.workoutSessions = [
      {
        id: "w1",
        name: "Upper Body A",
        date: "2026-11-20",
        time: "18:00",
        durationMinutes: 55,
        status: "completed",
        totalVolumeKg: 1500,
        notes: "",
        updatedAt: "2026-11-20T19:00:00Z",
        sets: [
          {
            id: "s1",
            exerciseName: "Machine chest press",
            setNumber: 1,
            setType: "warmup",
            reps: 12,
            weightKg: 30,
            completed: true,
          },
          {
            id: "s2",
            exerciseName: "Machine chest press",
            setNumber: 2,
            setType: "working",
            reps: 10,
            weightKg: 60,
            completed: true,
          },
          {
            id: "s3",
            exerciseName: "Lat pulldown",
            setNumber: 1,
            setType: "working",
            reps: 12,
            weightKg: 50,
            completed: true,
          },
        ],
      },
    ];

    const prs = computePersonalRecords(dataset.workoutSessions);
    expect(prs[0].exerciseName).toBe("Machine chest press");
    expect(prs[0].maxWeightKg).toBe(60);

    const prev = getPreviousExercisePerformance(
      dataset.workoutSessions,
      "Machine chest press",
      "2026-11-26"
    );
    expect(prev?.date).toBe("2026-11-20");
    expect(prev?.summary).toContain("60 kg");

    const analytics = computeStrengthAnalytics(
      dataset.workoutSessions,
      SYSTEM_EXERCISES
    );
    expect(analytics.totalSessions).toBe(1);
    expect(analytics.muscleDistribution.some((m) => m.muscleGroup === "Chest")).toBe(true);
  });

  it("generates grounded protein recommendations from actual logged intake", () => {
    const dataset = createInitialDataset();
    dataset.meals = [
      {
        id: "m1",
        name: "Lunch",
        category: "lunch",
        date: "2026-11-26",
        time: "12:30",
        items: [],
        totalCalories: 900,
        totalProteinG: 75,
        totalCarbsG: 90,
        totalFatG: 20,
        notes: "",
        updatedAt: "2026-11-26T12:30:00Z",
      },
    ];

    const recs = buildSmartRecommendations(dataset, "2026-11-26");
    const proteinRec = recs.find((r) => r.id === "rec-protein-gap");
    expect(proteinRec).toBeDefined();
    expect(proteinRec!.title).toContain("110 g protein remaining");
    expect(proteinRec!.message).toContain("Soraa");
  });

  it("computes logging streaks and period reports cleanly", () => {
    const dataset = createInitialDataset();
    dataset.meals = [
      {
        id: "m1",
        name: "Meal",
        category: "meal",
        date: "2026-11-25",
        time: "12:00",
        items: [],
        totalCalories: 2200,
        totalProteinG: 170,
        totalCarbsG: 200,
        totalFatG: 70,
        notes: "",
        updatedAt: "2026-11-25T12:00:00Z",
      },
      {
        id: "m2",
        name: "Meal",
        category: "meal",
        date: "2026-11-26",
        time: "12:00",
        items: [],
        totalCalories: 2400,
        totalProteinG: 190,
        totalCarbsG: 220,
        totalFatG: 75,
        notes: "",
        updatedAt: "2026-11-26T12:00:00Z",
      },
    ];
    dataset.weightLogs = [
      { id: "w1", date: "2026-11-20", weightKg: 102, updatedAt: "2026-11-20T08:00:00Z" },
      { id: "w2", date: "2026-11-26", weightKg: 101.3, updatedAt: "2026-11-26T08:00:00Z" },
    ];

    expect(computeLoggingStreak(dataset, "2026-11-26")).toBe(2);
    const report = buildPeriodReport(dataset, "2026-11-20", 7, "2026-11-26");
    expect(report.loggedMealDays).toBe(2);
    expect(report.avgCalories).toBe(2300);
    expect(report.avgProteinG).toBe(180);
    expect(report.weightChangeKg).toBe(-0.7);
  });
});
