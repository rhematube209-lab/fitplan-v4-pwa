import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { createInitialDataset } from "@/data/defaults";
import { SYSTEM_FOODS } from "@/data/foods";
import {
  getPreviousExerciseSets,
  getRecentExercises,
  getRecentFoods,
} from "@/lib/analytics";
import {
  getSyncOutbox,
  loadActiveWorkoutOffline,
  loadOfflineDataset,
  resetOfflineDbHandleForTests,
  saveActiveWorkoutOffline,
  saveOfflineDataset,
  enqueueSyncItem,
} from "@/lib/offline-db";

describe("Per-account local isolation & fast-logging suggestions", () => {
  beforeEach(() => {
    resetOfflineDbHandleForTests();
  });

  it("isolates datasets, active workouts, and sync outboxes strictly per user account", async () => {
    const userA = createInitialDataset("user-a", "alice@example.com");
    userA.profile.fullName = "Alice";
    userA.goals.dailyCalories = 1900;

    const userB = createInitialDataset("user-b", "bob@example.com");
    userB.profile.fullName = "Bob";
    userB.goals.dailyCalories = 2700;

    await saveOfflineDataset("user-a", userA);
    await saveOfflineDataset("user-b", userB);

    await saveActiveWorkoutOffline("user-a", {
      sessionId: "a-sess",
      name: "Alice Upper A",
      date: "2026-11-26",
      startedAtMs: 1000,
      accumulatedActiveMs: 0,
      isPaused: false,
      lastResumedAtMs: 1000,
      exercises: [],
      restTimer: { durationSec: 90, deadlineMs: null, remainingSec: 90 },
    });

    await enqueueSyncItem("user-a", {
      entity: "meal",
      operation: "upsert",
      recordId: "m-a",
      payload: { name: "Alice Meal" },
    });

    const loadedA = await loadOfflineDataset("user-a");
    const loadedB = await loadOfflineDataset("user-b");
    expect(loadedA?.profile.fullName).toBe("Alice");
    expect(loadedA?.goals.dailyCalories).toBe(1900);
    expect(loadedB?.profile.fullName).toBe("Bob");
    expect(loadedB?.goals.dailyCalories).toBe(2700);

    expect((await loadActiveWorkoutOffline("user-a"))?.name).toBe("Alice Upper A");
    expect(await loadActiveWorkoutOffline("user-b")).toBeNull();

    expect(await getSyncOutbox("user-a")).toHaveLength(1);
    expect(await getSyncOutbox("user-b")).toHaveLength(0);
  });

  it("prioritizes recent exercises and suggests previous weights and reps", () => {
    const sessions = [
      {
        id: "w1",
        name: "Upper Body A",
        date: "2026-11-20",
        time: "18:00",
        durationMinutes: 50,
        status: "completed" as const,
        totalVolumeKg: 1400,
        notes: "",
        updatedAt: "2026-11-20T19:00:00Z",
        sets: [
          {
            id: "s1",
            exerciseName: "Machine chest press",
            setNumber: 1,
            setType: "working" as const,
            reps: 10,
            weightKg: 65,
            completed: true,
          },
          {
            id: "s2",
            exerciseName: "Machine chest press",
            setNumber: 2,
            setType: "working" as const,
            reps: 9,
            weightKg: 70,
            completed: true,
          },
        ],
      },
      {
        id: "w2",
        name: "Lower Body A",
        date: "2026-11-24",
        time: "18:00",
        durationMinutes: 55,
        status: "completed" as const,
        totalVolumeKg: 2400,
        notes: "",
        updatedAt: "2026-11-24T19:00:00Z",
        sets: [
          {
            id: "s3",
            exerciseName: "Leg press",
            setNumber: 1,
            setType: "working" as const,
            reps: 12,
            weightKg: 140,
            completed: true,
          },
        ],
      },
    ];

    const recentEx = getRecentExercises(sessions, 5);
    expect(recentEx[0]).toBe("Leg press");
    expect(recentEx[1]).toBe("Machine chest press");

    const suggested = getPreviousExerciseSets(
      sessions,
      "Machine chest press",
      "2026-11-26"
    );
    expect(suggested).not.toBeNull();
    expect(suggested?.sets).toHaveLength(2);
    expect(suggested?.sets[0]).toEqual({
      setType: "working",
      reps: 10,
      weightKg: 65,
    });
    expect(suggested?.sets[1]).toEqual({
      setType: "working",
      reps: 9,
      weightKg: 70,
    });
  });

  it("prioritizes recently logged foods with their last quantity and unit", () => {
    const meals = [
      {
        id: "m1",
        name: "Breakfast",
        category: "breakfast" as const,
        date: "2026-11-25",
        time: "08:00",
        totalCalories: 243,
        totalProteinG: 24,
        totalCarbsG: 10.8,
        totalFatG: 11.5,
        notes: "",
        updatedAt: "2026-11-25T08:00:00Z",
        items: [
          {
            id: "i1",
            foodId: "soraa-soya-powder",
            foodName: "Soraa soya powder",
            quantity: 50,
            unit: "g" as const,
            gramsEquivalent: 50,
            calories: 243,
            proteinG: 24.02,
            carbsG: 10.8,
            fatG: 11.52,
          },
        ],
      },
      {
        id: "m2",
        name: "Lunch",
        category: "lunch" as const,
        date: "2026-11-26",
        time: "12:30",
        totalCalories: 350,
        totalProteinG: 35,
        totalCarbsG: 37,
        totalFatG: 5,
        notes: "",
        updatedAt: "2026-11-26T12:30:00Z",
        items: [
          {
            id: "i2",
            foodId: "teff-injera",
            foodName: "Teff injera (prepared)",
            quantity: 150,
            unit: "g" as const,
            gramsEquivalent: 150,
            calories: 187.5,
            proteinG: 6,
            carbsG: 37.5,
            fatG: 1.5,
          },
        ],
      },
    ];

    const recentFoods = getRecentFoods(meals, SYSTEM_FOODS, 5);
    expect(recentFoods).toHaveLength(2);
    expect(recentFoods[0].food.id).toBe("teff-injera");
    expect(recentFoods[0].lastQuantity).toBe(150);
    expect(recentFoods[1].food.id).toBe("soraa-soya-powder");
    expect(recentFoods[1].lastQuantity).toBe(50);
  });
});
