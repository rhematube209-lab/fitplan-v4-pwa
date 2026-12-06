"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  createInitialDataset,
  createStarterDatasetForUser,
  createV4DefaultGoals,
  createV4DefaultPreferences,
  createV4DefaultProfile,
  DEFAULT_V4_WORKOUT_PROGRAM,
  getLocalDateKey,
  getWeekMondayKey,
  V4_FOUR_MEAL_SLOTS,
  V4_THREE_MEAL_SLOTS,
  V4_TWO_MEAL_SHAKE_SLOTS,
} from "@/data/defaults";
import { SYSTEM_EXERCISES } from "@/data/exercises";
import { SYSTEM_FOODS } from "@/data/foods";
import {
  calculateSessionVolumeKg,
  getPreviousExerciseSets,
} from "@/lib/analytics";
import { parseAndImportBackup } from "@/lib/backup";
import { generateWeeklyGroceryListFromMealPlan } from "@/lib/grocery";
import {
  clearSyncOutbox,
  enqueueSyncItem,
  getSyncOutbox,
  loadActiveWorkoutOffline,
  loadOfflineDataset,
  saveActiveWorkoutOffline,
  saveOfflineDataset,
} from "@/lib/offline-db";
import { isOwnerEmail } from "@/lib/owner";
import { getLocalTimeHHMM } from "@/lib/sleep";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  flushOutboxToSupabase,
  getSignedProgressPhotoUrl,
  mergeByIdAndUpdatedAt,
} from "@/lib/sync";
import { createUid } from "@/lib/utils";
import type {
  ActiveWorkoutState,
  BodyMeasurementLog,
  ExerciseLibraryItem,
  FitnessGoals,
  FitplanDataset,
  FoodItem,
  MealEntry,
  MealPreset,
  PlannedMealSlot,
  ProgressPhoto,
  ShoppingItem,
  SleepLog,
  ThemePreference,
  UserPreferences,
  UserProfile,
  WorkoutDayRoutine,
  WorkoutSession,
} from "@/types/fitplan";

export type QuickActionType =
  | "meal"
  | "workout"
  | "water"
  | "weight"
  | "sleep"
  | "photo"
  | "measurement";

export interface QuickActionContextData {
  type: QuickActionType;
  date?: string;
  editMeal?: MealEntry;
  duplicateMeal?: MealEntry;
  editWorkout?: WorkoutSession;
  duplicateWorkout?: WorkoutSession;
  prefillFoodId?: string;
  prefillPresetId?: string;
}

interface ToastState {
  id: number;
  text: string;
  kind: "success" | "error" | "info";
}

interface AuthSessionInfo {
  id: string;
  email: string;
  isLocalMode: boolean;
}

interface FitplanContextValue {
  ready: boolean;
  dataset: FitplanDataset;
  allFoods: FoodItem[];
  allExercises: ExerciseLibraryItem[];
  activeWorkout: ActiveWorkoutState | null;
  user: AuthSessionInfo | null;
  supabaseConfigured: boolean;
  isOnline: boolean;
  pendingSyncCount: number;
  syncStatus: "idle" | "syncing" | "synced" | "offline" | "error";
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  themeResolved: "light" | "dark";
  setTheme: (theme: ThemePreference) => void;
  toast: ToastState | null;
  showToast: (text: string, kind?: "success" | "error" | "info") => void;
  quickAction: QuickActionContextData | null;
  openQuickAction: (data: QuickActionContextData) => void;
  closeQuickAction: () => void;
  updateProfileAndGoals: (
    profile?: Partial<UserProfile>,
    goals?: Partial<FitnessGoals>,
    preferences?: Partial<UserPreferences>
  ) => void;
  importV4DefaultProgram: () => void;
  upsertMeal: (meal: Omit<MealEntry, "updatedAt">) => void;
  deleteMeal: (id: string) => void;
  duplicateMeal: (id: string, targetDate?: string) => void;
  saveMealPreset: (preset: Omit<MealPreset, "updatedAt">) => void;
  deleteMealPreset: (id: string) => void;
  upsertCustomFood: (food: FoodItem) => void;
  deleteCustomFood: (id: string) => void;
  updateMealPlanSlots: (slots: PlannedMealSlot[], scheduleType?: UserPreferences["mealScheduleType"], quiet?: boolean) => void;
  saveWorkoutProgram: (program: WorkoutDayRoutine[], quiet?: boolean) => void;
  upsertWorkoutSession: (session: Omit<WorkoutSession, "updatedAt" | "totalVolumeKg">) => Promise<void>;
  deleteWorkoutSession: (id: string) => void;
  duplicateWorkoutSession: (id: string, targetDate?: string) => void;
  startActiveWorkout: (dayRoutine?: WorkoutDayRoutine) => void;
  togglePauseActiveWorkout: () => void;
  updateActiveWorkout: (
    updater: (prev: ActiveWorkoutState) => ActiveWorkoutState
  ) => void;
  startRestTimer: (seconds: number) => void;
  pauseRestTimer: () => void;
  resetRestTimer: () => void;
  finishActiveWorkout: (notes?: string) => Promise<WorkoutSession | null>;
  discardActiveWorkout: () => void;
  upsertWeightLog: (weightKg: number, date: string, notes?: string) => void;
  deleteWeightLog: (id: string) => void;
  upsertBodyMeasurement: (
    log: Omit<BodyMeasurementLog, "id" | "updatedAt"> & { id?: string }
  ) => void;
  deleteBodyMeasurement: (id: string) => void;
  addProgressPhoto: (photo: Omit<ProgressPhoto, "id" | "updatedAt">) => Promise<void>;
  deleteProgressPhoto: (id: string) => void;
  addWaterLog: (amountMl: number, date: string, time?: string) => void;
  setDailyWaterTotal: (amountMl: number, date: string) => void;
  deleteWaterLog: (id: string) => void;
  upsertSleepLog: (log: Omit<SleepLog, "id" | "updatedAt"> & { id?: string }) => void;
  deleteSleepLog: (id: string) => void;
  upsertStepLog: (date: string, steps: number, isRecoveryDay?: boolean) => void;
  toggleHabitLog: (habitId: string, date: string) => void;
  addCustomHabit: (title: string) => void;
  deleteCustomHabit: (id: string) => void;
  toggleShoppingItem: (id: string) => void;
  addShoppingItem: (item: {
    name: string;
    quantity: string;
    category: string;
    estimatedPriceEtb?: number | null;
  }) => void;
  updateShoppingItemPrice: (id: string, priceEtb: number | null) => void;
  deleteShoppingItem: (id: string) => void;
  regenerateShoppingFromMealPlan: (overrideSlots?: PlannedMealSlot[], quiet?: boolean) => void;
  resetShoppingWeek: () => void;
  setSoyGrams: (grams: number) => void;
  importBackupJson: (raw: unknown) => void;
  syncNow: () => Promise<void>;
  signOut: () => Promise<void>;
  resetAllLocalData: () => Promise<void>;
}

const FitplanContext = createContext<FitplanContextValue | null>(null);

export function FitplanProvider({ children }: { children: React.ReactNode }) {
  const supabaseConfigured = isSupabaseConfigured();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthSessionInfo | null>(null);
  const [dataset, setDataset] = useState<FitplanDataset>(() =>
    createInitialDataset()
  );
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkoutState | null>(
    null
  );
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [syncStatus, setSyncStatus] = useState<
    "idle" | "syncing" | "synced" | "offline" | "error"
  >("idle");
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getLocalDateKey()
  );
  const [themeResolved, setThemeResolved] = useState<"light" | "dark">("light");
  const [toast, setToast] = useState<ToastState | null>(null);
  const [quickAction, setQuickAction] = useState<QuickActionContextData | null>(
    null
  );

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeUserIdRef = useRef<string>("local-user");
  const datasetRef = useRef<FitplanDataset>(dataset);

  const showToast = useCallback(
    (text: string, kind: "success" | "error" | "info" = "success") => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({ id: Date.now(), text, kind });
      toastTimerRef.current = setTimeout(() => setToast(null), 3200);
    },
    []
  );

  // Apply theme to <html> whenever preference or system scheme changes
  useEffect(() => {
    const apply = (pref: ThemePreference) => {
      const systemDark =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      const resolved: "light" | "dark" =
        pref === "dark" || pref === "light"
          ? pref
          : systemDark
            ? "dark"
            : "light";
      setThemeResolved(resolved);
      if (typeof document !== "undefined") {
        document.documentElement.dataset.theme = resolved;
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
          meta.setAttribute(
            "content",
            resolved === "dark" ? "#101613" : "#f5f7f5"
          );
        }
      }
      try {
        localStorage.setItem("fitplan-theme", pref);
        localStorage.setItem(
          `fitplan-theme-${activeUserIdRef.current}`,
          pref
        );
      } catch {
        // Ignore
      }
    };

    apply(dataset.preferences.theme);

    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => {
      if (dataset.preferences.theme === "system") {
        apply("system");
      }
    };
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, [dataset.preferences.theme]);

  const refreshPendingCount = useCallback(async (uid: string) => {
    const items = await getSyncOutbox(uid);
    setPendingSyncCount(items.length);
  }, []);

  const syncWithSupabase = useCallback(
    async (uid: string, currentLocal: FitplanDataset) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase || !navigator.onLine) {
        setSyncStatus("offline");
        return;
      }
      setSyncStatus("syncing");
      try {
        await flushOutboxToSupabase(supabase, uid);

        // Fetch remote rows in parallel and merge by updatedAt
        const [
          profileRes,
          goalsRes,
          prefsRes,
          mealsRes,
          mealItemsRes,
          sessionsRes,
          setsRes,
          weightsRes,
          measRes,
          waterRes,
          sleepRes,
          stepsRes,
          foodsRes,
          presetsRes,
          photosRes,
          habitsRes,
          habitLogsRes,
          workoutDaysRes,
          workoutExercisesRes,
          mealPlansRes,
        ] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
          supabase.from("fitness_goals").select("*").eq("user_id", uid).maybeSingle(),
          supabase.from("user_preferences").select("*").eq("user_id", uid).maybeSingle(),
          supabase.from("meals").select("*").eq("user_id", uid),
          supabase.from("meal_items").select("*").eq("user_id", uid),
          supabase.from("workout_sessions").select("*").eq("user_id", uid),
          supabase.from("workout_sets").select("*").eq("user_id", uid),
          supabase.from("weight_logs").select("*").eq("user_id", uid),
          supabase.from("body_measurements").select("*").eq("user_id", uid),
          supabase.from("water_logs").select("*").eq("user_id", uid),
          supabase.from("sleep_logs").select("*").eq("user_id", uid),
          supabase.from("step_logs").select("*").eq("user_id", uid),
          supabase.from("custom_foods").select("*").eq("user_id", uid),
          supabase.from("meal_presets").select("*").eq("user_id", uid),
          supabase.from("progress_photos").select("*").eq("user_id", uid),
          supabase.from("habits").select("*").eq("user_id", uid),
          supabase.from("habit_logs").select("*").eq("user_id", uid),
          supabase.from("workout_days").select("*").eq("user_id", uid),
          supabase
            .from("workout_exercises")
            .select("*")
            .eq("user_id", uid)
            .order("sort_order", { ascending: true }),
          supabase
            .from("meal_plans")
            .select("*")
            .eq("user_id", uid)
            .eq("is_active", true)
            .maybeSingle(),
        ]);

        const next = structuredClone(currentLocal);

        if (profileRes.data) {
          const r = profileRes.data;
          if (Date.parse(r.updated_at) > Date.parse(next.profile.updatedAt)) {
            next.profile = {
              id: uid,
              email: r.email ?? next.profile.email,
              fullName: r.full_name || next.profile.fullName,
              age: r.age ?? next.profile.age,
              sex: r.sex ?? next.profile.sex,
              heightCm: Number(r.height_cm ?? next.profile.heightCm),
              startingWeightKg: Number(
                r.starting_weight_kg ?? next.profile.startingWeightKg
              ),
              currentWeightKg: Number(
                r.current_weight_kg ?? next.profile.currentWeightKg
              ),
              onboardingCompleted: Boolean(r.onboarding_completed),
              timezone: r.timezone ?? next.profile.timezone,
              updatedAt: r.updated_at,
            };
          }
        }

        if (goalsRes.data) {
          const g = goalsRes.data;
          if (Date.parse(g.updated_at) > Date.parse(next.goals.updatedAt)) {
            next.goals = {
              objective: g.objective,
              experience: g.experience,
              activityLevel: g.activity_level,
              targetWeightKg: Number(g.target_weight_kg),
              gymDaysPerWeek: g.gym_days_per_week,
              availableDays: g.available_days ?? next.goals.availableDays,
              programWeeks: g.program_weeks,
              dailyCalories: g.daily_calories,
              dailyProteinG: g.daily_protein_g,
              dailyCarbsG: g.daily_carbs_g,
              dailyFatG: g.daily_fat_g,
              dailyWaterMl: g.daily_water_ml,
              sleepTargetHours: Number(g.sleep_target_hours),
              dailyStepsTarget: g.daily_steps_target,
              manualMacroOverride: Boolean(g.manual_macro_override),
              updatedAt: g.updated_at,
            };
          }
        }

        if (prefsRes.data) {
          const p = prefsRes.data;
          if (
            Date.parse(p.updated_at) > Date.parse(next.preferences.updatedAt)
          ) {
            next.preferences = {
              ...next.preferences,
              theme: p.theme,
              weightUnit: p.weight_unit,
              lengthUnit: p.length_unit,
              volumeUnit: p.volume_unit,
              mealScheduleType: p.meal_schedule_type,
              preferredWorkoutTime: p.preferred_workout_time,
              mealTimes: Array.isArray(p.meal_times)
                ? p.meal_times
                : next.preferences.mealTimes,
              bedTime: p.bed_time,
              wakeTime: p.wake_time,
              dietaryPreferences: p.dietary_preferences ?? [],
              notificationSettings:
                p.notification_settings ??
                next.preferences.notificationSettings,
              updatedAt: p.updated_at,
            };
          }
        }

        if (mealsRes.data) {
          const itemsByMeal = new Map<string, MealEntry["items"]>();
          for (const mi of mealItemsRes.data ?? []) {
            const arr = itemsByMeal.get(mi.meal_id) ?? [];
            arr.push({
              id: mi.id,
              foodId: mi.food_id ?? undefined,
              foodName: mi.food_name,
              quantity: Number(mi.quantity),
              unit: mi.unit,
              gramsEquivalent: Number(mi.grams_equivalent),
              calories: mi.calories != null ? Number(mi.calories) : null,
              proteinG: mi.protein_g != null ? Number(mi.protein_g) : null,
              carbsG: mi.carbs_g != null ? Number(mi.carbs_g) : null,
              fatG: mi.fat_g != null ? Number(mi.fat_g) : null,
              fiberG: mi.fiber_g != null ? Number(mi.fiber_g) : null,
            });
            itemsByMeal.set(mi.meal_id, arr);
          }

          const remoteMeals: MealEntry[] = mealsRes.data.map((m) => ({
            id: m.id,
            name: m.name,
            category: m.category,
            date: m.logged_date,
            time: m.logged_time,
            items: itemsByMeal.get(m.id) ?? [],
            totalCalories: m.total_calories != null ? Number(m.total_calories) : null,
            totalProteinG: m.total_protein_g != null ? Number(m.total_protein_g) : null,
            totalCarbsG: m.total_carbs_g != null ? Number(m.total_carbs_g) : null,
            totalFatG: m.total_fat_g != null ? Number(m.total_fat_g) : null,
            totalFiberG: m.total_fiber_g != null ? Number(m.total_fiber_g) : null,
            notes: m.notes ?? "",
            updatedAt: m.updated_at,
          }));
          next.meals = mergeByIdAndUpdatedAt(next.meals, remoteMeals);
        }

        if (workoutDaysRes.data && workoutDaysRes.data.length > 0) {
          const exByDay = new Map<string, WorkoutDayRoutine["exercises"]>();
          for (const ex of workoutExercisesRes.data ?? []) {
            const arr = exByDay.get(ex.workout_day_id) ?? [];
            arr.push({
              id: ex.id,
              exerciseId: ex.exercise_id ?? undefined,
              name: ex.exercise_name,
              targetSets: ex.target_sets,
              targetReps: ex.target_reps,
              restSeconds: ex.rest_seconds,
              notes: ex.notes ?? undefined,
            });
            exByDay.set(ex.workout_day_id, arr);
          }
          next.workoutProgram = [...workoutDaysRes.data]
            .sort((a, b) => a.day_index - b.day_index)
            .map((d) => ({
              id: d.id,
              dayIndex: d.day_index,
              shortLabel: d.short_label,
              dayName: d.day_name,
              title: d.title,
              focus: d.focus,
              estimatedDuration: d.estimated_duration,
              isRestDay: Boolean(d.is_rest_day),
              exercises: exByDay.get(d.id) ?? [],
            }));
        }

        if (sessionsRes.data) {
          const setsBySession = new Map<string, WorkoutSession["sets"]>();
          for (const st of setsRes.data ?? []) {
            const arr = setsBySession.get(st.session_id) ?? [];
            arr.push({
              id: st.id,
              exerciseId: st.exercise_id ?? undefined,
              exerciseName: st.exercise_name,
              setNumber: st.set_number,
              setType: st.set_type,
              reps: st.reps,
              weightKg: st.weight_kg != null ? Number(st.weight_kg) : null,
              durationSeconds: st.duration_seconds,
              completed: Boolean(st.completed),
              notes: st.notes ?? undefined,
            });
            setsBySession.set(st.session_id, arr);
          }

          const remoteSessions: WorkoutSession[] = sessionsRes.data.map((w) => ({
            id: w.id,
            workoutDayId: w.workout_day_id ?? undefined,
            name: w.name,
            date: w.session_date,
            time: w.session_time,
            durationMinutes:
              w.duration_minutes != null ? Number(w.duration_minutes) : null,
            status: w.status,
            sets: setsBySession.get(w.id) ?? [],
            totalVolumeKg: Number(w.total_volume_kg ?? 0),
            notes: w.notes ?? "",
            startedAt: w.started_at ?? undefined,
            completedAt: w.completed_at ?? undefined,
            updatedAt: w.updated_at,
          }));
          next.workoutSessions = mergeByIdAndUpdatedAt(
            next.workoutSessions,
            remoteSessions
          );
        }

        if (weightsRes.data) {
          next.weightLogs = mergeByIdAndUpdatedAt(
            next.weightLogs,
            weightsRes.data.map((w) => ({
              id: w.id,
              date: w.logged_date,
              weightKg: Number(w.weight_kg),
              notes: w.notes ?? undefined,
              updatedAt: w.updated_at,
            }))
          );
        }

        if (measRes.data) {
          next.bodyMeasurements = mergeByIdAndUpdatedAt(
            next.bodyMeasurements,
            measRes.data.map((m) => ({
              id: m.id,
              date: m.logged_date,
              waistCm: m.waist_cm != null ? Number(m.waist_cm) : null,
              chestCm: m.chest_cm != null ? Number(m.chest_cm) : null,
              armCm: m.arm_cm != null ? Number(m.arm_cm) : null,
              shouldersCm: m.shoulders_cm != null ? Number(m.shoulders_cm) : null,
              hipsCm: m.hips_cm != null ? Number(m.hips_cm) : null,
              thighCm: m.thigh_cm != null ? Number(m.thigh_cm) : null,
              bodyFatPct: m.body_fat_pct != null ? Number(m.body_fat_pct) : null,
              notes: m.notes ?? undefined,
              updatedAt: m.updated_at,
            }))
          );
        }

        if (waterRes.data) {
          next.waterLogs = mergeByIdAndUpdatedAt(
            next.waterLogs,
            waterRes.data.map((w) => ({
              id: w.id,
              date: w.logged_date,
              amountMl: w.amount_ml,
              time: w.logged_time ?? "12:00",
              updatedAt: w.updated_at,
            }))
          );
        }

        if (sleepRes.data) {
          next.sleepLogs = mergeByIdAndUpdatedAt(
            next.sleepLogs,
            sleepRes.data.map((s) => ({
              id: s.id,
              date: s.logged_date,
              bedTime: s.bed_time ?? next.preferences.bedTime,
              wakeTime: s.wake_time ?? next.preferences.wakeTime,
              durationHours: Number(s.duration_hours),
              quality: s.quality ?? null,
              notes: s.notes ?? undefined,
              updatedAt: s.updated_at,
            }))
          );
        }

        if (stepsRes.data) {
          next.stepLogs = mergeByIdAndUpdatedAt(
            next.stepLogs,
            stepsRes.data.map((s) => ({
              id: s.id,
              date: s.logged_date,
              steps: s.steps,
              isRecoveryDay: Boolean(s.is_recovery_day),
              updatedAt: s.updated_at,
            }))
          );
        }

        if (foodsRes.data) {
          next.customFoods = mergeByIdAndUpdatedAt(
            next.customFoods,
            foodsRes.data.map((f) => ({
              id: f.id,
              name: f.name,
              category: f.category,
              isEthiopian: Boolean(f.is_ethiopian),
              isCustom: true,
              prepState: f.prep_state,
              unitBasis: f.unit_basis,
              servingLabel: f.serving_label,
              servingGrams: Number(f.serving_grams),
              caloriesPer100: Number(f.calories_per_100),
              proteinPer100: Number(f.protein_per_100),
              carbsPer100: Number(f.carbs_per_100),
              fatPer100: Number(f.fat_per_100),
              fiberPer100:
                f.fiber_per_100 != null ? Number(f.fiber_per_100) : null,
              isEstimate: Boolean(f.is_estimate),
              notes: f.notes ?? undefined,
              updatedAt: f.updated_at,
            }))
          );
        }

        if (presetsRes.data) {
          next.mealPresets = mergeByIdAndUpdatedAt(
            next.mealPresets,
            presetsRes.data.map((p) => ({
              id: p.id,
              name: p.name,
              category: p.category,
              items: Array.isArray(p.items) ? p.items : [],
              calories: p.calories != null ? Number(p.calories) : null,
              proteinG: p.protein_g != null ? Number(p.protein_g) : null,
              carbsG: p.carbs_g != null ? Number(p.carbs_g) : null,
              fatG: p.fat_g != null ? Number(p.fat_g) : null,
              fiberG: p.fiber_g != null ? Number(p.fiber_g) : null,
              notes: p.notes ?? "",
              updatedAt: p.updated_at,
            }))
          );
        }

        if (photosRes.data && photosRes.data.length > 0) {
          const signedPhotos: ProgressPhoto[] = await Promise.all(
            photosRes.data.map(async (p) => ({
              id: p.id,
              date: p.photo_date,
              angle: p.angle,
              storagePath: p.storage_path,
              dataUrl:
                (await getSignedProgressPhotoUrl(supabase, p.storage_path)) ??
                undefined,
              notes: p.notes ?? undefined,
              updatedAt: p.updated_at,
            }))
          );
          next.progressPhotos = mergeByIdAndUpdatedAt(
            next.progressPhotos,
            signedPhotos
          );
        }

        if (habitsRes.data && habitsRes.data.length > 0) {
          next.habits = habitsRes.data.map((h) => ({
            id: h.id,
            title: h.title,
            sortOrder: h.sort_order,
            isActive: Boolean(h.is_active),
          }));
        }

        if (mealPlansRes.data && Array.isArray(mealPlansRes.data.weekly_plan)) {
          next.mealPlanSlots = mealPlansRes.data.weekly_plan as PlannedMealSlot[];
        }

        if (habitLogsRes.data) {
          next.habitLogs = mergeByIdAndUpdatedAt(
            next.habitLogs,
            habitLogsRes.data.map((hl) => ({
              id: hl.id,
              habitId: hl.habit_id,
              date: hl.logged_date,
              completed: Boolean(hl.completed),
              updatedAt: hl.created_at,
            }))
          );
        }

        // Seed remote starter entities on first cloud sync (habits + owner's FITPLAN V4 plan)
        const initialSeedEvents: Array<{
          entity: string;
          operation: "upsert";
          recordId: string;
          payload: unknown;
        }> = [];
        if (habitsRes.data && habitsRes.data.length === 0 && next.habits.length > 0) {
          for (const h of next.habits) {
            initialSeedEvents.push({
              entity: "habit",
              operation: "upsert",
              recordId: h.id,
              payload: h,
            });
          }
        }
        if (
          isOwnerEmail(next.profile.email) &&
          (!workoutDaysRes.data || workoutDaysRes.data.length === 0)
        ) {
          next.profile.onboardingCompleted = true;
          next.workoutProgram =
            next.workoutProgram.length > 0
              ? next.workoutProgram
              : structuredClone(DEFAULT_V4_WORKOUT_PROGRAM);
          next.mealPlanSlots =
            next.mealPlanSlots.length > 0
              ? next.mealPlanSlots
              : V4_TWO_MEAL_SHAKE_SLOTS;
          initialSeedEvents.push(
            {
              entity: "profile",
              operation: "upsert",
              recordId: uid,
              payload: next.profile,
            },
            {
              entity: "goals",
              operation: "upsert",
              recordId: uid,
              payload: next.goals,
            },
            {
              entity: "preferences",
              operation: "upsert",
              recordId: uid,
              payload: next.preferences,
            },
            {
              entity: "workout_program",
              operation: "upsert",
              recordId: uid,
              payload: next.workoutProgram,
            },
            {
              entity: "meal_plan",
              operation: "upsert",
              recordId: uid,
              payload: {
                title: "FITPLAN V4 Meal Plan",
                scheduleType: next.preferences.mealScheduleType,
                slots: next.mealPlanSlots,
              },
            }
          );
        }
        if (initialSeedEvents.length > 0) {
          await Promise.all(
            initialSeedEvents.map((ev) => enqueueSyncItem(uid, ev))
          );
          await flushOutboxToSupabase(supabase, uid);
        }

        next.lastSyncedAt = new Date().toISOString();
        datasetRef.current = next;
        setDataset(next);
        await saveOfflineDataset(uid, next);
        await refreshPendingCount(uid);
        setSyncStatus("synced");
      } catch {
        setSyncStatus("error");
      }
    },
    [refreshPendingCount]
  );

  // Initialize user session + IndexedDB + Supabase sync with strict per-account isolation
  useEffect(() => {
    let mounted = true;
    const supabase = getSupabaseBrowserClient();

    async function loadUserPartition(
      uid: string,
      email: string,
      isLocal: boolean,
      fullName = ""
    ): Promise<FitplanDataset> {
      activeUserIdRef.current = uid;
      setUser({ id: uid, email, isLocalMode: isLocal });

      const cached = await loadOfflineDataset(uid);
      const initial =
        cached ??
        (uid === "local-user"
          ? createInitialDataset("local-user", "")
          : createStarterDatasetForUser(uid, email, fullName));
      if (email && !initial.profile.email) initial.profile.email = email;

      // Only migrate legacy V4 localStorage (`fitplan-v1`) into the unauthenticated local-user store
      if (!cached && uid === "local-user" && typeof localStorage !== "undefined") {
        try {
          const legacyRaw = localStorage.getItem("fitplan-v1");
          if (legacyRaw) {
            const parsed = JSON.parse(legacyRaw);
            const migrated = parseAndImportBackup(parsed, initial);
            datasetRef.current = migrated;
            if (mounted) setDataset(migrated);
            await saveOfflineDataset(uid, migrated);
            const savedW = await loadActiveWorkoutOffline(uid);
            if (mounted) setActiveWorkout(savedW);
            await refreshPendingCount(uid);
            return migrated;
          }
        } catch {
          // Ignore malformed legacy storage
        }
      }

      datasetRef.current = initial;
      if (mounted) setDataset(initial);
      if (!cached) {
        await saveOfflineDataset(uid, initial);
      }

      const savedWorkout = await loadActiveWorkoutOffline(uid);
      if (mounted) {
        setActiveWorkout(savedWorkout ?? null);
      }

      await refreshPendingCount(uid);
      return initial;
    }

    async function bootstrap() {
      let uid = "local-user";
      let email = "";
      let authFullName = "";
      let isLocal = !supabaseConfigured;

      if (supabase) {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();
        if (authUser) {
          uid = authUser.id;
          email = authUser.email ?? "";
          authFullName =
            typeof authUser.user_metadata?.full_name === "string"
              ? authUser.user_metadata.full_name
              : "";
          isLocal = false;
        }
      }

      if (!mounted) return;
      const loaded = await loadUserPartition(uid, email, isLocal, authFullName);
      if (mounted) setReady(true);

      if (supabase && !isLocal && navigator.onLine) {
        await syncWithSupabase(uid, loaded);
      } else if (!navigator.onLine) {
        setSyncStatus("offline");
      }
    }

    bootstrap();

    const handleOnline = () => {
      setIsOnline(true);
      const uid = activeUserIdRef.current;
      if (supabase && uid !== "local-user") {
        syncWithSupabase(uid, datasetRef.current);
      } else {
        setSyncStatus("idle");
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus("offline");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const authSub = supabase?.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      if (session?.user) {
        if (session.user.id !== activeUserIdRef.current) {
          const authFullName =
            typeof session.user.user_metadata?.full_name === "string"
              ? session.user.user_metadata.full_name
              : "";
          const loaded = await loadUserPartition(
            session.user.id,
            session.user.email ?? "",
            false,
            authFullName
          );
          if (navigator.onLine) {
            await syncWithSupabase(session.user.id, loaded);
          }
        }
      } else if (event === "SIGNED_OUT") {
        await loadUserPartition("local-user", "", true);
      }
    });

    return () => {
      mounted = false;
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      authSub?.data.subscription.unsubscribe();
    };
  }, [supabaseConfigured, refreshPendingCount, syncWithSupabase]);

  // Persist dataset and enqueue sync operation cleanly
  const commitDataset = useCallback(
    async (
      updater: (prev: FitplanDataset) => FitplanDataset,
      syncEvents?: Array<{
        entity: string;
        operation: "upsert" | "delete";
        recordId: string;
        payload: unknown;
      }>
    ) => {
      const uid = activeUserIdRef.current;
      const next = updater(datasetRef.current);
      datasetRef.current = next;
      setDataset(next);
      await saveOfflineDataset(uid, next);
      if (syncEvents && syncEvents.length > 0 && uid !== "local-user") {
        Promise.all(
          syncEvents.map((ev) => enqueueSyncItem(uid, ev))
        ).then(async () => {
          await refreshPendingCount(uid);
          const supabase = getSupabaseBrowserClient();
          if (supabase && navigator.onLine) {
            setSyncStatus("syncing");
            const res = await flushOutboxToSupabase(supabase, uid);
            await refreshPendingCount(uid);
            setSyncStatus(res.remaining === 0 ? "synced" : "error");
          } else {
            setSyncStatus("offline");
          }
        });
      }
    },
    [refreshPendingCount]
  );

  const setTheme = useCallback(
    (theme: ThemePreference) => {
      const now = new Date().toISOString();
      commitDataset(
        (prev) => ({
          ...prev,
          preferences: { ...prev.preferences, theme, updatedAt: now },
        }),
        [
          {
            entity: "preferences",
            operation: "upsert",
            recordId: activeUserIdRef.current,
            payload: { ...dataset.preferences, theme, updatedAt: now },
          },
        ]
      );
    },
    [commitDataset, dataset.preferences]
  );

  const updateProfileAndGoals = useCallback(
    (
      profile?: Partial<UserProfile>,
      goals?: Partial<FitnessGoals>,
      preferences?: Partial<UserPreferences>
    ) => {
      const now = new Date().toISOString();
      const uid = activeUserIdRef.current;
      const syncEvents: Array<{
        entity: string;
        operation: "upsert" | "delete";
        recordId: string;
        payload: unknown;
      }> = [];

      commitDataset((prev) => {
        const nextProfile = profile
          ? { ...prev.profile, ...profile, updatedAt: now }
          : prev.profile;
        const nextGoals = goals
          ? { ...prev.goals, ...goals, updatedAt: now }
          : prev.goals;
        const nextPrefs = preferences
          ? { ...prev.preferences, ...preferences, updatedAt: now }
          : prev.preferences;

        if (profile) {
          syncEvents.push({
            entity: "profile",
            operation: "upsert",
            recordId: uid,
            payload: nextProfile,
          });
        }
        if (goals) {
          syncEvents.push({
            entity: "goals",
            operation: "upsert",
            recordId: uid,
            payload: nextGoals,
          });
        }
        if (preferences) {
          syncEvents.push({
            entity: "preferences",
            operation: "upsert",
            recordId: uid,
            payload: nextPrefs,
          });
        }

        return {
          ...prev,
          profile: nextProfile,
          goals: nextGoals,
          preferences: nextPrefs,
        };
      }, syncEvents);
    },
    [commitDataset]
  );

  const importV4DefaultProgram = useCallback(() => {
    const uid = activeUserIdRef.current;
    const defProfile = createV4DefaultProfile(uid, user?.email ?? "");
    const defGoals = createV4DefaultGoals();
    const defPrefs = createV4DefaultPreferences();
    updateProfileAndGoals(
      {
        ...defProfile,
        onboardingCompleted: true,
      },
      defGoals,
      defPrefs
    );
    showToast("FITPLAN V4 16-week program & targets loaded");
  }, [updateProfileAndGoals, user?.email, showToast]);

  const upsertMeal = useCallback(
    (mealInput: Omit<MealEntry, "updatedAt">) => {
      const now = new Date().toISOString();
      const meal: MealEntry = { ...mealInput, updatedAt: now };
      commitDataset(
        (prev) => {
          const exists = prev.meals.some((m) => m.id === meal.id);
          return {
            ...prev,
            meals: exists
              ? prev.meals.map((m) => (m.id === meal.id ? meal : m))
              : [...prev.meals, meal],
          };
        },
        [
          {
            entity: "meal",
            operation: "upsert",
            recordId: meal.id,
            payload: meal,
          },
        ]
      );
      showToast("Meal saved");
    },
    [commitDataset, showToast]
  );

  const deleteMeal = useCallback(
    (id: string) => {
      commitDataset(
        (prev) => ({
          ...prev,
          meals: prev.meals.filter((m) => m.id !== id),
        }),
        [{ entity: "meal", operation: "delete", recordId: id, payload: null }]
      );
      showToast("Meal deleted", "info");
    },
    [commitDataset, showToast]
  );

  const duplicateMeal = useCallback(
    (id: string, targetDate?: string) => {
      const found = dataset.meals.find((m) => m.id === id);
      if (!found) return;
      const copy: MealEntry = {
        ...structuredClone(found),
        id: createUid("meal"),
        date: targetDate ?? selectedDate,
        time: getLocalTimeHHMM(),
        updatedAt: new Date().toISOString(),
      };
      upsertMeal(copy);
    },
    [dataset.meals, selectedDate, upsertMeal]
  );

  const saveMealPreset = useCallback(
    (presetInput: Omit<MealPreset, "updatedAt">) => {
      const preset: MealPreset = {
        ...presetInput,
        updatedAt: new Date().toISOString(),
      };
      commitDataset(
        (prev) => ({
          ...prev,
          mealPresets: [
            ...prev.mealPresets.filter(
              (p) =>
                p.id !== preset.id &&
                p.name.toLowerCase() !== preset.name.toLowerCase()
            ),
            preset,
          ],
        }),
        [
          {
            entity: "meal_preset",
            operation: "upsert",
            recordId: preset.id,
            payload: preset,
          },
        ]
      );
      showToast("Meal preset saved");
    },
    [commitDataset, showToast]
  );

  const deleteMealPreset = useCallback(
    (id: string) => {
      commitDataset(
        (prev) => ({
          ...prev,
          mealPresets: prev.mealPresets.filter((p) => p.id !== id),
        }),
        [
          {
            entity: "meal_preset",
            operation: "delete",
            recordId: id,
            payload: null,
          },
        ]
      );
    },
    [commitDataset]
  );

  const upsertCustomFood = useCallback(
    (food: FoodItem) => {
      const nextFood: FoodItem = {
        ...food,
        isCustom: true,
        updatedAt: new Date().toISOString(),
      };
      commitDataset(
        (prev) => ({
          ...prev,
          customFoods: [
            ...prev.customFoods.filter((f) => f.id !== nextFood.id),
            nextFood,
          ],
        }),
        [
          {
            entity: "custom_food",
            operation: "upsert",
            recordId: nextFood.id,
            payload: nextFood,
          },
        ]
      );
      showToast("Custom food saved");
    },
    [commitDataset, showToast]
  );

  const deleteCustomFood = useCallback(
    (id: string) => {
      commitDataset(
        (prev) => ({
          ...prev,
          customFoods: prev.customFoods.filter((f) => f.id !== id),
        }),
        [
          {
            entity: "custom_food",
            operation: "delete",
            recordId: id,
            payload: null,
          },
        ]
      );
    },
    [commitDataset]
  );

  const updateMealPlanSlots = useCallback(
    (
      slots: PlannedMealSlot[],
      scheduleType?: UserPreferences["mealScheduleType"],
      quiet = false
    ) => {
      const uid = activeUserIdRef.current;
      const now = new Date().toISOString();
      const effectiveSchedule =
        scheduleType ?? datasetRef.current.preferences.mealScheduleType;
      commitDataset(
        (prev) => ({
          ...prev,
          mealPlanSlots: slots,
          preferences: scheduleType
            ? { ...prev.preferences, mealScheduleType: scheduleType, updatedAt: now }
            : prev.preferences,
        }),
        uid !== "local-user"
          ? [
              {
                entity: "meal_plan",
                operation: "upsert",
                recordId: uid,
                payload: {
                  title: isOwnerEmail(datasetRef.current.profile.email)
                    ? "FITPLAN V4 Meal Plan"
                    : "Personal Meal Plan",
                  scheduleType: effectiveSchedule,
                  slots,
                },
              },
            ]
          : undefined
      );
      if (!quiet) showToast("Meal plan updated");
    },
    [commitDataset, showToast]
  );

  const saveWorkoutProgram = useCallback(
    (program: WorkoutDayRoutine[], quiet = false) => {
      const uid = activeUserIdRef.current;
      commitDataset(
        (prev) => ({
          ...prev,
          workoutProgram: program,
        }),
        uid !== "local-user"
          ? [
              {
                entity: "workout_program",
                operation: "upsert",
                recordId: uid,
                payload: program,
              },
            ]
          : undefined
      );
      if (!quiet) showToast("Workout routine saved");
    },
    [commitDataset, showToast]
  );

  const upsertWorkoutSession = useCallback(
    async (
      sessionInput: Omit<WorkoutSession, "updatedAt" | "totalVolumeKg">
    ) => {
      const now = new Date().toISOString();
      const base: WorkoutSession = {
        ...sessionInput,
        totalVolumeKg: 0,
        updatedAt: now,
      };
      base.totalVolumeKg = calculateSessionVolumeKg(base);

      await commitDataset(
        (prev) => {
          const exists = prev.workoutSessions.some((w) => w.id === base.id);
          return {
            ...prev,
            workoutSessions: exists
              ? prev.workoutSessions.map((w) => (w.id === base.id ? base : w))
              : [...prev.workoutSessions, base],
          };
        },
        [
          {
            entity: "workout_session",
            operation: "upsert",
            recordId: base.id,
            payload: base,
          },
        ]
      );
      showToast("Workout logged");
    },
    [commitDataset, showToast]
  );

  const deleteWorkoutSession = useCallback(
    (id: string) => {
      commitDataset(
        (prev) => ({
          ...prev,
          workoutSessions: prev.workoutSessions.filter((w) => w.id !== id),
        }),
        [
          {
            entity: "workout_session",
            operation: "delete",
            recordId: id,
            payload: null,
          },
        ]
      );
      showToast("Workout deleted", "info");
    },
    [commitDataset, showToast]
  );

  const duplicateWorkoutSession = useCallback(
    (id: string, targetDate?: string) => {
      const found = dataset.workoutSessions.find((w) => w.id === id);
      if (!found) return;
      upsertWorkoutSession({
        ...structuredClone(found),
        id: createUid("wk"),
        date: targetDate ?? selectedDate,
        time: getLocalTimeHHMM(),
        sets: found.sets.map((s) => ({ ...s, id: createUid("set") })),
      });
    },
    [dataset.workoutSessions, selectedDate, upsertWorkoutSession]
  );

  // Active workout persistence
  const persistActiveWorkout = useCallback(
    async (next: ActiveWorkoutState | null) => {
      setActiveWorkout(next);
      await saveActiveWorkoutOffline(activeUserIdRef.current, next);
    },
    []
  );

  const startActiveWorkout = useCallback(
    (dayRoutine?: WorkoutDayRoutine) => {
      const nowMs = Date.now();
      const todayKey = getLocalDateKey();
      const sessions = datasetRef.current.workoutSessions;
      const exercises = (dayRoutine?.exercises ?? []).map((ex) => {
        const prev = getPreviousExerciseSets(sessions, ex.name, todayKey);
        return {
          id: createUid("aex"),
          exerciseId: ex.exerciseId,
          name: ex.name,
          targetReps: ex.targetReps,
          restSeconds: ex.restSeconds || 90,
          notes: ex.notes ?? "",
          sets: Array.from({ length: Math.max(1, ex.targetSets) }, (_, i) => {
            const prevSet = prev?.sets[i] ?? prev?.sets.at(-1);
            const parsedReps = Number.parseInt(ex.targetReps, 10);
            return {
              id: createUid("aset"),
              exerciseId: ex.exerciseId,
              exerciseName: ex.name,
              setNumber: i + 1,
              setType: prevSet?.setType ?? ("working" as const),
              reps:
                prevSet?.reps ??
                (Number.isFinite(parsedReps) ? parsedReps : null),
              weightKg: prevSet?.weightKg ?? null,
              completed: false,
            };
          }),
        };
      });

      persistActiveWorkout({
        sessionId: createUid("wk"),
        workoutDayId: dayRoutine?.id,
        name: dayRoutine ? dayRoutine.title : "Custom Workout Session",
        date: todayKey,
        startedAtMs: nowMs,
        accumulatedActiveMs: 0,
        isPaused: false,
        lastResumedAtMs: nowMs,
        exercises,
        restTimer: {
          durationSec: 90,
          deadlineMs: null,
          remainingSec: 90,
        },
      });
    },
    [persistActiveWorkout]
  );

  const togglePauseActiveWorkout = useCallback(() => {
    setActiveWorkout((prev) => {
      if (!prev) return null;
      const nowMs = Date.now();
      const next: ActiveWorkoutState = prev.isPaused
        ? {
            ...prev,
            isPaused: false,
            lastResumedAtMs: nowMs,
          }
        : {
            ...prev,
            isPaused: true,
            accumulatedActiveMs:
              prev.accumulatedActiveMs +
              (prev.lastResumedAtMs ? nowMs - prev.lastResumedAtMs : 0),
            lastResumedAtMs: null,
          };
      saveActiveWorkoutOffline(activeUserIdRef.current, next);
      return next;
    });
  }, []);

  const updateActiveWorkout = useCallback(
    (updater: (prev: ActiveWorkoutState) => ActiveWorkoutState) => {
      setActiveWorkout((prev) => {
        if (!prev) return null;
        const next = updater(prev);
        saveActiveWorkoutOffline(activeUserIdRef.current, next);
        return next;
      });
    },
    []
  );

  const startRestTimer = useCallback((seconds: number) => {
    setActiveWorkout((prev) => {
      if (!prev) return null;
      const next: ActiveWorkoutState = {
        ...prev,
        restTimer: {
          durationSec: seconds,
          deadlineMs: Date.now() + seconds * 1000,
          remainingSec: seconds,
        },
      };
      saveActiveWorkoutOffline(activeUserIdRef.current, next);
      return next;
    });
  }, []);

  const pauseRestTimer = useCallback(() => {
    setActiveWorkout((prev) => {
      if (!prev) return null;
      const rem = prev.restTimer.deadlineMs
        ? Math.max(0, Math.ceil((prev.restTimer.deadlineMs - Date.now()) / 1000))
        : prev.restTimer.remainingSec;
      const next: ActiveWorkoutState = {
        ...prev,
        restTimer: {
          ...prev.restTimer,
          deadlineMs: null,
          remainingSec: rem,
        },
      };
      saveActiveWorkoutOffline(activeUserIdRef.current, next);
      return next;
    });
  }, []);

  const resetRestTimer = useCallback(() => {
    setActiveWorkout((prev) => {
      if (!prev) return null;
      const next: ActiveWorkoutState = {
        ...prev,
        restTimer: {
          ...prev.restTimer,
          deadlineMs: null,
          remainingSec: prev.restTimer.durationSec,
        },
      };
      saveActiveWorkoutOffline(activeUserIdRef.current, next);
      return next;
    });
  }, []);

  const finishActiveWorkout = useCallback(
    async (notes = ""): Promise<WorkoutSession | null> => {
      if (!activeWorkout) return null;
      const nowMs = Date.now();
      const totalMs =
        activeWorkout.accumulatedActiveMs +
        (!activeWorkout.isPaused && activeWorkout.lastResumedAtMs
          ? nowMs - activeWorkout.lastResumedAtMs
          : 0);
      const durationMinutes = Math.max(1, Math.round(totalMs / 60000));

      const flatSets = activeWorkout.exercises.flatMap((ex) =>
        ex.sets
          .filter((s) => s.completed || s.weightKg != null || s.reps != null)
          .map((s) => ({
            ...s,
            exerciseId: ex.exerciseId,
            exerciseName: ex.name,
            completed: true,
          }))
      );

      const session: WorkoutSession = {
        id: activeWorkout.sessionId,
        workoutDayId: activeWorkout.workoutDayId,
        name: activeWorkout.name,
        date: activeWorkout.date,
        time: getLocalTimeHHMM(new Date(activeWorkout.startedAtMs)),
        durationMinutes,
        status: "completed",
        sets: flatSets,
        totalVolumeKg: 0,
        notes,
        startedAt: new Date(activeWorkout.startedAtMs).toISOString(),
        completedAt: new Date(nowMs).toISOString(),
        updatedAt: new Date(nowMs).toISOString(),
      };
      session.totalVolumeKg = calculateSessionVolumeKg(session);

      await upsertWorkoutSession(session);
      await persistActiveWorkout(null);
      return session;
    },
    [activeWorkout, persistActiveWorkout, upsertWorkoutSession]
  );

  const discardActiveWorkout = useCallback(() => {
    persistActiveWorkout(null);
    showToast("Active workout discarded", "info");
  }, [persistActiveWorkout, showToast]);

  const upsertWeightLog = useCallback(
    (weightKg: number, date: string, notes?: string) => {
      const now = new Date().toISOString();
      const existing = dataset.weightLogs.find((w) => w.date === date);
      const record = {
        id: existing?.id ?? createUid("wt"),
        date,
        weightKg,
        notes,
        updatedAt: now,
      };
      commitDataset(
        (prev) => {
          const updatedLogs = [
            ...prev.weightLogs.filter((w) => w.date !== date),
            record,
          ].sort((a, b) => a.date.localeCompare(b.date));
          const latestWeight =
            updatedLogs[updatedLogs.length - 1]?.weightKg ??
            prev.profile.currentWeightKg;
          return {
            ...prev,
            weightLogs: updatedLogs,
            profile: {
              ...prev.profile,
              currentWeightKg: latestWeight,
              updatedAt: now,
            },
          };
        },
        [
          {
            entity: "weight_log",
            operation: "upsert",
            recordId: record.id,
            payload: record,
          },
        ]
      );
      showToast("Weight saved");
    },
    [commitDataset, dataset.weightLogs, showToast]
  );

  const deleteWeightLog = useCallback(
    (id: string) => {
      commitDataset(
        (prev) => ({
          ...prev,
          weightLogs: prev.weightLogs.filter((w) => w.id !== id),
        }),
        [
          {
            entity: "weight_log",
            operation: "delete",
            recordId: id,
            payload: null,
          },
        ]
      );
      showToast("Weight entry removed", "info");
    },
    [commitDataset, showToast]
  );

  const upsertBodyMeasurement = useCallback(
    (
      logInput: Omit<BodyMeasurementLog, "id" | "updatedAt"> & { id?: string }
    ) => {
      const now = new Date().toISOString();
      const existing = dataset.bodyMeasurements.find(
        (m) => m.id === logInput.id || m.date === logInput.date
      );
      const record: BodyMeasurementLog = {
        ...logInput,
        id: existing?.id ?? logInput.id ?? createUid("bm"),
        updatedAt: now,
      };
      commitDataset(
        (prev) => ({
          ...prev,
          bodyMeasurements: [
            ...prev.bodyMeasurements.filter(
              (m) => m.id !== record.id && m.date !== record.date
            ),
            record,
          ].sort((a, b) => a.date.localeCompare(b.date)),
        }),
        [
          {
            entity: "body_measurement",
            operation: "upsert",
            recordId: record.id,
            payload: record,
          },
        ]
      );
      showToast("Measurements saved");
    },
    [commitDataset, dataset.bodyMeasurements, showToast]
  );

  const deleteBodyMeasurement = useCallback(
    (id: string) => {
      commitDataset(
        (prev) => ({
          ...prev,
          bodyMeasurements: prev.bodyMeasurements.filter((m) => m.id !== id),
        }),
        [
          {
            entity: "body_measurement",
            operation: "delete",
            recordId: id,
            payload: null,
          },
        ]
      );
      showToast("Measurement removed", "info");
    },
    [commitDataset, showToast]
  );

  const addProgressPhoto = useCallback(
    async (photoInput: Omit<ProgressPhoto, "id" | "updatedAt">) => {
      const now = new Date().toISOString();
      const existing = datasetRef.current.progressPhotos.find(
        (p) => p.date === photoInput.date && p.angle === photoInput.angle
      );
      const record: ProgressPhoto = {
        ...photoInput,
        id: existing?.id ?? createUid("photo"),
        updatedAt: now,
      };
      await commitDataset(
        (prev) => ({
          ...prev,
          progressPhotos: [
            ...prev.progressPhotos.filter(
              (p) => !(p.date === record.date && p.angle === record.angle)
            ),
            record,
          ],
        }),
        [
          {
            entity: "progress_photo",
            operation: "upsert",
            recordId: record.id,
            payload: record,
          },
        ]
      );
      showToast("Progress photo saved");
    },
    [commitDataset, showToast]
  );

  const deleteProgressPhoto = useCallback(
    (id: string) => {
      const target = dataset.progressPhotos.find((p) => p.id === id);
      commitDataset(
        (prev) => ({
          ...prev,
          progressPhotos: prev.progressPhotos.filter((p) => p.id !== id),
        }),
        [
          {
            entity: "progress_photo",
            operation: "delete",
            recordId: id,
            payload: { storagePath: target?.storagePath },
          },
        ]
      );
      showToast("Photo deleted", "info");
    },
    [commitDataset, dataset.progressPhotos, showToast]
  );

  const addWaterLog = useCallback(
    (amountMl: number, date: string, time?: string) => {
      const record = {
        id: createUid("water"),
        date,
        amountMl,
        time: time ?? getLocalTimeHHMM(),
        updatedAt: new Date().toISOString(),
      };
      commitDataset(
        (prev) => ({ ...prev, waterLogs: [...prev.waterLogs, record] }),
        [
          {
            entity: "water_log",
            operation: "upsert",
            recordId: record.id,
            payload: record,
          },
        ]
      );
      showToast(`+${amountMl} ml water added`);
    },
    [commitDataset, showToast]
  );

  const setDailyWaterTotal = useCallback(
    (amountMl: number, date: string) => {
      const existingForDate = dataset.waterLogs.filter((w) => w.date === date);
      const record = {
        id: createUid("water"),
        date,
        amountMl: Math.max(0, amountMl),
        time: getLocalTimeHHMM(),
        updatedAt: new Date().toISOString(),
      };
      const deletes = existingForDate.map((e) => ({
        entity: "water_log",
        operation: "delete" as const,
        recordId: e.id,
        payload: null,
      }));
      commitDataset(
        (prev) => ({
          ...prev,
          waterLogs: [
            ...prev.waterLogs.filter((w) => w.date !== date),
            ...(amountMl > 0 ? [record] : []),
          ],
        }),
        [
          ...deletes,
          ...(amountMl > 0
            ? [
                {
                  entity: "water_log",
                  operation: "upsert" as const,
                  recordId: record.id,
                  payload: record,
                },
              ]
            : []),
        ]
      );
      showToast("Water intake updated");
    },
    [commitDataset, dataset.waterLogs, showToast]
  );

  const deleteWaterLog = useCallback(
    (id: string) => {
      commitDataset(
        (prev) => ({
          ...prev,
          waterLogs: prev.waterLogs.filter((w) => w.id !== id),
        }),
        [
          {
            entity: "water_log",
            operation: "delete",
            recordId: id,
            payload: null,
          },
        ]
      );
    },
    [commitDataset]
  );

  const upsertSleepLog = useCallback(
    (logInput: Omit<SleepLog, "id" | "updatedAt"> & { id?: string }) => {
      const now = new Date().toISOString();
      const existing = dataset.sleepLogs.find(
        (s) => s.id === logInput.id || s.date === logInput.date
      );
      const record: SleepLog = {
        ...logInput,
        id: existing?.id ?? logInput.id ?? createUid("sleep"),
        updatedAt: now,
      };
      commitDataset(
        (prev) => ({
          ...prev,
          sleepLogs: [
            ...prev.sleepLogs.filter(
              (s) => s.id !== record.id && s.date !== record.date
            ),
            record,
          ],
        }),
        [
          {
            entity: "sleep_log",
            operation: "upsert",
            recordId: record.id,
            payload: record,
          },
        ]
      );
      showToast("Sleep logged");
    },
    [commitDataset, dataset.sleepLogs, showToast]
  );

  const deleteSleepLog = useCallback(
    (id: string) => {
      commitDataset(
        (prev) => ({
          ...prev,
          sleepLogs: prev.sleepLogs.filter((s) => s.id !== id),
        }),
        [
          {
            entity: "sleep_log",
            operation: "delete",
            recordId: id,
            payload: null,
          },
        ]
      );
    },
    [commitDataset]
  );

  const upsertStepLog = useCallback(
    (date: string, steps: number, isRecoveryDay = false) => {
      const existing = dataset.stepLogs.find((s) => s.date === date);
      const record = {
        id: existing?.id ?? createUid("steps"),
        date,
        steps: Math.max(0, Math.round(steps)),
        isRecoveryDay,
        updatedAt: new Date().toISOString(),
      };
      commitDataset(
        (prev) => ({
          ...prev,
          stepLogs: [
            ...prev.stepLogs.filter((s) => s.date !== date),
            record,
          ],
        }),
        [
          {
            entity: "step_log",
            operation: "upsert",
            recordId: record.id,
            payload: record,
          },
        ]
      );
      showToast("Steps saved");
    },
    [commitDataset, dataset.stepLogs, showToast]
  );

  const toggleHabitLog = useCallback(
    (habitId: string, date: string) => {
      const existing = dataset.habitLogs.find(
        (h) => h.habitId === habitId && h.date === date
      );
      const nextCompleted = existing ? !existing.completed : true;
      const record = {
        id: existing?.id ?? createUid("hl"),
        habitId,
        date,
        completed: nextCompleted,
        updatedAt: new Date().toISOString(),
      };
      commitDataset(
        (prev) => ({
          ...prev,
          habitLogs: [
            ...prev.habitLogs.filter(
              (h) => !(h.habitId === habitId && h.date === date)
            ),
            record,
          ],
        }),
        [
          {
            entity: "habit_log",
            operation: "upsert",
            recordId: record.id,
            payload: record,
          },
        ]
      );
    },
    [commitDataset, dataset.habitLogs]
  );

  const addCustomHabit = useCallback(
    (title: string) => {
      const clean = title.trim();
      if (!clean) return;
      const habit = {
        id: createUid("habit"),
        title: clean,
        sortOrder: dataset.habits.length + 1,
        isActive: true,
      };
      commitDataset(
        (prev) => ({ ...prev, habits: [...prev.habits, habit] }),
        [
          {
            entity: "habit",
            operation: "upsert",
            recordId: habit.id,
            payload: habit,
          },
        ]
      );
      showToast("Habit added");
    },
    [commitDataset, dataset.habits.length, showToast]
  );

  const deleteCustomHabit = useCallback(
    (id: string) => {
      commitDataset((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
        habitLogs: prev.habitLogs.filter((hl) => hl.habitId !== id),
      }));
    },
    [commitDataset]
  );

  const allFoods = useMemo(
    () => [...SYSTEM_FOODS, ...dataset.customFoods],
    [dataset.customFoods]
  );

  const allExercises = useMemo(
    () => [...SYSTEM_EXERCISES, ...dataset.customExercises],
    [dataset.customExercises]
  );

  const toggleShoppingItem = useCallback(
    (id: string) => {
      const target = dataset.shoppingItems.find((i) => i.id === id);
      if (!target) return;
      const updated = {
        ...target,
        purchased: !target.purchased,
        updatedAt: new Date().toISOString(),
      };
      commitDataset(
        (prev) => ({
          ...prev,
          shoppingItems: prev.shoppingItems.map((i) =>
            i.id === id ? updated : i
          ),
        }),
        [
          {
            entity: "shopping_item",
            operation: "upsert",
            recordId: id,
            payload: updated,
          },
        ]
      );
    },
    [commitDataset, dataset.shoppingItems]
  );

  const addShoppingItem = useCallback(
    (item: {
      name: string;
      quantity: string;
      category: string;
      estimatedPriceEtb?: number | null;
    }) => {
      const record: ShoppingItem = {
        id: createUid("shop"),
        name: item.name.trim(),
        quantity: item.quantity.trim() || "1",
        category: item.category || "Other",
        purchased: false,
        estimatedPriceEtb: item.estimatedPriceEtb ?? null,
        isCustom: true,
        weekStart: getWeekMondayKey(),
        updatedAt: new Date().toISOString(),
      };
      commitDataset(
        (prev) => ({ ...prev, shoppingItems: [...prev.shoppingItems, record] }),
        [
          {
            entity: "shopping_item",
            operation: "upsert",
            recordId: record.id,
            payload: record,
          },
        ]
      );
      showToast("Grocery item added");
    },
    [commitDataset, showToast]
  );

  const updateShoppingItemPrice = useCallback(
    (id: string, priceEtb: number | null) => {
      commitDataset((prev) => ({
        ...prev,
        shoppingItems: prev.shoppingItems.map((i) =>
          i.id === id
            ? {
                ...i,
                estimatedPriceEtb: priceEtb,
                updatedAt: new Date().toISOString(),
              }
            : i
        ),
      }));
    },
    [commitDataset]
  );

  const deleteShoppingItem = useCallback(
    (id: string) => {
      commitDataset(
        (prev) => ({
          ...prev,
          shoppingItems: prev.shoppingItems.filter((i) => i.id !== id),
        }),
        [
          {
            entity: "shopping_item",
            operation: "delete",
            recordId: id,
            payload: null,
          },
        ]
      );
    },
    [commitDataset]
  );

  const regenerateShoppingFromMealPlan = useCallback(
    (overrideSlots?: PlannedMealSlot[], quiet = false) => {
      const current = datasetRef.current;
      const slots =
        overrideSlots && overrideSlots.length > 0
          ? overrideSlots
          : current.mealPlanSlots.length > 0
            ? current.mealPlanSlots
            : current.preferences.mealScheduleType === "four_meals"
              ? V4_FOUR_MEAL_SLOTS
              : current.preferences.mealScheduleType === "three_meals"
                ? V4_THREE_MEAL_SLOTS
                : V4_TWO_MEAL_SHAKE_SLOTS;
      const weekStart = getWeekMondayKey();
      const nextList = generateWeeklyGroceryListFromMealPlan(
        slots,
        allFoods,
        weekStart,
        current.shoppingItems
      );
      commitDataset((prev) => ({ ...prev, shoppingItems: nextList }));
      if (!quiet) showToast("Grocery list generated from meal plan");
    },
    [allFoods, commitDataset, showToast]
  );

  const resetShoppingWeek = useCallback(() => {
    commitDataset((prev) => ({
      ...prev,
      shoppingItems: prev.shoppingItems.map((i) => ({
        ...i,
        purchased: false,
        updatedAt: new Date().toISOString(),
      })),
    }));
    showToast("Grocery checkmarks cleared", "info");
  }, [commitDataset, showToast]);

  const setSoyGrams = useCallback(
    (grams: number) => {
      commitDataset((prev) => ({ ...prev, soyCalculatorGrams: grams }));
    },
    [commitDataset]
  );

  const importBackupJson = useCallback(
    (raw: unknown) => {
      const migrated = parseAndImportBackup(raw, datasetRef.current);
      const uid = activeUserIdRef.current;
      datasetRef.current = migrated;
      setDataset(migrated);
      saveOfflineDataset(uid, migrated);
      if (uid !== "local-user") {
        // Queue core imported entities for sync
        const events = [
          {
            entity: "goals",
            operation: "upsert" as const,
            recordId: uid,
            payload: migrated.goals,
          },
          {
            entity: "preferences",
            operation: "upsert" as const,
            recordId: uid,
            payload: migrated.preferences,
          },
          ...migrated.meals.map((m) => ({
            entity: "meal",
            operation: "upsert" as const,
            recordId: m.id,
            payload: m,
          })),
          ...migrated.workoutSessions.map((w) => ({
            entity: "workout_session",
            operation: "upsert" as const,
            recordId: w.id,
            payload: w,
          })),
          ...migrated.weightLogs.map((wl) => ({
            entity: "weight_log",
            operation: "upsert" as const,
            recordId: wl.id,
            payload: wl,
          })),
        ];
        Promise.all(events.map((ev) => enqueueSyncItem(uid, ev))).then(() =>
          refreshPendingCount(uid)
        );
      }
      showToast("FITPLAN backup imported successfully");
    },
    [refreshPendingCount, showToast]
  );

  const syncNow = useCallback(async () => {
    const uid = activeUserIdRef.current;
    if (uid === "local-user") {
      showToast("Connect Supabase credentials to enable cloud sync", "info");
      return;
    }
    await syncWithSupabase(uid, dataset);
    showToast("Sync complete");
  }, [dataset, showToast, syncWithSupabase]);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    try {
      localStorage.removeItem("fitplan-theme");
    } catch {
      // Ignore
    }
    activeUserIdRef.current = "local-user";
    setUser({ id: "local-user", email: "", isLocalMode: true });
    const localCached =
      (await loadOfflineDataset("local-user")) ??
      createInitialDataset("local-user", "");
    datasetRef.current = localCached;
    setDataset(localCached);
    setActiveWorkout(await loadActiveWorkoutOffline("local-user"));
    await refreshPendingCount("local-user");
    showToast("Signed out", "info");
  }, [refreshPendingCount, showToast]);

  const resetAllLocalData = useCallback(async () => {
    const uid = activeUserIdRef.current;
    const fresh =
      uid === "local-user"
        ? createInitialDataset("local-user", "")
        : createStarterDatasetForUser(uid, user?.email ?? "");
    datasetRef.current = fresh;
    setDataset(fresh);
    setActiveWorkout(null);
    await saveOfflineDataset(uid, fresh);
    await saveActiveWorkoutOffline(uid, null);
    await clearSyncOutbox(uid);
    await refreshPendingCount(uid);
    try {
      localStorage.removeItem("fitplan-v1");
    } catch {
      // Ignore
    }
    showToast("All local records reset", "info");
  }, [refreshPendingCount, showToast, user?.email]);

  const value: FitplanContextValue = {
    ready,
    dataset,
    allFoods,
    allExercises,
    activeWorkout,
    user,
    supabaseConfigured,
    isOnline,
    pendingSyncCount,
    syncStatus,
    selectedDate,
    setSelectedDate,
    themeResolved,
    setTheme,
    toast,
    showToast,
    quickAction,
    openQuickAction: (data) => setQuickAction(data),
    closeQuickAction: () => setQuickAction(null),
    updateProfileAndGoals,
    importV4DefaultProgram,
    upsertMeal,
    deleteMeal,
    duplicateMeal,
    saveMealPreset,
    deleteMealPreset,
    upsertCustomFood,
    deleteCustomFood,
    updateMealPlanSlots,
    saveWorkoutProgram,
    upsertWorkoutSession,
    deleteWorkoutSession,
    duplicateWorkoutSession,
    startActiveWorkout,
    togglePauseActiveWorkout,
    updateActiveWorkout,
    startRestTimer,
    pauseRestTimer,
    resetRestTimer,
    finishActiveWorkout,
    discardActiveWorkout,
    upsertWeightLog,
    deleteWeightLog,
    upsertBodyMeasurement,
    deleteBodyMeasurement,
    addProgressPhoto,
    deleteProgressPhoto,
    addWaterLog,
    setDailyWaterTotal,
    deleteWaterLog,
    upsertSleepLog,
    deleteSleepLog,
    upsertStepLog,
    toggleHabitLog,
    addCustomHabit,
    deleteCustomHabit,
    toggleShoppingItem,
    addShoppingItem,
    updateShoppingItemPrice,
    deleteShoppingItem,
    regenerateShoppingFromMealPlan,
    resetShoppingWeek,
    setSoyGrams,
    importBackupJson,
    syncNow,
    signOut,
    resetAllLocalData,
  };

  return (
    <FitplanContext.Provider value={value}>{children}</FitplanContext.Provider>
  );
}

export function useFitplan() {
  const ctx = useContext(FitplanContext);
  if (!ctx) {
    throw new Error("useFitplan must be used within FitplanProvider");
  }
  return ctx;
}
