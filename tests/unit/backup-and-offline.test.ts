import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { createInitialDataset, V4_FOUR_MEAL_SLOTS } from "@/data/defaults";
import { SYSTEM_FOODS } from "@/data/foods";
import { exportDatasetToCsv, parseAndImportBackup } from "@/lib/backup";
import { generateWeeklyGroceryListFromMealPlan } from "@/lib/grocery";
import {
  clearSyncOutbox,
  enqueueSyncItem,
  getSyncOutbox,
  loadActiveWorkoutOffline,
  loadOfflineDataset,
  resetOfflineDbHandleForTests,
  saveActiveWorkoutOffline,
  saveOfflineDataset,
} from "@/lib/offline-db";
import { mergeByIdAndUpdatedAt } from "@/lib/sync";

describe("V3/V4 backup compatibility, grocery generation, and IndexedDB offline sync", () => {
  beforeEach(() => {
    resetOfflineDbHandleForTests();
  });

  it("imports authentic FITPLAN V3/V4 JSON backup format cleanly", () => {
    const legacyBackup = {
      soy: 60,
      targets: {
        cal: 2350,
        protein: 180,
        carbs: 240,
        fat: 70,
        goal: 93,
        water: 3200,
        sleep: 8,
        bed: "00:30",
        wake: "08:30",
        meal1: "12:30",
        meal2: "20:00",
        gym: "17:30",
      },
      entries: [
        {
          id: "e1",
          type: "meal",
          date: "2026-11-20",
          time: "12:30",
          name: "Injera & shiro",
          cal: 650,
          protein: 32,
          carbs: 90,
          fat: 14,
          notes: "1 injera + bowl shiro",
        },
        {
          id: "e2",
          type: "workout",
          date: "2026-11-20",
          time: "17:30",
          name: "Leg press",
          sets: 3,
          reps: 12,
          weight: 120,
          duration: 50,
          setDetails: [
            { reps: 12, weight: 100 },
            { reps: 12, weight: 120 },
          ],
        },
      ],
      logs: [{ date: "2026-11-20", weight: 100.8, waist: 99 }],
      wellness: {
        "2026-11-20": { water: 2750, sleep: 7.5 },
      },
      presets: [
        {
          id: "p1",
          name: "Soraa shake",
          cal: 243,
          protein: 24,
          carbs: 10.8,
          fat: 11.5,
        },
      ],
    };

    const migrated = parseAndImportBackup(legacyBackup);
    expect(migrated.goals.dailyCalories).toBe(2350);
    expect(migrated.goals.targetWeightKg).toBe(93);
    expect(migrated.soyCalculatorGrams).toBe(60);
    expect(migrated.meals).toHaveLength(1);
    expect(migrated.meals[0].totalCalories).toBe(650);
    expect(migrated.workoutSessions).toHaveLength(1);
    expect(migrated.workoutSessions[0].sets).toHaveLength(2);
    expect(migrated.weightLogs[0].weightKg).toBe(100.8);
    expect(migrated.bodyMeasurements[0].waistCm).toBe(99);
    expect(migrated.waterLogs[0].amountMl).toBe(2750);
    expect(migrated.sleepLogs[0].durationHours).toBe(7.5);
    expect(migrated.mealPresets).toHaveLength(1);

    const csv = exportDatasetToCsv(migrated);
    expect(csv).toContain("Injera & shiro");
    expect(csv).toContain("Leg press");
  });

  it("generates weekly grocery list from meal plan with ETB pricing", () => {
    const list = generateWeeklyGroceryListFromMealPlan(
      V4_FOUR_MEAL_SLOTS,
      SYSTEM_FOODS,
      "2026-11-23"
    );
    expect(list.length).toBeGreaterThan(8);
    const soraa = list.find((i) => i.name.includes("Soraa"));
    expect(soraa?.quantity).toBe("350 g");
    expect(soraa?.estimatedPriceEtb).toBeGreaterThan(0);
  });

  it("stores dataset, deduplicates outbox sync entries, and persists active workout in IndexedDB", async () => {
    const dataset = createInitialDataset("user-1", "test@example.com");
    await saveOfflineDataset("user-1", dataset);
    const loaded = await loadOfflineDataset("user-1");
    expect(loaded?.profile.email).toBe("test@example.com");

    // Duplicate prevention: enqueueing the same record twice leaves 1 entry in outbox
    await enqueueSyncItem("user-1", {
      entity: "meal",
      operation: "upsert",
      recordId: "meal-1",
      payload: { id: "meal-1", name: "First" },
    });
    await enqueueSyncItem("user-1", {
      entity: "meal",
      operation: "upsert",
      recordId: "meal-1",
      payload: { id: "meal-1", name: "Updated" },
    });
    const outbox = await getSyncOutbox("user-1");
    expect(outbox).toHaveLength(1);
    expect((outbox[0].payload as { name: string }).name).toBe("Updated");
    await clearSyncOutbox("user-1");

    await saveActiveWorkoutOffline("user-1", {
      sessionId: "sess-1",
      name: "Upper Body A",
      date: "2026-11-26",
      startedAtMs: 1000,
      accumulatedActiveMs: 5000,
      isPaused: false,
      lastResumedAtMs: 2000,
      exercises: [],
      restTimer: { durationSec: 90, deadlineMs: null, remainingSec: 90 },
    });
    const active = await loadActiveWorkoutOffline("user-1");
    expect(active?.sessionId).toBe("sess-1");
  });

  it("resolves sync conflicts using latest updatedAt timestamp", () => {
    const merged = mergeByIdAndUpdatedAt(
      [{ id: "1", updatedAt: "2026-11-26T12:00:00Z", val: "newer-local" }],
      [{ id: "1", updatedAt: "2026-11-26T10:00:00Z", val: "older-remote" }]
    );
    expect(merged[0].val).toBe("newer-local");
  });
});
