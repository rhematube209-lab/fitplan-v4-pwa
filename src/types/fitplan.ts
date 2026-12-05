export type ThemePreference = "light" | "dark" | "system";
export type Sex = "male" | "female" | "other";
export type FitnessObjective =
  | "lose_fat"
  | "build_muscle"
  | "recomposition"
  | "maintain"
  | "endurance";
export type TrainingExperience = "beginner" | "intermediate" | "advanced";
export type ActivityLevel =
  | "sedentary"
  | "lightly_active"
  | "moderately_active"
  | "very_active";
export type WeightUnit = "kg" | "lb";
export type LengthUnit = "cm" | "in";
export type VolumeUnit = "ml" | "oz";
export type MealScheduleType =
  | "two_meals"
  | "two_meals_shake"
  | "three_meals"
  | "four_meals"
  | "custom";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  age: number;
  sex: Sex;
  heightCm: number;
  startingWeightKg: number;
  currentWeightKg: number;
  onboardingCompleted: boolean;
  timezone: string;
  updatedAt: string;
}

export interface FitnessGoals {
  objective: FitnessObjective;
  experience: TrainingExperience;
  activityLevel: ActivityLevel;
  targetWeightKg: number;
  gymDaysPerWeek: number;
  availableDays: number[]; // 0=Sun..6=Sat or 0=Mon..6=Sun (we standardize 0=Mon..6=Sun)
  programWeeks: number;
  dailyCalories: number;
  dailyProteinG: number;
  dailyCarbsG: number;
  dailyFatG: number;
  dailyWaterMl: number;
  sleepTargetHours: number;
  dailyStepsTarget: number;
  manualMacroOverride: boolean;
  updatedAt: string;
}

export interface NotificationSettings {
  enabled: boolean;
  workoutReminder: boolean;
  mealReminder: boolean;
  waterReminder: boolean;
  sleepReminder: boolean;
  weeklyReport: boolean;
}

export interface UserPreferences {
  theme: ThemePreference;
  weightUnit: WeightUnit;
  lengthUnit: LengthUnit;
  volumeUnit: VolumeUnit;
  mealScheduleType: MealScheduleType;
  preferredWorkoutTime: string;
  mealTimes: string[];
  bedTime: string;
  wakeTime: string;
  dietaryPreferences: string[];
  notificationSettings: NotificationSettings;
  includePhotosInBackups: boolean;
  updatedAt: string;
}

export type FoodPrepState = "raw" | "dry" | "cooked" | "prepared" | "ready";
export type FoodUnitBasis = "100g" | "100ml";
export type FoodQuantityUnit = "g" | "ml" | "serving";

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  isEthiopian: boolean;
  isCustom?: boolean;
  prepState: FoodPrepState;
  unitBasis: FoodUnitBasis;
  servingLabel: string;
  servingGrams: number;
  caloriesPer100: number;
  proteinPer100: number;
  carbsPer100: number;
  fatPer100: number;
  fiberPer100?: number | null;
  isEstimate: boolean;
  isLabVerified?: boolean;
  notes?: string;
  estimatedEtbPerKg?: number | null;
  updatedAt?: string;
}

export type MealCategory =
  | "breakfast"
  | "lunch"
  | "dinner"
  | "snack"
  | "shake"
  | "meal";

export interface MealEntryItem {
  id: string;
  foodId?: string;
  foodName: string;
  quantity: number;
  unit: FoodQuantityUnit;
  gramsEquivalent: number;
  calories: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  fiberG?: number | null;
}

export interface MealEntry {
  id: string;
  name: string;
  category: MealCategory;
  date: string; // YYYY-MM-DD local
  time: string; // HH:MM
  items: MealEntryItem[];
  totalCalories: number | null;
  totalProteinG: number | null;
  totalCarbsG: number | null;
  totalFatG: number | null;
  totalFiberG?: number | null;
  notes: string;
  updatedAt: string;
}

export interface MealPreset {
  id: string;
  name: string;
  category: MealCategory;
  items: MealEntryItem[];
  calories: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  fiberG?: number | null;
  notes: string;
  updatedAt: string;
}

export interface PlannedMealSlot {
  id: string;
  title: string;
  time: string;
  emoji: string;
  items: Array<{
    foodId?: string;
    name: string;
    quantity: number;
    unit: FoodQuantityUnit;
    grams: number;
  }>;
}

export interface ExerciseLibraryItem {
  id: string;
  name: string;
  muscleGroup: string;
  secondaryMuscles: string[];
  equipment: string;
  difficulty: TrainingExperience;
  instructions: string;
  commonMistakes: string[];
  alternatives: string[];
  videoSearchQuery: string;
  videoUrl?: string;
  imageUrl?: string;
  secondaryImageUrl?: string;
  isCustom?: boolean;
}

export interface RoutineExercise {
  id: string;
  exerciseId?: string;
  name: string;
  targetSets: number;
  targetReps: string; // e.g. "10", "30 sec", "10/side"
  restSeconds: number;
  notes?: string;
}

export interface WorkoutDayRoutine {
  id: string;
  dayIndex: number; // 0=Monday .. 6=Sunday
  shortLabel: string; // Mon..Sun
  dayName: string; // Monday..Sunday
  title: string;
  focus: string;
  estimatedDuration: string;
  isRestDay: boolean;
  exercises: RoutineExercise[];
}

export type SetType = "warmup" | "working";

export interface WorkoutSetLog {
  id: string;
  exerciseId?: string;
  exerciseName: string;
  setNumber: number;
  setType: SetType;
  reps: number | null;
  weightKg: number | null;
  durationSeconds?: number | null;
  completed: boolean;
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  workoutDayId?: string;
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMinutes: number | null;
  status: "in_progress" | "paused" | "completed";
  sets: WorkoutSetLog[];
  totalVolumeKg: number;
  notes: string;
  startedAt?: string;
  completedAt?: string;
  updatedAt: string;
}

export interface ActiveWorkoutState {
  sessionId: string;
  workoutDayId?: string;
  name: string;
  date: string;
  startedAtMs: number;
  accumulatedActiveMs: number;
  isPaused: boolean;
  lastResumedAtMs: number | null;
  exercises: Array<{
    id: string;
    exerciseId?: string;
    name: string;
    targetReps: string;
    restSeconds: number;
    notes: string;
    sets: WorkoutSetLog[];
  }>;
  restTimer: {
    durationSec: number;
    deadlineMs: number | null;
    remainingSec: number;
  };
}

export interface WeightLog {
  id: string;
  date: string;
  weightKg: number;
  notes?: string;
  updatedAt: string;
}

export interface BodyMeasurementLog {
  id: string;
  date: string;
  waistCm: number | null;
  chestCm: number | null;
  armCm: number | null;
  shouldersCm: number | null;
  hipsCm: number | null;
  thighCm: number | null;
  bodyFatPct: number | null;
  notes?: string;
  updatedAt: string;
}

export type PhotoAngle = "Front" | "Side" | "Back";

export interface ProgressPhoto {
  id: string;
  date: string;
  angle: PhotoAngle;
  dataUrl?: string; // local/offline cache or compressed image
  storagePath?: string; // private Supabase storage path
  notes?: string;
  updatedAt: string;
}

export interface WaterLog {
  id: string;
  date: string;
  amountMl: number;
  time: string;
  updatedAt: string;
}

export interface SleepLog {
  id: string;
  date: string; // Wake date or log date
  bedTime: string; // HH:MM
  wakeTime: string; // HH:MM
  durationHours: number;
  quality?: number | null;
  notes?: string;
  updatedAt: string;
}

export interface StepLog {
  id: string;
  date: string;
  steps: number;
  isRecoveryDay: boolean;
  updatedAt: string;
}

export interface HabitItem {
  id: string;
  title: string;
  sortOrder: number;
  isActive: boolean;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
  updatedAt: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  category: string;
  purchased: boolean;
  estimatedPriceEtb: number | null;
  isCustom: boolean;
  weekStart: string;
  updatedAt: string;
}

export interface SyncOutboxItem {
  id: string;
  entity: string;
  operation: "upsert" | "delete";
  recordId: string;
  payload: unknown;
  createdAt: string;
  retryCount: number;
}

export interface FitplanDataset {
  version: number;
  profile: UserProfile;
  goals: FitnessGoals;
  preferences: UserPreferences;
  customFoods: FoodItem[];
  customExercises: ExerciseLibraryItem[];
  meals: MealEntry[];
  mealPresets: MealPreset[];
  mealPlanSlots: PlannedMealSlot[];
  workoutProgram: WorkoutDayRoutine[];
  workoutSessions: WorkoutSession[];
  weightLogs: WeightLog[];
  bodyMeasurements: BodyMeasurementLog[];
  progressPhotos: ProgressPhoto[];
  waterLogs: WaterLog[];
  sleepLogs: SleepLog[];
  stepLogs: StepLog[];
  habits: HabitItem[];
  habitLogs: HabitLog[];
  shoppingItems: ShoppingItem[];
  soyCalculatorGrams: number;
  lastSyncedAt: string | null;
}

export interface LegacyV4Backup {
  habits?: Record<string, Record<string, boolean>>;
  workouts?: Record<string, Record<string, boolean>>;
  meals?: Record<string, Record<string, boolean>>;
  shopping?: Record<string, Record<string, boolean>>;
  logs?: Array<{
    date: string;
    weight: number;
    waist?: number | null;
    chest?: number | null;
    arm?: number | null;
    thigh?: number | null;
    hips?: number | null;
  }>;
  soy?: number;
  entries?: Array<{
    id: string;
    type: "meal" | "workout";
    date: string;
    time: string;
    name: string;
    notes?: string;
    cal?: number | null;
    protein?: number | null;
    carbs?: number | null;
    fat?: number | null;
    sets?: number | null;
    reps?: number | null;
    weight?: number | null;
    duration?: number | null;
    setDetails?: Array<{ reps: number | null; weight: number | null }>;
  }>;
  targets?: {
    cal?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    goal?: number;
    water?: number;
    sleep?: number;
    bed?: string;
    wake?: string;
    meal1?: string;
    meal2?: string;
    gym?: string;
  };
  wellness?: Record<string, { water?: number; sleep?: number | null }>;
  photos?: Array<{
    id?: string;
    date: string;
    angle: "Front" | "Side" | "Back";
    img: string;
  }>;
  presets?: Array<{
    id?: string;
    name: string;
    cal?: number | null;
    protein?: number | null;
    carbs?: number | null;
    fat?: number | null;
    notes?: string;
  }>;
}
