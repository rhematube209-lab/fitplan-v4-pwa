import { isOwnerEmail } from "@/lib/owner";
import { buildEmptyWorkoutProgram } from "@/lib/plan-builder";
import { createUid } from "@/lib/utils";
import type {
  FitnessGoals,
  FitplanDataset,
  HabitItem,
  PlannedMealSlot,
  ShoppingItem,
  UserPreferences,
  UserProfile,
  WorkoutDayRoutine,
} from "@/types/fitplan";

export const STEP_PROGRESSION_MILESTONES = [
  { weeks: "Weeks 1–2", steps: 6000 },
  { weeks: "Weeks 3–4", steps: 7500 },
  { weeks: "Weeks 5–8", steps: 9000 },
  { weeks: "Weeks 9+", steps: 10000 },
] as const;

export const TRAINING_RULES = [
  { label: "Warm-up", value: "5–10 minutes" },
  { label: "Weeks 1–2", value: "1–2 working sets" },
  { label: "Week 3 onward", value: "Full sets if recovering well" },
  { label: "Compound rest", value: "90–180 sec" },
  { label: "Isolation rest", value: "60–90 sec" },
  { label: "Effort", value: "2–3 reps in reserve (RIR)" },
  { label: "Progression", value: "+2.5–5% when ready" },
] as const;

export const PROTEIN_ALTERNATIVES = [
  { label: "Chicken breast · 100 g cooked", protein: "31 g", budgetNote: "High lean yield" },
  { label: "Tuna in water · 100 g drained", protein: "25 g", budgetNote: "Zero prep" },
  { label: "Lean beef · 100 g cooked", protein: "26 g", budgetNote: "Iron & creatine rich" },
  { label: "Soraa soya · 50 g dry", protein: "24 g", budgetNote: "Budget-friendly protein" },
  { label: "Boiled eggs · 3 large", protein: "19 g", budgetNote: "Affordable daily staple" },
  { label: "Cooked lentils · 200 g", protein: "18 g", budgetNote: "High fiber + low cost" },
  { label: "Cooked chickpeas · 200 g", protein: "18 g", budgetNote: "Budget-friendly plant" },
  { label: "Cooked beans · 200 g", protein: "17 g", budgetNote: "Budget-friendly staple" },
  { label: "Shiro wot · 200 g", protein: "10–16 g", budgetNote: "Traditional Ethiopian" },
  { label: "Low-fat milk · 250 ml", protein: "8 g", budgetNote: "Easy shake base" },
  { label: "Plain yogurt · 200 g", protein: "7–10 g", budgetNote: "Pairs with Soraa" },
] as const;

export const DEFAULT_V4_WORKOUT_PROGRAM: WorkoutDayRoutine[] = [
  {
    id: "day-0",
    dayIndex: 0,
    shortLabel: "Mon",
    dayName: "Monday",
    title: "Upper Body A",
    focus: "Chest, back, shoulders and arms",
    estimatedDuration: "45–65 min",
    isRestDay: false,
    exercises: [
      { id: "d0-e1", exerciseId: "machine-chest-press", name: "Machine chest press", targetSets: 3, targetReps: "10", restSeconds: 120 },
      { id: "d0-e2", exerciseId: "lat-pulldown", name: "Lat pulldown", targetSets: 3, targetReps: "12", restSeconds: 120 },
      { id: "d0-e3", exerciseId: "incline-dumbbell-press", name: "Incline dumbbell press", targetSets: 3, targetReps: "10", restSeconds: 120 },
      { id: "d0-e4", exerciseId: "seated-cable-row", name: "Seated cable row", targetSets: 3, targetReps: "12", restSeconds: 120 },
      { id: "d0-e5", exerciseId: "dumbbell-lateral-raise", name: "Dumbbell lateral raise", targetSets: 2, targetReps: "15", restSeconds: 75 },
      { id: "d0-e6", exerciseId: "dumbbell-biceps-curl", name: "Dumbbell biceps curl", targetSets: 2, targetReps: "12", restSeconds: 75 },
      { id: "d0-e7", exerciseId: "triceps-rope-pushdown", name: "Triceps rope pushdown", targetSets: 2, targetReps: "12", restSeconds: 75 },
    ],
  },
  {
    id: "day-1",
    dayIndex: 1,
    shortLabel: "Tue",
    dayName: "Tuesday",
    title: "Lower Body A",
    focus: "Quads, hamstrings, glutes and abs",
    estimatedDuration: "45–65 min",
    isRestDay: false,
    exercises: [
      { id: "d1-e1", exerciseId: "leg-press", name: "Leg press", targetSets: 3, targetReps: "12", restSeconds: 150 },
      { id: "d1-e2", exerciseId: "dumbbell-romanian-deadlift", name: "Dumbbell Romanian deadlift", targetSets: 3, targetReps: "10", restSeconds: 150 },
      { id: "d1-e3", exerciseId: "leg-extension", name: "Leg extension", targetSets: 2, targetReps: "12", restSeconds: 90 },
      { id: "d1-e4", exerciseId: "seated-leg-curl", name: "Seated leg curl", targetSets: 2, targetReps: "12", restSeconds: 90 },
      { id: "d1-e5", exerciseId: "standing-calf-raise", name: "Standing calf raise", targetSets: 3, targetReps: "15", restSeconds: 75 },
      { id: "d1-e6", exerciseId: "plank", name: "Plank", targetSets: 3, targetReps: "30 sec", restSeconds: 60 },
    ],
  },
  {
    id: "day-2",
    dayIndex: 2,
    shortLabel: "Wed",
    dayName: "Wednesday",
    title: "Cardio and Core",
    focus: "Endurance and active recovery",
    estimatedDuration: "45–60 min",
    isRestDay: false,
    exercises: [
      { id: "d2-e1", exerciseId: "incline-treadmill-walking", name: "Incline treadmill walking", targetSets: 1, targetReps: "25 min", restSeconds: 60 },
      { id: "d2-e2", exerciseId: "stationary-bicycle", name: "Stationary bicycle", targetSets: 1, targetReps: "15 min", restSeconds: 60 },
      { id: "d2-e3", exerciseId: "dead-bug", name: "Dead bug", targetSets: 3, targetReps: "10/side", restSeconds: 60 },
      { id: "d2-e4", exerciseId: "cable-crunch", name: "Cable crunch", targetSets: 2, targetReps: "12", restSeconds: 60 },
      { id: "d2-e5", exerciseId: "side-plank", name: "Side plank", targetSets: 2, targetReps: "20 sec/side", restSeconds: 60 },
      { id: "d2-e6", exerciseId: "full-body-stretching", name: "Full-body stretching", targetSets: 1, targetReps: "5–10 min", restSeconds: 60 },
    ],
  },
  {
    id: "day-3",
    dayIndex: 3,
    shortLabel: "Thu",
    dayName: "Thursday",
    title: "Upper Body B",
    focus: "Chest, back, shoulders and arms",
    estimatedDuration: "45–65 min",
    isRestDay: false,
    exercises: [
      { id: "d3-e1", exerciseId: "dumbbell-bench-press", name: "Dumbbell bench press", targetSets: 3, targetReps: "10", restSeconds: 120 },
      { id: "d3-e2", exerciseId: "lat-pulldown", name: "Lat pulldown", targetSets: 3, targetReps: "12", restSeconds: 120 },
      { id: "d3-e3", exerciseId: "machine-shoulder-press", name: "Machine shoulder press", targetSets: 3, targetReps: "10", restSeconds: 120 },
      { id: "d3-e4", exerciseId: "seated-cable-row", name: "Seated cable row", targetSets: 3, targetReps: "12", restSeconds: 120 },
      { id: "d3-e5", exerciseId: "face-pull", name: "Face pull", targetSets: 2, targetReps: "15", restSeconds: 75 },
      { id: "d3-e6", exerciseId: "hammer-curl", name: "Hammer curl", targetSets: 2, targetReps: "12", restSeconds: 75 },
      { id: "d3-e7", exerciseId: "triceps-pushdown", name: "Triceps pushdown", targetSets: 2, targetReps: "12", restSeconds: 75 },
    ],
  },
  {
    id: "day-4",
    dayIndex: 4,
    shortLabel: "Fri",
    dayName: "Friday",
    title: "Lower Body B",
    focus: "Legs, glutes and abs",
    estimatedDuration: "45–65 min",
    isRestDay: false,
    exercises: [
      { id: "d4-e1", exerciseId: "goblet-squat", name: "Goblet squat", targetSets: 3, targetReps: "10", restSeconds: 150 },
      { id: "d4-e2", exerciseId: "hip-thrust", name: "Hip thrust", targetSets: 3, targetReps: "12", restSeconds: 150 },
      { id: "d4-e3", exerciseId: "supported-reverse-lunge", name: "Supported reverse lunge", targetSets: 2, targetReps: "10/leg", restSeconds: 90 },
      { id: "d4-e4", exerciseId: "seated-leg-curl", name: "Seated leg curl", targetSets: 3, targetReps: "12", restSeconds: 90 },
      { id: "d4-e5", exerciseId: "seated-calf-raise", name: "Seated calf raise", targetSets: 3, targetReps: "15", restSeconds: 75 },
      { id: "d4-e6", exerciseId: "reverse-crunch", name: "Reverse crunch", targetSets: 3, targetReps: "12", restSeconds: 60 },
    ],
  },
  {
    id: "day-5",
    dayIndex: 5,
    shortLabel: "Sat",
    dayName: "Saturday",
    title: "Active Recovery",
    focus: "Walking and stretching",
    estimatedDuration: "Easy pace",
    isRestDay: false,
    exercises: [
      { id: "d5-e1", exerciseId: "gentle-walk", name: "Gentle walk", targetSets: 1, targetReps: "25–30 min", restSeconds: 60 },
      { id: "d5-e2", exerciseId: "light-stretching", name: "Light stretching", targetSets: 1, targetReps: "10 min", restSeconds: 60 },
    ],
  },
  {
    id: "day-6",
    dayIndex: 6,
    shortLabel: "Sun",
    dayName: "Sunday",
    title: "Rest",
    focus: "Muscle recovery",
    estimatedDuration: "Rest day",
    isRestDay: true,
    exercises: [],
  },
];

export const DEFAULT_HABITS: HabitItem[] = [
  { id: "habit-1", title: "Hit daily calorie target", sortOrder: 1, isActive: true },
  { id: "habit-2", title: "Hit daily protein target", sortOrder: 2, isActive: true },
  { id: "habit-3", title: "Complete scheduled workout or recovery", sortOrder: 3, isActive: true },
  { id: "habit-4", title: "Reach daily step target", sortOrder: 4, isActive: true },
  { id: "habit-5", title: "Drink daily water target", sortOrder: 5, isActive: true },
  { id: "habit-6", title: "Get target hours of sleep", sortOrder: 6, isActive: true },
  { id: "habit-7", title: "Take planned protein/Soraa serving if desired", sortOrder: 7, isActive: true },
  { id: "habit-8", title: "Avoid unnecessary sugary drinks", sortOrder: 8, isActive: true },
];

export const V4_FOUR_MEAL_SLOTS: PlannedMealSlot[] = [
  {
    id: "slot-breakfast",
    title: "Breakfast",
    time: "07:00",
    emoji: "🍳",
    items: [
      { foodId: "boiled-egg", name: "Boiled eggs", quantity: 3, unit: "serving", grams: 150 },
      { foodId: "oats-dry", name: "Rolled oats (dry)", quantity: 60, unit: "g", grams: 60 },
      { foodId: "low-fat-milk", name: "Low-fat milk", quantity: 250, unit: "ml", grams: 250 },
      { foodId: "banana", name: "Banana", quantity: 118, unit: "g", grams: 118 },
    ],
  },
  {
    id: "slot-lunch",
    title: "Chicken & Injera",
    time: "12:30",
    emoji: "🍗",
    items: [
      { foodId: "chicken-breast-cooked", name: "Chicken breast (cooked, skinless)", quantity: 180, unit: "g", grams: 180 },
      { foodId: "teff-injera", name: "Teff injera (prepared)", quantity: 150, unit: "g", grams: 150 },
      { foodId: "gomen", name: "Gomen (cooked collard greens, no added oil)", quantity: 150, unit: "g", grams: 150 },
      { foodId: "cooking-oil", name: "Cooking oil", quantity: 10, unit: "g", grams: 10 },
    ],
  },
  {
    id: "slot-shake",
    title: "Soraa Post-Workout Meal",
    time: "17:30",
    emoji: "🥤",
    items: [
      { foodId: "soraa-soya-powder", name: "Soraa soya powder", quantity: 50, unit: "g", grams: 50 },
      { foodId: "plain-yogurt", name: "Plain unsweetened yogurt", quantity: 200, unit: "g", grams: 200 },
      { foodId: "apple", name: "Apple", quantity: 150, unit: "g", grams: 150 },
    ],
  },
  {
    id: "slot-dinner",
    title: "Lean Tibs & Misir",
    time: "19:30",
    emoji: "🍲",
    items: [
      { foodId: "tibs-lean-beef", name: "Lean beef tibs (cooked, before added oil)", quantity: 150, unit: "g", grams: 150 },
      { foodId: "misir-wot", name: "Misir wot (cooked spiced red lentils)", quantity: 150, unit: "g", grams: 150 },
      { foodId: "teff-injera", name: "Teff injera (prepared)", quantity: 150, unit: "g", grams: 150 },
      { foodId: "tomato-cucumber-salad", name: "Tomato & cucumber salad (no oil)", quantity: 200, unit: "g", grams: 200 },
      { foodId: "cooking-oil", name: "Cooking oil", quantity: 5, unit: "g", grams: 5 },
    ],
  },
];

export const V4_TWO_MEAL_SHAKE_SLOTS: PlannedMealSlot[] = [
  {
    id: "slot-meal-1",
    title: "First Main Meal (High Protein)",
    time: "12:00",
    emoji: "🍗",
    items: [
      { foodId: "chicken-breast-cooked", name: "Chicken breast (cooked, skinless)", quantity: 220, unit: "g", grams: 220 },
      { foodId: "boiled-egg", name: "Boiled eggs", quantity: 3, unit: "serving", grams: 150 },
      { foodId: "teff-injera", name: "Teff injera (prepared)", quantity: 200, unit: "g", grams: 200 },
      { foodId: "gomen", name: "Gomen (cooked collard greens, no added oil)", quantity: 180, unit: "g", grams: 180 },
      { foodId: "cooking-oil", name: "Cooking oil", quantity: 10, unit: "g", grams: 10 },
    ],
  },
  {
    id: "slot-shake-optional",
    title: "Post-Workout Protein Shake",
    time: "18:45",
    emoji: "🥤",
    items: [
      { foodId: "soraa-soya-powder", name: "Soraa soya powder", quantity: 50, unit: "g", grams: 50 },
      { foodId: "low-fat-milk", name: "Low-fat milk", quantity: 300, unit: "ml", grams: 300 },
      { foodId: "banana", name: "Banana", quantity: 118, unit: "g", grams: 118 },
    ],
  },
  {
    id: "slot-meal-2",
    title: "Second Main Meal (Dinner)",
    time: "20:00",
    emoji: "🍲",
    items: [
      { foodId: "tibs-lean-beef", name: "Lean beef tibs (cooked, before added oil)", quantity: 200, unit: "g", grams: 200 },
      { foodId: "misir-wot", name: "Misir wot (cooked spiced red lentils)", quantity: 180, unit: "g", grams: 180 },
      { foodId: "teff-injera", name: "Teff injera (prepared)", quantity: 200, unit: "g", grams: 200 },
      { foodId: "tomato-cucumber-salad", name: "Tomato & cucumber salad (no oil)", quantity: 200, unit: "g", grams: 200 },
      { foodId: "cooking-oil", name: "Cooking oil", quantity: 5, unit: "g", grams: 5 },
    ],
  },
];

export const V4_TWO_MEAL_SLOTS: PlannedMealSlot[] = [
  V4_TWO_MEAL_SHAKE_SLOTS[0],
  V4_TWO_MEAL_SHAKE_SLOTS[2],
];

export const V4_THREE_MEAL_SLOTS: PlannedMealSlot[] = [
  V4_FOUR_MEAL_SLOTS[0],
  V4_FOUR_MEAL_SLOTS[1],
  {
    id: "slot-dinner-3",
    title: "Dinner (Tibs, Misir & Yogurt)",
    time: "20:00",
    emoji: "🍲",
    items: [
      ...V4_FOUR_MEAL_SLOTS[3].items,
      { foodId: "plain-yogurt", name: "Plain unsweetened yogurt", quantity: 150, unit: "g", grams: 150 },
    ],
  },
];

export function createDefaultShoppingItems(weekStart: string): ShoppingItem[] {
  const now = new Date().toISOString();
  const base: Array<{ name: string; quantity: string; category: string; estimatedPriceEtb: number }> = [
    { name: "Eggs", quantity: "21 eggs", category: "Proteins & Dairy", estimatedPriceEtb: 420 },
    { name: "Chicken breast (raw)", quantity: "1.7 kg", category: "Proteins & Dairy", estimatedPriceEtb: 980 },
    { name: "Lean beef (raw)", quantity: "1.4 kg", category: "Proteins & Dairy", estimatedPriceEtb: 1050 },
    { name: "Soraa soya powder", quantity: "350 g", category: "Supplements & Pantry", estimatedPriceEtb: 140 },
    { name: "Low-fat milk", quantity: "1.75 L", category: "Proteins & Dairy", estimatedPriceEtb: 200 },
    { name: "Plain yogurt", quantity: "1.4 kg", category: "Proteins & Dairy", estimatedPriceEtb: 220 },
    { name: "Teff injera", quantity: "2.1 kg", category: "Grains & Legumes", estimatedPriceEtb: 300 },
    { name: "Rolled oats (dry)", quantity: "420 g", category: "Grains & Legumes", estimatedPriceEtb: 120 },
    { name: "Dry red lentils (misir)", quantity: "450 g", category: "Grains & Legumes", estimatedPriceEtb: 95 },
    { name: "Gomen (collard greens)", quantity: "1.1 kg", category: "Produce", estimatedPriceEtb: 90 },
    { name: "Tomatoes & cucumbers", quantity: "1.5 kg", category: "Produce", estimatedPriceEtb: 130 },
    { name: "Bananas", quantity: "7 medium", category: "Produce", estimatedPriceEtb: 85 },
    { name: "Apples", quantity: "7 medium", category: "Produce", estimatedPriceEtb: 220 },
    { name: "Cooking oil", quantity: "105 g", category: "Supplements & Pantry", estimatedPriceEtb: 35 },
  ];

  return base.map((item) => ({
    id: createUid("shop"),
    name: item.name,
    quantity: item.quantity,
    category: item.category,
    purchased: false,
    estimatedPriceEtb: item.estimatedPriceEtb,
    isCustom: false,
    weekStart,
    updatedAt: now,
  }));
}

export function createDefaultHabitsForUser(): HabitItem[] {
  return DEFAULT_HABITS.map((h) => ({
    ...h,
    id: createUid("hab"),
  }));
}

export function createV4DefaultProfile(userId = "local-user", email = ""): UserProfile {
  return {
    id: userId,
    email,
    fullName: "FITPLAN Athlete",
    age: 30,
    sex: "male",
    heightCm: 188,
    startingWeightKg: 102,
    currentWeightKg: 102,
    onboardingCompleted: false,
    timezone:
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
        : "UTC",
    updatedAt: new Date().toISOString(),
  };
}

export function createV4DefaultGoals(): FitnessGoals {
  return {
    objective: "recomposition",
    experience: "beginner",
    activityLevel: "sedentary",
    targetWeightKg: 95,
    gymDaysPerWeek: 5,
    availableDays: [0, 1, 2, 3, 4],
    programWeeks: 16,
    dailyCalories: 2450,
    dailyProteinG: 185,
    dailyCarbsG: 259,
    dailyFatG: 75,
    dailyWaterMl: 3000,
    sleepTargetHours: 8,
    dailyStepsTarget: 6000,
    manualMacroOverride: true,
    updatedAt: new Date().toISOString(),
  };
}

export function createV4DefaultPreferences(): UserPreferences {
  return {
    theme: "system",
    weightUnit: "kg",
    lengthUnit: "cm",
    volumeUnit: "ml",
    mealScheduleType: "two_meals_shake",
    preferredWorkoutTime: "18:00",
    mealTimes: ["12:00", "20:00"],
    bedTime: "01:00",
    wakeTime: "09:00",
    dietaryPreferences: ["Ethiopian staples", "High protein"],
    notificationSettings: {
      enabled: false,
      workoutReminder: false,
      mealReminder: false,
      waterReminder: false,
      sleepReminder: false,
      weeklyReport: false,
    },
    includePhotosInBackups: false,
    updatedAt: new Date().toISOString(),
  };
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getWeekMondayKey(date: Date = new Date()): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
  const offset = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - offset);
  return getLocalDateKey(copy);
}

export function createInitialDataset(userId = "local-user", email = ""): FitplanDataset {
  const weekStart = getWeekMondayKey();
  return {
    version: 4,
    profile: createV4DefaultProfile(userId, email),
    goals: createV4DefaultGoals(),
    preferences: createV4DefaultPreferences(),
    customFoods: [],
    customExercises: [],
    meals: [],
    mealPresets: [],
    mealPlanSlots: V4_TWO_MEAL_SHAKE_SLOTS,
    workoutProgram: DEFAULT_V4_WORKOUT_PROGRAM,
    workoutSessions: [],
    weightLogs: [],
    bodyMeasurements: [],
    progressPhotos: [],
    waterLogs: [],
    sleepLogs: [],
    stepLogs: [],
    habits: DEFAULT_HABITS,
    habitLogs: [],
    shoppingItems: createDefaultShoppingItems(weekStart),
    soyCalculatorGrams: 50,
    lastSyncedAt: null,
  };
}

/**
 * Creates the initial cloud dataset for an authenticated account.
 * The owner account (`tamerumengesha209@gmail.com`) receives the current FITPLAN V4 plan;
 * every other registered account starts with a clean, neutral slate ready for personal onboarding.
 */
export function createStarterDatasetForUser(
  userId: string,
  email: string,
  fullName = ""
): FitplanDataset {
  const epoch = "1970-01-01T00:00:00.000Z";
  const tz =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
      : "UTC";

  if (isOwnerEmail(email)) {
    const ownerBase = createInitialDataset(userId, email);
    return {
      ...ownerBase,
      profile: {
        ...ownerBase.profile,
        fullName: fullName.trim() || "Tamer",
        onboardingCompleted: true,
        updatedAt: epoch,
      },
      goals: {
        ...ownerBase.goals,
        updatedAt: epoch,
      },
      preferences: {
        ...ownerBase.preferences,
        updatedAt: epoch,
      },
      workoutProgram: structuredClone(DEFAULT_V4_WORKOUT_PROGRAM).map((day) => ({
        ...day,
        id: createUid("wday"),
        exercises: day.exercises.map((ex) => ({ ...ex, id: createUid("rex") })),
      })),
      habits: createDefaultHabitsForUser(),
    };
  }

  return {
    version: 4,
    profile: {
      id: userId,
      email,
      fullName: fullName.trim() || "New Athlete",
      age: 28,
      sex: "male",
      heightCm: 175,
      startingWeightKg: 75,
      currentWeightKg: 75,
      onboardingCompleted: false,
      timezone: tz,
      updatedAt: epoch,
    },
    goals: {
      objective: "lose_fat",
      experience: "beginner",
      activityLevel: "lightly_active",
      targetWeightKg: 70,
      gymDaysPerWeek: 3,
      availableDays: [0, 2, 4],
      programWeeks: 12,
      dailyCalories: 2000,
      dailyProteinG: 140,
      dailyCarbsG: 215,
      dailyFatG: 65,
      dailyWaterMl: 2500,
      sleepTargetHours: 8,
      dailyStepsTarget: 8000,
      manualMacroOverride: false,
      updatedAt: epoch,
    },
    preferences: {
      theme: "system",
      weightUnit: "kg",
      lengthUnit: "cm",
      volumeUnit: "ml",
      mealScheduleType: "three_meals",
      preferredWorkoutTime: "18:00",
      mealTimes: ["08:00", "13:00", "19:00"],
      bedTime: "23:00",
      wakeTime: "07:00",
      dietaryPreferences: [],
      notificationSettings: {
        enabled: false,
        workoutReminder: false,
        mealReminder: false,
        waterReminder: false,
        sleepReminder: false,
        weeklyReport: false,
      },
      includePhotosInBackups: false,
      updatedAt: epoch,
    },
    customFoods: [],
    customExercises: [],
    meals: [],
    mealPresets: [],
    mealPlanSlots: [],
    workoutProgram: buildEmptyWorkoutProgram(),
    workoutSessions: [],
    weightLogs: [],
    bodyMeasurements: [],
    progressPhotos: [],
    waterLogs: [],
    sleepLogs: [],
    stepLogs: [],
    habits: createDefaultHabitsForUser(),
    habitLogs: [],
    shoppingItems: [],
    soyCalculatorGrams: 40,
    lastSyncedAt: null,
  };
}
