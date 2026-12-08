import type {
  ExerciseLibraryItem,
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
  if (t.includes("push") || t.includes("pull") || t.includes("upper")) {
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
