import { createUid } from "@/lib/utils";
import type {
  ExerciseLibraryItem,
  RoutineExercise,
  WorkoutDayRoutine,
} from "@/types/fitplan";

export const WORKOUT_SPLIT_CATEGORIES = [
  "Upper A",
  "Lower A",
  "Push/Pull Mix",
  "Cardio",
  "Upper B",
  "Lower B",
] as const;

export type WorkoutSplitCategory = (typeof WORKOUT_SPLIT_CATEGORIES)[number];

const CURATED_SPLIT_IDS: Record<WorkoutSplitCategory, readonly string[]> = {
  "Upper A": [
    "machine-chest-press",
    "incline-dumbbell-press",
    "pec-deck-fly",
    "push-ups",
    "lat-pulldown",
    "seated-cable-row",
    "chest-supported-row",
    "straight-arm-pulldown",
    "dumbbell-lateral-raise",
    "machine-shoulder-press",
    "dumbbell-front-raise",
    "dumbbell-biceps-curl",
    "incline-dumbbell-curl",
    "triceps-rope-pushdown",
    "overhead-cable-triceps-extension",
  ],
  "Lower A": [
    "leg-press",
    "barbell-back-squat",
    "front-barbell-squat",
    "dumbbell-squat",
    "bodyweight-squat",
    "leg-extension",
    "single-leg-extension",
    "smith-split-squat",
    "dumbbell-romanian-deadlift",
    "seated-leg-curl",
    "stability-ball-leg-curl",
    "standing-calf-raise",
    "leg-press-calf-raise",
    "standing-dumbbell-calf-raise",
    "plank",
    "dead-bug",
    "hanging-leg-raise",
    "ab-wheel-rollout",
    "pallof-press",
  ],
  "Push/Pull Mix": [
    "barbell-bench-press",
    "incline-barbell-bench-press",
    "cable-chest-fly",
    "chest-dips",
    "push-ups",
    "pull-ups",
    "chin-ups",
    "bent-over-barbell-row",
    "t-bar-row",
    "chest-supported-row",
    "back-extension",
    "barbell-overhead-press",
    "seated-dumbbell-shoulder-press",
    "face-pull",
    "bent-over-reverse-fly",
    "barbell-biceps-curl",
    "ez-bar-curl",
    "hammer-curl",
    "ez-bar-skullcrusher",
    "triceps-rope-pushdown",
    "close-grip-bench-press",
  ],
  Cardio: [
    "incline-treadmill-walking",
    "stationary-bicycle",
    "gentle-walk",
    "rowing-machine",
    "elliptical-trainer",
    "stairmaster",
    "jump-rope",
    "treadmill-jogging",
    "recumbent-bike",
    "mountain-climbers",
    "plank",
    "dead-bug",
    "side-plank",
    "full-body-stretching",
    "light-stretching",
  ],
  "Upper B": [
    "dumbbell-bench-press",
    "incline-barbell-bench-press",
    "dumbbell-flyes",
    "lat-pulldown",
    "seated-cable-row",
    "single-arm-dumbbell-row",
    "machine-shoulder-press",
    "arnold-press",
    "cable-lateral-raise",
    "face-pull",
    "reverse-machine-fly",
    "bent-over-reverse-fly",
    "hammer-curl",
    "preacher-curl",
    "ez-bar-curl",
    "triceps-pushdown",
    "bench-triceps-dip",
    "close-grip-bench-press",
  ],
  "Lower B": [
    "goblet-squat",
    "supported-reverse-lunge",
    "bulgarian-split-squat",
    "walking-lunges",
    "dumbbell-step-up",
    "barbell-deadlift",
    "hack-squat",
    "barbell-hack-squat",
    "box-squat",
    "dumbbell-lunge",
    "pistol-squat",
    "sissy-squat",
    "barbell-romanian-deadlift",
    "lying-leg-curl",
    "stiff-leg-barbell-deadlift",
    "good-morning",
    "glute-ham-raise",
    "nordic-hamstring-curl",
    "single-leg-rdl",
    "hip-thrust",
    "barbell-glute-bridge",
    "single-leg-glute-bridge",
    "cable-glute-kickback",
    "cable-pull-through",
    "hip-abduction-machine",
    "sumo-deadlift",
    "band-monster-walk",
    "step-up-knee-raise",
    "reverse-hyperextension",
    "seated-calf-raise",
    "donkey-calf-raise",
    "smith-machine-calf-raise",
    "single-leg-calf-raise",
    "standing-barbell-calf-raise",
    "seated-one-leg-calf-raise",
    "machine-calf-press",
    "reverse-crunch",
    "cable-crunch",
    "side-plank",
    "russian-twist",
    "bicycle-crunch",
  ],
};

function inferCategoryFromRoutineTitle(title: string): WorkoutSplitCategory | null {
  const t = title.toLowerCase();
  if (t.includes("upper") && t.includes("a")) return "Upper A";
  if (t.includes("upper") && t.includes("b")) return "Upper B";
  if (t.includes("lower") && t.includes("a")) return "Lower A";
  if (t.includes("lower") && t.includes("b")) return "Lower B";
  if (t.includes("legs") && t.includes("b")) return "Lower B";
  if (t.includes("legs") || t.includes("lower")) return "Lower A";
  if (
    t.includes("push") ||
    t.includes("pull") ||
    t.includes("upper") ||
    t.includes("chest") ||
    t.includes("back") ||
    t.includes("shoulder") ||
    t.includes("arms") ||
    t.includes("full body")
  ) {
    return "Push/Pull Mix";
  }
  if (t.includes("cardio") || t.includes("recovery")) return "Cardio";
  return null;
}

export function buildRoutineCategoryLookup(
  workoutProgram: WorkoutDayRoutine[]
): Map<string, Set<WorkoutSplitCategory>> {
  const map = new Map<string, Set<WorkoutSplitCategory>>();
  for (const day of workoutProgram) {
    const splitCat = inferCategoryFromRoutineTitle(day.title);
    if (!splitCat) continue;
    for (const ex of day.exercises) {
      const keys = [ex.exerciseId, ex.name.trim().toLowerCase()].filter(
        Boolean
      ) as string[];
      for (const k of keys) {
        const set = map.get(k) ?? new Set<WorkoutSplitCategory>();
        set.add(splitCat);
        map.set(k, set);
      }
    }
  }
  return map;
}

export function getExerciseWorkoutCategories(
  ex: ExerciseLibraryItem,
  routineLookup?: Map<string, Set<WorkoutSplitCategory>>
): WorkoutSplitCategory[] {
  const result = new Set<WorkoutSplitCategory>();

  for (const cat of WORKOUT_SPLIT_CATEGORIES) {
    if (CURATED_SPLIT_IDS[cat].includes(ex.id)) {
      result.add(cat);
    }
  }

  if (routineLookup) {
    const byId = routineLookup.get(ex.id);
    const byName = routineLookup.get(ex.name.trim().toLowerCase());
    for (const cat of byId ?? []) result.add(cat);
    for (const cat of byName ?? []) result.add(cat);
  }

  // Fallback coverage by muscle group so every catalog & custom exercise appears cleanly
  const mg = ex.muscleGroup;
  if (mg === "Cardio" || mg === "Mobility" || mg === "Core") {
    result.add("Cardio");
  }
  if (mg === "Chest" || mg === "Back" || mg === "Shoulders" || mg === "Arms") {
    if (result.size === 0) {
      result.add("Push/Pull Mix");
    }
  } else if (mg === "Legs" || mg === "Quads") {
    if (!result.has("Lower A") && !result.has("Lower B")) {
      result.add("Lower A");
    }
  } else if (mg === "Hamstrings" || mg === "Glutes" || mg === "Calves") {
    if (!result.has("Lower A") && !result.has("Lower B")) {
      result.add("Lower B");
    }
  } else if (result.size === 0) {
    result.add("Push/Pull Mix");
  }

  return WORKOUT_SPLIT_CATEGORIES.filter((cat) => result.has(cat));
}

export function isPrimaryRoutineExerciseForCategory(
  ex: ExerciseLibraryItem,
  category: WorkoutSplitCategory,
  routineLookup?: Map<string, Set<WorkoutSplitCategory>>
): boolean {
  if (!routineLookup) return false;
  return Boolean(
    routineLookup.get(ex.id)?.has(category) ||
      routineLookup.get(ex.name.trim().toLowerCase())?.has(category)
  );
}

export function getDefaultExerciseTargets(
  exercise: Pick<ExerciseLibraryItem, "muscleGroup">
): { targetSets: number; targetReps: string; restSeconds: number } {
  if (exercise.muscleGroup === "Cardio") {
    return { targetSets: 1, targetReps: "15 min", restSeconds: 60 };
  }
  if (exercise.muscleGroup === "Mobility") {
    return { targetSets: 1, targetReps: "5–10 min", restSeconds: 60 };
  }
  if (exercise.muscleGroup === "Core") {
    return { targetSets: 3, targetReps: "12", restSeconds: 60 };
  }
  return { targetSets: 3, targetReps: "10", restSeconds: 90 };
}

export function hasExerciseInRoutineDay(
  day: WorkoutDayRoutine,
  exercise: Pick<ExerciseLibraryItem, "id" | "name">
): boolean {
  const normalizedName = exercise.name.trim().toLowerCase();
  return day.exercises.some(
    (ex) =>
      (ex.exerciseId && ex.exerciseId === exercise.id) ||
      ex.name.trim().toLowerCase() === normalizedName
  );
}

export function findRecommendedRoutineDayIndex(
  workoutProgram: WorkoutDayRoutine[],
  categories: WorkoutSplitCategory[],
  preferredSplit?: "All" | WorkoutSplitCategory,
  fallbackDayIndex = 0
): number {
  if (workoutProgram.length === 0) return fallbackDayIndex;

  if (preferredSplit && preferredSplit !== "All") {
    const byPreferred = workoutProgram.find(
      (d) => inferCategoryFromRoutineTitle(d.title) === preferredSplit
    );
    if (byPreferred) return byPreferred.dayIndex;
  }

  for (const cat of categories) {
    const byCategory = workoutProgram.find(
      (d) => inferCategoryFromRoutineTitle(d.title) === cat
    );
    if (byCategory) return byCategory.dayIndex;
  }

  const fallbackDay = workoutProgram.find(
    (d) => d.dayIndex === fallbackDayIndex
  );
  if (fallbackDay) return fallbackDay.dayIndex;

  const firstTrainingDay = workoutProgram.find((d) => !d.isRestDay);
  return firstTrainingDay?.dayIndex ?? workoutProgram[0].dayIndex;
}

export function addExerciseToWorkoutProgram(
  program: WorkoutDayRoutine[],
  targetDayIndex: number,
  exercise: Pick<ExerciseLibraryItem, "id" | "name" | "muscleGroup">,
  config?: {
    targetSets?: number;
    targetReps?: string;
    restSeconds?: number;
    notes?: string;
  },
  newId?: string
): WorkoutDayRoutine[] {
  const defaults = getDefaultExerciseTargets(exercise);
  const parsedSets = Number(config?.targetSets);
  const targetSets =
    Number.isFinite(parsedSets) && parsedSets >= 1
      ? Math.min(20, Math.round(parsedSets))
      : defaults.targetSets;
  const targetReps = config?.targetReps?.trim() || defaults.targetReps;
  const restSeconds =
    Number.isFinite(config?.restSeconds) && (config?.restSeconds ?? 0) >= 0
      ? Math.round(config!.restSeconds!)
      : defaults.restSeconds;

  const routineExercise: RoutineExercise = {
    id: newId ?? createUid("rex"),
    exerciseId: exercise.id,
    name: exercise.name,
    targetSets,
    targetReps,
    restSeconds,
    ...(config?.notes?.trim() ? { notes: config.notes.trim() } : {}),
  };

  return program.map((day) => {
    if (day.dayIndex !== targetDayIndex) return day;
    const isDefaultRestTitle = day.isRestDay && day.title.trim().toLowerCase() === "rest";
    return {
      ...day,
      isRestDay: false,
      title: isDefaultRestTitle ? "Custom Training" : day.title,
      exercises: [...day.exercises, routineExercise],
    };
  });
}
