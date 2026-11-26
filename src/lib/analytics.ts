import type {
  ExerciseLibraryItem,
  FitplanDataset,
  FoodItem,
  FoodQuantityUnit,
  MealEntry,
  SetType,
  WorkoutSession,
} from "@/types/fitplan";
import { roundTo } from "@/lib/nutrition";
import { shiftDateKey } from "@/lib/sleep";

export interface PersonalRecord {
  exerciseName: string;
  maxWeightKg: number;
  bestRepsAtMax: number | null;
  bestVolumeSetKg: number;
  date: string;
}

export function calculateSessionVolumeKg(session: WorkoutSession): number {
  return roundTo(
    session.sets.reduce((acc, s) => {
      if (!s.completed || s.setType === "warmup") return acc;
      const reps = s.reps ?? 0;
      const weight = s.weightKg ?? 0;
      return acc + reps * weight;
    }, 0),
    1
  );
}

export function computePersonalRecords(
  sessions: WorkoutSession[]
): PersonalRecord[] {
  const map = new Map<string, PersonalRecord>();
  for (const s of sessions) {
    if (s.status !== "completed") continue;
    for (const set of s.sets) {
      if (!set.completed || set.weightKg == null || set.weightKg <= 0) continue;
      const key = set.exerciseName.trim().toLowerCase();
      const setVol = (set.reps ?? 1) * set.weightKg;
      const existing = map.get(key);
      if (
        !existing ||
        set.weightKg > existing.maxWeightKg ||
        (set.weightKg === existing.maxWeightKg &&
          (set.reps ?? 0) > (existing.bestRepsAtMax ?? 0))
      ) {
        map.set(key, {
          exerciseName: set.exerciseName,
          maxWeightKg: set.weightKg,
          bestRepsAtMax: set.reps,
          bestVolumeSetKg: Math.max(existing?.bestVolumeSetKg ?? 0, setVol),
          date: s.date,
        });
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => b.maxWeightKg - a.maxWeightKg);
}

export interface SuggestedWorkoutSet {
  setType: SetType;
  reps: number | null;
  weightKg: number | null;
}

export function getPreviousExerciseSets(
  sessions: WorkoutSession[],
  exerciseName: string,
  beforeOrOnDate: string,
  excludeSessionId?: string
): { date: string; summary: string; sets: SuggestedWorkoutSet[] } | null {
  const target = exerciseName.trim().toLowerCase();
  if (!target) return null;

  const matching = sessions
    .filter(
      (s) =>
        s.id !== excludeSessionId &&
        s.date <= beforeOrOnDate &&
        s.sets.some((set) => set.exerciseName.trim().toLowerCase() === target)
    )
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

  const latest = matching[0];
  if (!latest) return null;

  const matchingSets = latest.sets.filter(
    (set) => set.exerciseName.trim().toLowerCase() === target
  );
  const summary = matchingSets
    .map(
      (set) =>
        `${set.setType === "warmup" ? "W " : ""}${set.reps ?? "–"} × ${set.weightKg ?? "–"} kg`
    )
    .join(", ");
  return {
    date: latest.date,
    summary,
    sets: matchingSets.map((set) => ({
      setType: set.setType,
      reps: set.reps,
      weightKg: set.weightKg,
    })),
  };
}

export function getPreviousExercisePerformance(
  sessions: WorkoutSession[],
  exerciseName: string,
  beforeOrOnDate: string,
  excludeSessionId?: string
): { date: string; summary: string } | null {
  const res = getPreviousExerciseSets(
    sessions,
    exerciseName,
    beforeOrOnDate,
    excludeSessionId
  );
  return res ? { date: res.date, summary: res.summary } : null;
}

export function getRecentExercises(
  sessions: WorkoutSession[],
  limit = 6
): string[] {
  const sorted = [...sessions].sort((a, b) =>
    `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)
  );
  const seen = new Set<string>();
  const recent: string[] = [];
  for (const s of sorted) {
    for (const set of s.sets) {
      const name = set.exerciseName.trim();
      if (!name) continue;
      const lower = name.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        recent.push(name);
        if (recent.length >= limit) return recent;
      }
    }
    if (s.sets.length === 0 && s.name.trim()) {
      const lower = s.name.trim().toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        recent.push(s.name.trim());
        if (recent.length >= limit) return recent;
      }
    }
  }
  return recent;
}

export function getRecentFoods(
  meals: MealEntry[],
  allFoods: FoodItem[],
  limit = 6
): Array<{
  food: FoodItem;
  lastQuantity: number;
  lastUnit: FoodQuantityUnit;
}> {
  const byId = new Map(allFoods.map((f) => [f.id, f]));
  const byLowerName = new Map(
    allFoods.map((f) => [f.name.trim().toLowerCase(), f])
  );
  const sorted = [...meals].sort((a, b) =>
    `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)
  );
  const seen = new Set<string>();
  const results: Array<{
    food: FoodItem;
    lastQuantity: number;
    lastUnit: FoodQuantityUnit;
  }> = [];

  for (const meal of sorted) {
    for (const item of meal.items) {
      const food =
        (item.foodId ? byId.get(item.foodId) : undefined) ??
        byLowerName.get(item.foodName.trim().toLowerCase());
      if (!food || seen.has(food.id)) continue;
      seen.add(food.id);
      results.push({
        food,
        lastQuantity: item.quantity,
        lastUnit: item.unit,
      });
      if (results.length >= limit) return results;
    }
  }
  return results;
}

export function computeStrengthAnalytics(
  sessions: WorkoutSession[],
  exercisesCatalog: ExerciseLibraryItem[]
) {
  const completed = sessions.filter((s) => s.status === "completed");
  const totalSessions = completed.length;
  const totalVolumeKg = roundTo(
    completed.reduce((acc, s) => acc + (s.totalVolumeKg || calculateSessionVolumeKg(s)), 0),
    1
  );
  const avgDurationMin =
    completed.filter((s) => s.durationMinutes != null).length > 0
      ? roundTo(
          completed.reduce((acc, s) => acc + (s.durationMinutes ?? 0), 0) /
            completed.filter((s) => s.durationMinutes != null).length,
          1
        )
      : 0;

  const exerciseFrequency = new Map<string, number>();
  const muscleDistribution = new Map<string, number>();
  const catalogByLower = new Map(
    exercisesCatalog.map((e) => [e.name.trim().toLowerCase(), e])
  );

  for (const s of completed) {
    const seenInSession = new Set<string>();
    for (const set of s.sets) {
      if (!set.completed) continue;
      const lower = set.exerciseName.trim().toLowerCase();
      if (!seenInSession.has(lower)) {
        seenInSession.add(lower);
        exerciseFrequency.set(
          set.exerciseName,
          (exerciseFrequency.get(set.exerciseName) ?? 0) + 1
        );
      }
      const match = catalogByLower.get(lower);
      const group = match?.muscleGroup ?? "Other";
      if (set.setType === "working") {
        muscleDistribution.set(group, (muscleDistribution.get(group) ?? 0) + 1);
      }
    }
  }

  return {
    totalSessions,
    totalVolumeKg,
    avgDurationMin,
    personalRecords: computePersonalRecords(completed),
    exerciseFrequency: Array.from(exerciseFrequency.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    muscleDistribution: Array.from(muscleDistribution.entries())
      .map(([muscleGroup, workingSets]) => ({ muscleGroup, workingSets }))
      .sort((a, b) => b.workingSets - a.workingSets),
  };
}

export interface PeriodReport {
  startDate: string;
  endDate: string;
  daysCount: number;
  loggedMealDays: number;
  avgCalories: number | null;
  avgProteinG: number | null;
  avgCarbsG: number | null;
  avgFatG: number | null;
  macroDistributionPct: { protein: number; carbs: number; fat: number };
  workoutsCompleted: number;
  plannedWorkouts: number;
  workoutCompletionRatePct: number;
  weightChangeKg: number | null;
  waistChangeCm: number | null;
  avgSleepHours: number | null;
  waterGoalDays: number;
  dailySeries: Array<{
    date: string;
    label: string;
    calories: number;
    protein: number;
    waterMl: number;
    sleepHours: number | null;
    workouts: number;
  }>;
}

export function buildPeriodReport(
  dataset: FitplanDataset,
  startDate: string,
  daysCount: number,
  todayKey: string
): PeriodReport {
  const dates: string[] = [];
  for (let i = 0; i < daysCount; i++) {
    const d = shiftDateKey(startDate, i);
    if (d <= todayKey) dates.push(d);
  }
  const endDate = shiftDateKey(startDate, daysCount - 1);

  const dailySeries = dates.map((d) => {
    const meals = dataset.meals.filter((m) => m.date === d);
    const calories = roundTo(
      meals.reduce((a, m) => a + (m.totalCalories ?? 0), 0),
      0
    );
    const protein = roundTo(
      meals.reduce((a, m) => a + (m.totalProteinG ?? 0), 0),
      1
    );
    const waterMl = dataset.waterLogs
      .filter((w) => w.date === d)
      .reduce((a, w) => a + w.amountMl, 0);
    const sleep = dataset.sleepLogs.find((s) => s.date === d)?.durationHours ?? null;
    const workouts = dataset.workoutSessions.filter(
      (s) => s.date === d && s.status === "completed"
    ).length;

    const [y, m, day] = d.split("-").map(Number);
    const label = new Date(y, m - 1, day, 12, 0, 0).toLocaleDateString(undefined, {
      weekday: daysCount <= 7 ? "short" : undefined,
      month: daysCount > 7 ? "short" : undefined,
      day: daysCount > 7 ? "numeric" : undefined,
    });

    return { date: d, label, calories, protein, waterMl, sleepHours: sleep, workouts };
  });

  const daysWithMeals = dates.filter((d) =>
    dataset.meals.some((m) => m.date === d)
  );
  const sumMealMacro = (key: "totalCalories" | "totalProteinG" | "totalCarbsG" | "totalFatG") => {
    if (!daysWithMeals.length) return null;
    const total = daysWithMeals.reduce((acc, d) => {
      const dayVal = dataset.meals
        .filter((m) => m.date === d)
        .reduce((s, m) => s + (m[key] ?? 0), 0);
      return acc + dayVal;
    }, 0);
    return roundTo(total / daysWithMeals.length, 1);
  };

  const avgCalories = sumMealMacro("totalCalories");
  const avgProteinG = sumMealMacro("totalProteinG");
  const avgCarbsG = sumMealMacro("totalCarbsG");
  const avgFatG = sumMealMacro("totalFatG");

  const pCal = (avgProteinG ?? 0) * 4;
  const cCal = (avgCarbsG ?? 0) * 4;
  const fCal = (avgFatG ?? 0) * 9;
  const macroSum = pCal + cCal + fCal;
  const macroDistributionPct = macroSum
    ? {
        protein: Math.round((pCal / macroSum) * 100),
        carbs: Math.round((cCal / macroSum) * 100),
        fat: Math.round((fCal / macroSum) * 100),
      }
    : { protein: 0, carbs: 0, fat: 0 };

  const workoutsCompleted = dailySeries.reduce((a, x) => a + (x.workouts > 0 ? 1 : 0), 0);
  const weeksInRange = Math.max(1, dates.length / 7);
  const plannedWorkouts = Math.max(
    1,
    Math.round(dataset.goals.gymDaysPerWeek * weeksInRange)
  );

  const weightsInRange = dataset.weightLogs
    .filter((w) => w.date >= startDate && w.date <= endDate)
    .sort((a, b) => a.date.localeCompare(b.date));
  const weightChangeKg =
    weightsInRange.length >= 2
      ? roundTo(weightsInRange[weightsInRange.length - 1].weightKg - weightsInRange[0].weightKg, 1)
      : null;

  const waistsInRange = dataset.bodyMeasurements
    .filter((m) => m.date >= startDate && m.date <= endDate && m.waistCm != null)
    .sort((a, b) => a.date.localeCompare(b.date));
  const waistChangeCm =
    waistsInRange.length >= 2
      ? roundTo(
          (waistsInRange[waistsInRange.length - 1].waistCm ?? 0) -
            (waistsInRange[0].waistCm ?? 0),
          1
        )
      : null;

  const sleepDays = dailySeries.filter((x) => x.sleepHours != null);
  const avgSleepHours = sleepDays.length
    ? roundTo(
        sleepDays.reduce((a, x) => a + (x.sleepHours ?? 0), 0) / sleepDays.length,
        1
      )
    : null;

  const waterGoalDays = dailySeries.filter(
    (x) => x.waterMl >= dataset.goals.dailyWaterMl
  ).length;

  return {
    startDate,
    endDate,
    daysCount: dates.length,
    loggedMealDays: daysWithMeals.length,
    avgCalories,
    avgProteinG,
    avgCarbsG,
    avgFatG,
    macroDistributionPct,
    workoutsCompleted,
    plannedWorkouts,
    workoutCompletionRatePct: Math.min(
      100,
      Math.round((workoutsCompleted / plannedWorkouts) * 100)
    ),
    weightChangeKg,
    waistChangeCm,
    avgSleepHours,
    waterGoalDays,
    dailySeries,
  };
}

export function computeLoggingStreak(
  dataset: FitplanDataset,
  todayKey: string
): number {
  const hasActivity = (dateKey: string) =>
    dataset.meals.some((m) => m.date === dateKey) ||
    dataset.workoutSessions.some((w) => w.date === dateKey) ||
    dataset.waterLogs.some((w) => w.date === dateKey) ||
    dataset.sleepLogs.some((s) => s.date === dateKey) ||
    dataset.habitLogs.some((h) => h.date === dateKey && h.completed);

  let cursor = hasActivity(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  let streak = 0;
  while (hasActivity(cursor) && streak < 3650) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}
