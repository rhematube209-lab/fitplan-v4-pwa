import { roundTo } from "@/lib/nutrition";
import { createUid } from "@/lib/utils";
import type {
  FitnessObjective,
  MealScheduleType,
  PlannedMealSlot,
  RoutineExercise,
  TrainingExperience,
  WorkoutDayRoutine,
} from "@/types/fitplan";

const WEEK_DAYS = [
  { dayIndex: 0, shortLabel: "Mon", dayName: "Monday" },
  { dayIndex: 1, shortLabel: "Tue", dayName: "Tuesday" },
  { dayIndex: 2, shortLabel: "Wed", dayName: "Wednesday" },
  { dayIndex: 3, shortLabel: "Thu", dayName: "Thursday" },
  { dayIndex: 4, shortLabel: "Fri", dayName: "Friday" },
  { dayIndex: 5, shortLabel: "Sat", dayName: "Saturday" },
  { dayIndex: 6, shortLabel: "Sun", dayName: "Sunday" },
] as const;

interface ExerciseTemplate {
  exerciseId: string;
  name: string;
  setsOffset?: number;
  reps?: string;
  restSeconds: number;
}

interface DayBlueprint {
  title: string;
  focus: string;
  estimatedDuration: string;
  exercises: ExerciseTemplate[];
}

function getRepAndSetTargets(
  objective: FitnessObjective,
  experience: TrainingExperience
) {
  const baseSets =
    experience === "beginner" ? 2 : experience === "intermediate" ? 3 : 4;
  const compoundReps =
    objective === "build_muscle"
      ? "8–10"
      : objective === "endurance"
        ? "12–15"
        : "10";
  const accessoryReps =
    objective === "endurance" ? "15" : objective === "build_muscle" ? "10–12" : "12";
  return { baseSets, compoundReps, accessoryReps };
}

function materializeExercises(
  templates: ExerciseTemplate[],
  objective: FitnessObjective,
  experience: TrainingExperience
): RoutineExercise[] {
  const { baseSets, compoundReps, accessoryReps } = getRepAndSetTargets(
    objective,
    experience
  );
  return templates.map((t, idx) => {
    const isCardio =
      t.exerciseId === "incline-treadmill-walking" ||
      t.exerciseId === "stationary-bicycle" ||
      t.exerciseId === "rowing-machine" ||
      t.exerciseId === "gentle-walk" ||
      t.exerciseId === "light-stretching" ||
      t.exerciseId === "full-body-stretching";
    const sets = isCardio
      ? 1
      : Math.max(1, Math.min(5, baseSets + (t.setsOffset ?? 0)));
    const reps = t.reps ?? (idx < 3 ? compoundReps : accessoryReps);
    return {
      id: createUid("rex"),
      exerciseId: t.exerciseId,
      name: t.name,
      targetSets: sets,
      targetReps: reps,
      restSeconds: t.restSeconds,
    };
  });
}

const BLUEPRINTS: Record<string, DayBlueprint> = {
  fullBodyA: {
    title: "Full Body A",
    focus: "Compound push, pull, legs & core",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "goblet-squat", name: "Goblet squat", restSeconds: 120 },
      { exerciseId: "machine-chest-press", name: "Machine chest press", restSeconds: 120 },
      { exerciseId: "lat-pulldown", name: "Lat pulldown", restSeconds: 120 },
      { exerciseId: "dumbbell-romanian-deadlift", name: "Dumbbell Romanian deadlift", restSeconds: 120 },
      { exerciseId: "dumbbell-lateral-raise", name: "Dumbbell lateral raise", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "plank", name: "Plank", reps: "30 sec", restSeconds: 60 },
    ],
  },
  fullBodyB: {
    title: "Full Body B",
    focus: "Squat/hinge balance, upper push & pull",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "leg-press", name: "Leg press", restSeconds: 120 },
      { exerciseId: "incline-dumbbell-press", name: "Incline dumbbell press", restSeconds: 120 },
      { exerciseId: "seated-cable-row", name: "Seated cable row", restSeconds: 120 },
      { exerciseId: "hip-thrust", name: "Hip thrust", restSeconds: 120 },
      { exerciseId: "machine-shoulder-press", name: "Machine shoulder press", restSeconds: 90 },
      { exerciseId: "dead-bug", name: "Dead bug", reps: "10/side", restSeconds: 60 },
    ],
  },
  fullBodyC: {
    title: "Full Body C",
    focus: "Unilateral lower body, back & arms",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "supported-reverse-lunge", name: "Supported reverse lunge", reps: "10/leg", restSeconds: 120 },
      { exerciseId: "dumbbell-bench-press", name: "Dumbbell bench press", restSeconds: 120 },
      { exerciseId: "single-arm-dumbbell-row", name: "Single-arm dumbbell row", restSeconds: 120 },
      { exerciseId: "seated-leg-curl", name: "Seated leg curl", restSeconds: 90 },
      { exerciseId: "dumbbell-biceps-curl", name: "Dumbbell biceps curl", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "triceps-rope-pushdown", name: "Triceps rope pushdown", setsOffset: -1, restSeconds: 75 },
    ],
  },
  upperA: {
    title: "Upper Body A",
    focus: "Chest, back, shoulders & arms",
    estimatedDuration: "45–65 min",
    exercises: [
      { exerciseId: "machine-chest-press", name: "Machine chest press", restSeconds: 120 },
      { exerciseId: "lat-pulldown", name: "Lat pulldown", restSeconds: 120 },
      { exerciseId: "incline-dumbbell-press", name: "Incline dumbbell press", restSeconds: 120 },
      { exerciseId: "seated-cable-row", name: "Seated cable row", restSeconds: 120 },
      { exerciseId: "dumbbell-lateral-raise", name: "Dumbbell lateral raise", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "dumbbell-biceps-curl", name: "Dumbbell biceps curl", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "triceps-rope-pushdown", name: "Triceps rope pushdown", setsOffset: -1, restSeconds: 75 },
    ],
  },
  lowerA: {
    title: "Lower Body A",
    focus: "Quads, hamstrings, calves & core",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "leg-press", name: "Leg press", restSeconds: 150 },
      { exerciseId: "dumbbell-romanian-deadlift", name: "Dumbbell Romanian deadlift", restSeconds: 150 },
      { exerciseId: "leg-extension", name: "Leg extension", restSeconds: 90 },
      { exerciseId: "seated-leg-curl", name: "Seated leg curl", restSeconds: 90 },
      { exerciseId: "standing-calf-raise", name: "Standing calf raise", reps: "15", restSeconds: 75 },
      { exerciseId: "plank", name: "Plank", reps: "30 sec", restSeconds: 60 },
    ],
  },
  upperB: {
    title: "Upper Body B",
    focus: "Overhead press, vertical/horizontal pull & arms",
    estimatedDuration: "45–65 min",
    exercises: [
      { exerciseId: "dumbbell-bench-press", name: "Dumbbell bench press", restSeconds: 120 },
      { exerciseId: "lat-pulldown", name: "Lat pulldown", restSeconds: 120 },
      { exerciseId: "machine-shoulder-press", name: "Machine shoulder press", restSeconds: 120 },
      { exerciseId: "seated-cable-row", name: "Seated cable row", restSeconds: 120 },
      { exerciseId: "face-pull", name: "Face pull", reps: "15", restSeconds: 75 },
      { exerciseId: "hammer-curl", name: "Hammer curl", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "triceps-pushdown", name: "Triceps pushdown", setsOffset: -1, restSeconds: 75 },
    ],
  },
  lowerB: {
    title: "Lower Body B",
    focus: "Glutes, posterior chain, legs & core",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "goblet-squat", name: "Goblet squat", restSeconds: 150 },
      { exerciseId: "hip-thrust", name: "Hip thrust", restSeconds: 150 },
      { exerciseId: "supported-reverse-lunge", name: "Supported reverse lunge", reps: "10/leg", restSeconds: 90 },
      { exerciseId: "seated-leg-curl", name: "Seated leg curl", restSeconds: 90 },
      { exerciseId: "standing-calf-raise", name: "Standing calf raise", reps: "15", restSeconds: 75 },
      { exerciseId: "cable-crunch", name: "Cable crunch", restSeconds: 60 },
    ],
  },
  push: {
    title: "Push",
    focus: "Chest, shoulders & triceps",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "barbell-bench-press", name: "Barbell bench press", restSeconds: 150 },
      { exerciseId: "incline-dumbbell-press", name: "Incline dumbbell press", restSeconds: 120 },
      { exerciseId: "seated-dumbbell-shoulder-press", name: "Seated dumbbell shoulder press", restSeconds: 120 },
      { exerciseId: "pec-deck-fly", name: "Pec deck machine fly", restSeconds: 90 },
      { exerciseId: "dumbbell-lateral-raise", name: "Dumbbell lateral raise", reps: "15", restSeconds: 75 },
      { exerciseId: "triceps-rope-pushdown", name: "Triceps rope pushdown", restSeconds: 75 },
    ],
  },
  pull: {
    title: "Pull",
    focus: "Lats, mid-back, rear delts & biceps",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "lat-pulldown", name: "Lat pulldown", restSeconds: 120 },
      { exerciseId: "seated-cable-row", name: "Seated cable row", restSeconds: 120 },
      { exerciseId: "single-arm-dumbbell-row", name: "Single-arm dumbbell row", restSeconds: 120 },
      { exerciseId: "face-pull", name: "Face pull", reps: "15", restSeconds: 75 },
      { exerciseId: "dumbbell-biceps-curl", name: "Dumbbell biceps curl", restSeconds: 75 },
      { exerciseId: "hammer-curl", name: "Hammer curl", restSeconds: 75 },
    ],
  },
  cardioCore: {
    title: "Cardio & Core",
    focus: "Conditioning, endurance & core stability",
    estimatedDuration: "40–50 min",
    exercises: [
      { exerciseId: "incline-treadmill-walking", name: "Incline treadmill walking", reps: "25 min", restSeconds: 60 },
      { exerciseId: "rowing-machine", name: "Rowing machine", reps: "10 min", restSeconds: 60 },
      { exerciseId: "dead-bug", name: "Dead bug", reps: "10/side", restSeconds: 60 },
      { exerciseId: "plank", name: "Plank", reps: "30 sec", restSeconds: 60 },
      { exerciseId: "full-body-stretching", name: "Full-body stretching", reps: "5–10 min", restSeconds: 60 },
    ],
  },
};

function selectSplitBlueprints(
  dayCount: number,
  objective: FitnessObjective
): DayBlueprint[] {
  if (dayCount <= 1) return [BLUEPRINTS.fullBodyA];
  if (dayCount === 2) return [BLUEPRINTS.fullBodyA, BLUEPRINTS.fullBodyB];
  if (dayCount === 3) {
    return objective === "endurance"
      ? [BLUEPRINTS.fullBodyA, BLUEPRINTS.cardioCore, BLUEPRINTS.fullBodyB]
      : [BLUEPRINTS.fullBodyA, BLUEPRINTS.fullBodyB, BLUEPRINTS.fullBodyC];
  }
  if (dayCount === 4) {
    return [
      BLUEPRINTS.upperA,
      BLUEPRINTS.lowerA,
      BLUEPRINTS.upperB,
      BLUEPRINTS.lowerB,
    ];
  }
  if (dayCount === 5) {
    return [
      BLUEPRINTS.upperA,
      BLUEPRINTS.lowerA,
      BLUEPRINTS.cardioCore,
      BLUEPRINTS.upperB,
      BLUEPRINTS.lowerB,
    ];
  }
  if (dayCount === 6) {
    return [
      BLUEPRINTS.push,
      BLUEPRINTS.pull,
      BLUEPRINTS.lowerA,
      BLUEPRINTS.upperB,
      BLUEPRINTS.lowerB,
      BLUEPRINTS.cardioCore,
    ];
  }
  return [
    BLUEPRINTS.push,
    BLUEPRINTS.pull,
    BLUEPRINTS.lowerA,
    BLUEPRINTS.cardioCore,
    BLUEPRINTS.upperB,
    BLUEPRINTS.lowerB,
    {
      title: "Active Recovery",
      focus: "Gentle walk & mobility",
      estimatedDuration: "30 min",
      exercises: [
        { exerciseId: "gentle-walk", name: "Gentle walk", reps: "20–30 min", restSeconds: 60 },
        { exerciseId: "light-stretching", name: "Light stretching", reps: "10 min", restSeconds: 60 },
      ],
    },
  ];
}

export function buildEmptyWorkoutProgram(): WorkoutDayRoutine[] {
  return WEEK_DAYS.map((d) => ({
    id: createUid("wday"),
    dayIndex: d.dayIndex,
    shortLabel: d.shortLabel,
    dayName: d.dayName,
    title: "Rest",
    focus: "Set up your schedule in Onboarding or Edit",
    estimatedDuration: "Rest day",
    isRestDay: true,
    exercises: [],
  }));
}

export function buildPersonalizedWorkoutProgram({
  availableDays,
  objective,
  experience,
}: {
  availableDays: number[];
  objective: FitnessObjective;
  experience: TrainingExperience;
}): WorkoutDayRoutine[] {
  const uniqueDays = [...new Set(availableDays)]
    .filter((d) => d >= 0 && d <= 6)
    .sort((a, b) => a - b);
  const chosenDays = uniqueDays.length > 0 ? uniqueDays : [0, 2, 4];
  const split = selectSplitBlueprints(chosenDays.length, objective);
  const slotByDay = new Map<number, DayBlueprint>();
  chosenDays.forEach((dayIdx, idx) => {
    slotByDay.set(dayIdx, split[idx % split.length]);
  });

  return WEEK_DAYS.map((dayMeta) => {
    const bp = slotByDay.get(dayMeta.dayIndex);
    if (!bp) {
      return {
        id: createUid("wday"),
        dayIndex: dayMeta.dayIndex,
        shortLabel: dayMeta.shortLabel,
        dayName: dayMeta.dayName,
        title: "Rest",
        focus: "Recovery & mobility",
        estimatedDuration: "Rest day",
        isRestDay: true,
        exercises: [],
      };
    }
    return {
      id: createUid("wday"),
      dayIndex: dayMeta.dayIndex,
      shortLabel: dayMeta.shortLabel,
      dayName: dayMeta.dayName,
      title: bp.title,
      focus: bp.focus,
      estimatedDuration: bp.estimatedDuration,
      isRestDay: false,
      exercises: materializeExercises(bp.exercises, objective, experience),
    };
  });
}

function scaleGrams(baseGrams: number, scale: number, step = 5): number {
  const raw = baseGrams * scale;
  return Math.max(step, Math.round(raw / step) * step);
}

export function buildPersonalizedMealPlan({
  dailyCalories,
  mealScheduleType,
  mealTimes,
  dietaryPreferences,
}: {
  dailyCalories: number;
  dailyProteinG: number;
  mealScheduleType: MealScheduleType;
  mealTimes: string[];
  dietaryPreferences: string[];
}): PlannedMealSlot[] {
  const scale = Math.max(0.65, Math.min(1.65, roundTo(dailyCalories / 2200, 2)));
  const prefsLower = dietaryPreferences.join(" ").toLowerCase();
  const isPlantOnly =
    prefsLower.includes("vegan") ||
    prefsLower.includes("vegetarian") ||
    prefsLower.includes("fasting") ||
    prefsLower.includes("plant");

  const t1 = mealTimes[0] || (mealScheduleType.startsWith("two") ? "12:00" : "08:00");
  const t2 = mealTimes[1] || (mealScheduleType.startsWith("two") ? "20:00" : "13:00");

  const lunchProtein = isPlantOnly
    ? { foodId: "lentils-cooked", name: "Cooked brown/red lentils", unit: "g" as const, grams: scaleGrams(240, scale) }
    : { foodId: "chicken-breast-cooked", name: "Chicken breast (cooked, skinless)", unit: "g" as const, grams: scaleGrams(180, scale) };

  const dinnerProtein = isPlantOnly
    ? { foodId: "chickpeas-cooked", name: "Cooked chickpeas", unit: "g" as const, grams: scaleGrams(220, scale) }
    : { foodId: "tibs-lean-beef", name: "Lean beef tibs (cooked, before added oil)", unit: "g" as const, grams: scaleGrams(170, scale) };

  const breakfastSlot: PlannedMealSlot = {
    id: createUid("slot"),
    title: isPlantOnly ? "Oats & Fruit Bowl" : "High-Protein Breakfast",
    time: t1,
    emoji: "🥣",
    items: isPlantOnly
      ? [
          { foodId: "oats-dry", name: "Rolled oats (dry)", quantity: scaleGrams(75, scale), unit: "g", grams: scaleGrams(75, scale) },
          { foodId: "soraa-soya-powder", name: "Soraa soya powder", quantity: scaleGrams(35, scale), unit: "g", grams: scaleGrams(35, scale) },
          { foodId: "banana", name: "Banana", quantity: scaleGrams(120, scale, 10), unit: "g", grams: scaleGrams(120, scale, 10) },
        ]
      : [
          { foodId: "boiled-egg", name: "Boiled eggs", quantity: 3, unit: "serving", grams: 150 },
          { foodId: "oats-dry", name: "Rolled oats (dry)", quantity: scaleGrams(60, scale), unit: "g", grams: scaleGrams(60, scale) },
          { foodId: "low-fat-milk", name: "Low-fat milk", quantity: scaleGrams(250, scale, 25), unit: "ml", grams: scaleGrams(250, scale, 25) },
          { foodId: "banana", name: "Banana", quantity: scaleGrams(120, scale, 10), unit: "g", grams: scaleGrams(120, scale, 10) },
        ],
  };

  const mainLunchSlot: PlannedMealSlot = {
    id: createUid("slot"),
    title: isPlantOnly ? "Shiro & Lentil Bowl" : "Main Meal 1 (Protein & Greens)",
    time: mealScheduleType.startsWith("two") ? t1 : t2,
    emoji: isPlantOnly ? "🍲" : "🍗",
    items: [
      {
        foodId: lunchProtein.foodId,
        name: lunchProtein.name,
        quantity: lunchProtein.grams,
        unit: lunchProtein.unit,
        grams: lunchProtein.grams,
      },
      {
        foodId: "teff-injera",
        name: "Teff injera (prepared)",
        quantity: scaleGrams(180, scale, 10),
        unit: "g",
        grams: scaleGrams(180, scale, 10),
      },
      {
        foodId: "gomen",
        name: "Gomen (cooked collard greens, no added oil)",
        quantity: scaleGrams(160, scale, 10),
        unit: "g",
        grams: scaleGrams(160, scale, 10),
      },
      {
        foodId: "cooking-oil",
        name: "Cooking oil",
        quantity: scaleGrams(10, scale, 5),
        unit: "g",
        grams: scaleGrams(10, scale, 5),
      },
    ],
  };

  const shakeSlot: PlannedMealSlot = {
    id: createUid("slot"),
    title: "Post-Workout Protein Shake",
    time: "18:00",
    emoji: "🥤",
    items: [
      {
        foodId: "soraa-soya-powder",
        name: "Soraa soya powder",
        quantity: scaleGrams(45, scale),
        unit: "g",
        grams: scaleGrams(45, scale),
      },
      ...(isPlantOnly
        ? [
            {
              foodId: "apple",
              name: "Apple",
              quantity: scaleGrams(150, scale, 10),
              unit: "g" as const,
              grams: scaleGrams(150, scale, 10),
            },
          ]
        : [
            {
              foodId: "low-fat-milk",
              name: "Low-fat milk",
              quantity: scaleGrams(250, scale, 25),
              unit: "ml" as const,
              grams: scaleGrams(250, scale, 25),
            },
          ]),
      {
        foodId: "banana",
        name: "Banana",
        quantity: scaleGrams(115, scale, 5),
        unit: "g",
        grams: scaleGrams(115, scale, 5),
      },
    ],
  };

  const mainDinnerSlot: PlannedMealSlot = {
    id: createUid("slot"),
    title: isPlantOnly ? "Chickpea & Misir Dinner" : "Main Meal 2 (Dinner)",
    time: mealScheduleType.startsWith("two") ? t2 : "19:30",
    emoji: "🍛",
    items: [
      {
        foodId: dinnerProtein.foodId,
        name: dinnerProtein.name,
        quantity: dinnerProtein.grams,
        unit: dinnerProtein.unit,
        grams: dinnerProtein.grams,
      },
      {
        foodId: "misir-wot",
        name: "Misir wot (cooked spiced red lentils)",
        quantity: scaleGrams(160, scale, 10),
        unit: "g",
        grams: scaleGrams(160, scale, 10),
      },
      {
        foodId: "rice-cooked",
        name: "Cooked rice",
        quantity: scaleGrams(180, scale, 10),
        unit: "g",
        grams: scaleGrams(180, scale, 10),
      },
      {
        foodId: "tomato-cucumber-salad",
        name: "Tomato & cucumber salad (no oil)",
        quantity: 200,
        unit: "g",
        grams: 200,
      },
    ],
  };

  if (mealScheduleType === "two_meals") {
    return [mainLunchSlot, mainDinnerSlot];
  }
  if (mealScheduleType === "two_meals_shake") {
    return [mainLunchSlot, shakeSlot, mainDinnerSlot];
  }
  if (mealScheduleType === "four_meals") {
    return [breakfastSlot, mainLunchSlot, shakeSlot, mainDinnerSlot];
  }
  return [breakfastSlot, mainLunchSlot, mainDinnerSlot];
}
