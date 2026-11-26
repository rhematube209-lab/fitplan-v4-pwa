import {
  createInitialDataset,
  getWeekMondayKey,
} from "@/data/defaults";
import type {
  BodyMeasurementLog,
  FitplanDataset,
  HabitLog,
  LegacyV4Backup,
  MealEntry,
  MealPreset,
  ProgressPhoto,
  SleepLog,
  WaterLog,
  WeightLog,
  WorkoutSession,
} from "@/types/fitplan";

const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function isLegacyV4Backup(input: unknown): input is LegacyV4Backup {
  if (!input || typeof input !== "object") return false;
  const obj = input as Record<string, unknown>;
  return Array.isArray(obj.entries) && Array.isArray(obj.logs);
}

export function isFitplanV5Backup(input: unknown): input is FitplanDataset {
  if (!input || typeof input !== "object") return false;
  const obj = input as Record<string, unknown>;
  return (
    typeof obj.version === "number" &&
    obj.version >= 4 &&
    typeof obj.profile === "object" &&
    typeof obj.goals === "object" &&
    Array.isArray(obj.meals) &&
    Array.isArray(obj.workoutSessions)
  );
}

/**
 * Validates and imports either a FITPLAN V3/V4 localStorage JSON export
 * or a current FitplanDataset JSON export.
 */
export function parseAndImportBackup(
  raw: unknown,
  currentDataset?: FitplanDataset
): FitplanDataset {
  if (isFitplanV5Backup(raw)) {
    const base = createInitialDataset(
      currentDataset?.profile.id ?? raw.profile.id,
      currentDataset?.profile.email ?? raw.profile.email
    );
    return {
      ...base,
      ...raw,
      profile: {
        ...base.profile,
        ...raw.profile,
        id: currentDataset?.profile.id ?? raw.profile.id,
      },
    };
  }

  if (!isLegacyV4Backup(raw)) {
    throw new Error(
      "Invalid FITPLAN backup file. Expected FITPLAN V3/V4 JSON or current FITPLAN export."
    );
  }

  // Validate legacy entries & logs strictly just like V4 validateBackup
  for (const e of raw.entries ?? []) {
    if (
      !e ||
      !["meal", "workout"].includes(e.type) ||
      typeof e.name !== "string" ||
      typeof e.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(e.date)
    ) {
      throw new Error("Invalid entry in FITPLAN V3/V4 backup.");
    }
  }
  for (const l of raw.logs ?? []) {
    if (!l || typeof l.date !== "string" || !Number.isFinite(l.weight)) {
      throw new Error("Invalid weight log in FITPLAN V3/V4 backup.");
    }
  }
  if (raw.photos) {
    if (
      !Array.isArray(raw.photos) ||
      !raw.photos.every(
        (p) =>
          typeof p.img === "string" &&
          /^data:image\/(jpeg|png|webp);base64,/.test(p.img)
      )
    ) {
      throw new Error("Invalid photo data in FITPLAN V3/V4 backup.");
    }
  }

  const base = currentDataset
    ? structuredClone(currentDataset)
    : createInitialDataset();
  const nowIso = new Date().toISOString();

  if (raw.targets) {
    base.goals = {
      ...base.goals,
      dailyCalories: raw.targets.cal ?? base.goals.dailyCalories,
      dailyProteinG: raw.targets.protein ?? base.goals.dailyProteinG,
      dailyCarbsG: raw.targets.carbs ?? base.goals.dailyCarbsG,
      dailyFatG: raw.targets.fat ?? base.goals.dailyFatG,
      targetWeightKg: raw.targets.goal ?? base.goals.targetWeightKg,
      dailyWaterMl: raw.targets.water ?? base.goals.dailyWaterMl,
      sleepTargetHours: raw.targets.sleep ?? base.goals.sleepTargetHours,
      manualMacroOverride: true,
      updatedAt: nowIso,
    };
    base.preferences = {
      ...base.preferences,
      bedTime: raw.targets.bed ?? base.preferences.bedTime,
      wakeTime: raw.targets.wake ?? base.preferences.wakeTime,
      mealTimes: [
        raw.targets.meal1 ?? base.preferences.mealTimes[0] ?? "12:00",
        raw.targets.meal2 ?? base.preferences.mealTimes[1] ?? "20:00",
      ],
      preferredWorkoutTime:
        raw.targets.gym ?? base.preferences.preferredWorkoutTime,
      updatedAt: nowIso,
    };
  }

  if (typeof raw.soy === "number" && Number.isFinite(raw.soy)) {
    base.soyCalculatorGrams = raw.soy;
  }

  const meals: MealEntry[] = [];
  const workoutSessions: WorkoutSession[] = [];

  for (const e of raw.entries ?? []) {
    if (e.type === "meal") {
      meals.push({
        id: e.id || makeId("meal"),
        name: e.name,
        category: "meal",
        date: e.date,
        time: e.time || "12:00",
        items: [],
        totalCalories: e.cal ?? null,
        totalProteinG: e.protein ?? null,
        totalCarbsG: e.carbs ?? null,
        totalFatG: e.fat ?? null,
        notes: e.notes ?? "",
        updatedAt: nowIso,
      });
    } else {
      const sets =
        e.setDetails && e.setDetails.length > 0
          ? e.setDetails.map((sd, idx) => ({
              id: makeId(`set-${idx}`),
              exerciseName: e.name,
              setNumber: idx + 1,
              setType: "working" as const,
              reps: sd.reps ?? null,
              weightKg: sd.weight ?? null,
              completed: true,
            }))
          : Array.from({ length: Math.max(1, e.sets ?? 1) }, (_, idx) => ({
              id: makeId(`set-${idx}`),
              exerciseName: e.name,
              setNumber: idx + 1,
              setType: "working" as const,
              reps: e.reps ?? null,
              weightKg: e.weight ?? null,
              durationSeconds:
                e.duration != null ? Math.round(e.duration * 60) : null,
              completed: true,
            }));

      const totalVolumeKg = sets.reduce(
        (acc, s) => acc + (s.reps ?? 0) * (s.weightKg ?? 0),
        0
      );

      workoutSessions.push({
        id: e.id || makeId("wk"),
        name: e.name,
        date: e.date,
        time: e.time || "18:00",
        durationMinutes: e.duration ?? null,
        status: "completed",
        sets,
        totalVolumeKg,
        notes: e.notes ?? "",
        updatedAt: nowIso,
      });
    }
  }

  const weightLogs: WeightLog[] = [];
  const bodyMeasurements: BodyMeasurementLog[] = [];
  for (const l of raw.logs ?? []) {
    weightLogs.push({
      id: makeId("wt"),
      date: l.date,
      weightKg: l.weight,
      updatedAt: nowIso,
    });
    if (
      l.waist != null ||
      l.chest != null ||
      l.arm != null ||
      l.thigh != null ||
      l.hips != null
    ) {
      bodyMeasurements.push({
        id: makeId("bm"),
        date: l.date,
        waistCm: l.waist ?? null,
        chestCm: l.chest ?? null,
        armCm: l.arm ?? null,
        shouldersCm: null,
        hipsCm: l.hips ?? null,
        thighCm: l.thigh ?? null,
        bodyFatPct: null,
        updatedAt: nowIso,
      });
    }
  }

  if (weightLogs.length > 0) {
    const sorted = [...weightLogs].sort((a, b) => a.date.localeCompare(b.date));
    base.profile.startingWeightKg = sorted[0].weightKg;
    base.profile.currentWeightKg = sorted[sorted.length - 1].weightKg;
  }

  const waterLogs: WaterLog[] = [];
  const sleepLogs: SleepLog[] = [];
  for (const [date, w] of Object.entries(raw.wellness ?? {})) {
    if (typeof w.water === "number" && w.water > 0) {
      waterLogs.push({
        id: makeId("water"),
        date,
        amountMl: w.water,
        time: "12:00",
        updatedAt: nowIso,
      });
    }
    if (typeof w.sleep === "number" && Number.isFinite(w.sleep)) {
      sleepLogs.push({
        id: makeId("sleep"),
        date,
        bedTime: base.preferences.bedTime,
        wakeTime: base.preferences.wakeTime,
        durationHours: w.sleep,
        updatedAt: nowIso,
      });
    }
  }

  const habitLogs: HabitLog[] = [];
  for (const [date, map] of Object.entries(raw.habits ?? {})) {
    for (const [idxStr, completed] of Object.entries(map)) {
      const idx = Number(idxStr);
      const habit = base.habits[idx];
      if (habit && completed) {
        habitLogs.push({
          id: makeId("hl"),
          habitId: habit.id,
          date,
          completed: true,
          updatedAt: nowIso,
        });
      }
    }
  }

  const mealPresets: MealPreset[] = (raw.presets ?? []).map((p) => ({
    id: p.id || makeId("preset"),
    name: p.name,
    category: "meal",
    items: [],
    calories: p.cal ?? null,
    proteinG: p.protein ?? null,
    carbsG: p.carbs ?? null,
    fatG: p.fat ?? null,
    notes: p.notes ?? "",
    updatedAt: nowIso,
  }));

  const progressPhotos: ProgressPhoto[] = (raw.photos ?? []).map((p) => ({
    id: p.id || makeId("photo"),
    date: p.date,
    angle: p.angle,
    dataUrl: p.img,
    updatedAt: nowIso,
  }));

  const currentWeek = getWeekMondayKey();
  const weekShop = raw.shopping?.[currentWeek] ?? {};
  base.shoppingItems = base.shoppingItems.map((item, idx) => ({
    ...item,
    purchased: Boolean(weekShop[String(idx)]),
  }));

  base.meals = meals;
  base.workoutSessions = workoutSessions;
  base.weightLogs = weightLogs;
  base.bodyMeasurements = bodyMeasurements;
  base.waterLogs = waterLogs;
  base.sleepLogs = sleepLogs;
  base.habitLogs = habitLogs;
  base.mealPresets = mealPresets;
  base.progressPhotos = progressPhotos;
  base.profile.onboardingCompleted = true;

  return base;
}

export function exportDatasetToCsv(dataset: FitplanDataset): string {
  const escapeCsv = (val: unknown) => {
    const str = val == null ? "" : String(val);
    if (/[,"\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows: string[] = [
    ["record_type", "date", "time", "title", "metric_1", "metric_2", "metric_3", "metric_4", "notes"].join(","),
  ];

  for (const m of dataset.meals) {
    rows.push(
      [
        "meal",
        m.date,
        m.time,
        m.name,
        m.totalCalories ?? "",
        m.totalProteinG ?? "",
        m.totalCarbsG ?? "",
        m.totalFatG ?? "",
        m.notes,
      ]
        .map(escapeCsv)
        .join(",")
    );
  }

  for (const w of dataset.workoutSessions) {
    rows.push(
      [
        "workout",
        w.date,
        w.time,
        w.name,
        w.durationMinutes ?? "",
        w.totalVolumeKg,
        w.sets.length,
        w.status,
        w.notes,
      ]
        .map(escapeCsv)
        .join(",")
    );
  }

  for (const wl of dataset.weightLogs) {
    rows.push(
      ["weight", wl.date, "", "Body Weight (kg)", wl.weightKg, "", "", "", wl.notes ?? ""]
        .map(escapeCsv)
        .join(",")
    );
  }

  for (const bm of dataset.bodyMeasurements) {
    rows.push(
      [
        "measurement",
        bm.date,
        "",
        "Body Measurements (cm)",
        bm.waistCm ?? "",
        bm.chestCm ?? "",
        bm.armCm ?? "",
        bm.hipsCm ?? "",
        bm.notes ?? "",
      ]
        .map(escapeCsv)
        .join(",")
    );
  }

  for (const sl of dataset.sleepLogs) {
    rows.push(
      [
        "sleep",
        sl.date,
        sl.bedTime,
        `Sleep (${sl.bedTime}-${sl.wakeTime})`,
        sl.durationHours,
        "",
        "",
        "",
        sl.notes ?? "",
      ]
        .map(escapeCsv)
        .join(",")
    );
  }

  for (const wt of dataset.waterLogs) {
    rows.push(
      ["water", wt.date, wt.time, "Water (ml)", wt.amountMl, "", "", "", ""]
        .map(escapeCsv)
        .join(",")
    );
  }

  return rows.join("\n");
}
