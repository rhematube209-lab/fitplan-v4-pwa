import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  BodyMeasurementLog,
  FitplanDataset,
  FoodItem,
  HabitItem,
  HabitLog,
  MealEntry,
  MealPreset,
  ProgressPhoto,
  ShoppingItem,
  SleepLog,
  StepLog,
  WaterLog,
  WeightLog,
  WorkoutDayRoutine,
  WorkoutSession,
} from "@/types/fitplan";
import {
  getSyncOutbox,
  removeSyncItem,
} from "@/lib/offline-db";

/**
 * Conflict resolution helper: keeps the newest record by ISO updatedAt timestamp.
 */
export function mergeByIdAndUpdatedAt<T extends { id: string; updatedAt?: string }>(
  localItems: T[],
  remoteItems: T[]
): T[] {
  const map = new Map<string, T>();
  for (const item of remoteItems) {
    map.set(item.id, item);
  }
  for (const local of localItems) {
    const remote = map.get(local.id);
    if (!remote) {
      map.set(local.id, local);
      continue;
    }
    const localTime = Date.parse(local.updatedAt ?? "1970-01-01T00:00:00Z");
    const remoteTime = Date.parse(remote.updatedAt ?? "1970-01-01T00:00:00Z");
    if (localTime >= remoteTime) {
      map.set(local.id, local);
    }
  }
  return Array.from(map.values());
}

/**
 * Uploads a progress photo dataUrl into the private `progress-photos` Supabase Storage bucket
 * scoped under `<userId>/<date>-<angle>-<id>.jpg`.
 */
export async function uploadPrivateProgressPhoto(
  supabase: SupabaseClient,
  userId: string,
  photo: ProgressPhoto
): Promise<string | null> {
  if (!photo.dataUrl) return photo.storagePath ?? null;
  const response = await fetch(photo.dataUrl);
  const blob = await response.blob();
  const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
  const path = `${userId}/${photo.date}-${photo.angle.toLowerCase()}-${photo.id}.${ext}`;
  const { error } = await supabase.storage
    .from("progress-photos")
    .upload(path, blob, { upsert: true, contentType: blob.type || "image/jpeg" });
  if (error) throw error;
  return path;
}

export async function getSignedProgressPhotoUrl(
  supabase: SupabaseClient,
  storagePath: string
): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from("progress-photos")
    .createSignedUrl(storagePath, 3600);
  if (error) return null;
  return data.signedUrl;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value?: string | null): value is string {
  return Boolean(value && UUID_RE.test(value));
}

const SYNC_ENTITY_PRIORITY: Record<string, number> = {
  profile: 1,
  goals: 2,
  preferences: 3,
  habit: 4,
  workout_program: 5,
  meal_plan: 6,
};

/**
 * Flushes pending offline mutations in IndexedDB sync_outbox to Supabase PostgreSQL.
 */
export async function flushOutboxToSupabase(
  supabase: SupabaseClient,
  userId: string
): Promise<{ synced: number; remaining: number }> {
  const outbox = [...(await getSyncOutbox(userId))].sort(
    (a, b) =>
      (SYNC_ENTITY_PRIORITY[a.entity] ?? 20) -
      (SYNC_ENTITY_PRIORITY[b.entity] ?? 20)
  );
  let synced = 0;

  for (const item of outbox) {
    try {
      await applySyncItemToSupabase(supabase, userId, item.entity, item.operation, item.recordId, item.payload);
      await removeSyncItem(item.id);
      synced += 1;
    } catch {
      // Leave in outbox to retry cleanly when connectivity/session recovers
    }
  }

  const remaining = (await getSyncOutbox(userId)).length;
  return { synced, remaining };
}

async function applySyncItemToSupabase(
  supabase: SupabaseClient,
  userId: string,
  entity: string,
  operation: "upsert" | "delete",
  recordId: string,
  payload: unknown
) {
  switch (entity) {
    case "profile": {
      const p = payload as FitplanDataset["profile"];
      const { error } = await supabase.from("profiles").upsert({
        id: userId,
        email: p.email,
        full_name: p.fullName,
        age: p.age,
        sex: p.sex,
        height_cm: p.heightCm,
        starting_weight_kg: p.startingWeightKg,
        current_weight_kg: p.currentWeightKg,
        onboarding_completed: p.onboardingCompleted,
        timezone: p.timezone,
      });
      if (error) throw error;
      break;
    }
    case "goals": {
      const g = payload as FitplanDataset["goals"];
      const { error } = await supabase.from("fitness_goals").upsert(
        {
          user_id: userId,
          objective: g.objective,
          experience: g.experience,
          activity_level: g.activityLevel,
          target_weight_kg: g.targetWeightKg,
          gym_days_per_week: g.gymDaysPerWeek,
          available_days: g.availableDays,
          program_weeks: g.programWeeks,
          daily_calories: g.dailyCalories,
          daily_protein_g: g.dailyProteinG,
          daily_carbs_g: g.dailyCarbsG,
          daily_fat_g: g.dailyFatG,
          daily_water_ml: g.dailyWaterMl,
          sleep_target_hours: g.sleepTargetHours,
          daily_steps_target: g.dailyStepsTarget,
          manual_macro_override: g.manualMacroOverride,
        },
        { onConflict: "user_id" }
      );
      if (error) throw error;
      break;
    }
    case "preferences": {
      const pr = payload as FitplanDataset["preferences"];
      const { error } = await supabase.from("user_preferences").upsert(
        {
          user_id: userId,
          theme: pr.theme,
          weight_unit: pr.weightUnit,
          length_unit: pr.lengthUnit,
          volume_unit: pr.volumeUnit,
          meal_schedule_type: pr.mealScheduleType,
          preferred_workout_time: pr.preferredWorkoutTime,
          meal_times: pr.mealTimes,
          bed_time: pr.bedTime,
          wake_time: pr.wakeTime,
          dietary_preferences: pr.dietaryPreferences,
          notification_settings: pr.notificationSettings,
        },
        { onConflict: "user_id" }
      );
      if (error) throw error;
      break;
    }
    case "meal": {
      if (operation === "delete") {
        const { error } = await supabase
          .from("meals")
          .delete()
          .eq("id", recordId)
          .eq("user_id", userId);
        if (error) throw error;
      } else {
        const m = payload as MealEntry;
        const { error } = await supabase.from("meals").upsert({
          id: m.id,
          user_id: userId,
          name: m.name,
          category: m.category,
          logged_date: m.date,
          logged_time: m.time,
          total_calories: m.totalCalories,
          total_protein_g: m.totalProteinG,
          total_carbs_g: m.totalCarbsG,
          total_fat_g: m.totalFatG,
          total_fiber_g: m.totalFiberG ?? null,
          notes: m.notes,
          client_id: m.id,
        });
        if (error) throw error;
        await supabase
          .from("meal_items")
          .delete()
          .eq("meal_id", m.id)
          .eq("user_id", userId);
        if (m.items.length > 0) {
          const { error: itemsErr } = await supabase.from("meal_items").insert(
            m.items.map((item, idx) => ({
              id: item.id,
              user_id: userId,
              meal_id: m.id,
              food_id: item.foodId ?? null,
              food_name: item.foodName,
              quantity: item.quantity,
              unit: item.unit,
              grams_equivalent: item.gramsEquivalent,
              calories: item.calories,
              protein_g: item.proteinG,
              carbs_g: item.carbsG,
              fat_g: item.fatG,
              fiber_g: item.fiberG ?? null,
              sort_order: idx,
            }))
          );
          if (itemsErr) throw itemsErr;
        }
      }
      break;
    }
    case "workout_program": {
      const days = payload as WorkoutDayRoutine[];
      const { data: progRow, error: progErr } = await supabase
        .from("workout_programs")
        .upsert(
          {
            id: recordId,
            user_id: userId,
            name: "Active Training Program",
            is_active: true,
          },
          { onConflict: "id" }
        )
        .select("id")
        .single();
      if (progErr) throw progErr;
      if (progRow?.id) {
        await supabase
          .from("workout_days")
          .delete()
          .eq("program_id", progRow.id)
          .eq("user_id", userId);
        for (const day of days) {
          const { data: dayRow, error: dayErr } = await supabase
            .from("workout_days")
            .insert({
              user_id: userId,
              program_id: progRow.id,
              day_index: day.dayIndex,
              short_label: day.shortLabel,
              day_name: day.dayName,
              title: day.title,
              focus: day.focus,
              estimated_duration: day.estimatedDuration,
              is_rest_day: day.isRestDay,
            })
            .select("id")
            .single();
          if (dayErr) throw dayErr;
          if (dayRow?.id && day.exercises.length > 0) {
            const { error: exErr } = await supabase
              .from("workout_exercises")
              .insert(
                day.exercises.map((ex, idx) => ({
                  user_id: userId,
                  workout_day_id: dayRow.id,
                  exercise_id: ex.exerciseId ?? null,
                  exercise_name: ex.name,
                  target_sets: ex.targetSets,
                  target_reps: ex.targetReps,
                  rest_seconds: ex.restSeconds,
                  notes: ex.notes ?? null,
                  sort_order: idx,
                }))
              );
            if (exErr) throw exErr;
          }
        }
      }
      break;
    }
    case "workout_session": {
      if (operation === "delete") {
        const { error } = await supabase
          .from("workout_sessions")
          .delete()
          .eq("id", recordId)
          .eq("user_id", userId);
        if (error) throw error;
      } else {
        const w = payload as WorkoutSession;
        const { error } = await supabase.from("workout_sessions").upsert({
          id: w.id,
          user_id: userId,
          name: w.name,
          session_date: w.date,
          session_time: w.time,
          duration_minutes: w.durationMinutes,
          status: w.status,
          total_volume_kg: w.totalVolumeKg,
          notes: w.notes,
          started_at: w.startedAt ?? null,
          completed_at: w.completedAt ?? null,
          client_id: w.id,
        });
        if (error) throw error;
        await supabase
          .from("workout_sets")
          .delete()
          .eq("session_id", w.id)
          .eq("user_id", userId);
        if (w.sets.length > 0) {
          const { error: setsErr } = await supabase.from("workout_sets").insert(
            w.sets.map((s) => ({
              id: s.id,
              user_id: userId,
              session_id: w.id,
              exercise_id: s.exerciseId ?? null,
              exercise_name: s.exerciseName,
              set_number: s.setNumber,
              set_type: s.setType,
              reps: s.reps,
              weight_kg: s.weightKg,
              duration_seconds: s.durationSeconds ?? null,
              completed: s.completed,
              notes: s.notes ?? null,
            }))
          );
          if (setsErr) throw setsErr;
        }
      }
      break;
    }
    case "weight_log": {
      if (operation === "delete") {
        const { error } = await supabase
          .from("weight_logs")
          .delete()
          .eq("id", recordId)
          .eq("user_id", userId);
        if (error) throw error;
      } else {
        const wl = payload as WeightLog;
        const { error } = await supabase.from("weight_logs").upsert(
          {
            id: wl.id,
            user_id: userId,
            logged_date: wl.date,
            weight_kg: wl.weightKg,
            notes: wl.notes ?? null,
          },
          { onConflict: "user_id,logged_date" }
        );
        if (error) throw error;
      }
      break;
    }
    case "body_measurement": {
      if (operation === "delete") {
        const { error } = await supabase
          .from("body_measurements")
          .delete()
          .eq("id", recordId)
          .eq("user_id", userId);
        if (error) throw error;
      } else {
        const bm = payload as BodyMeasurementLog;
        const { error } = await supabase.from("body_measurements").upsert(
          {
            id: bm.id,
            user_id: userId,
            logged_date: bm.date,
            waist_cm: bm.waistCm,
            chest_cm: bm.chestCm,
            arm_cm: bm.armCm,
            shoulders_cm: bm.shouldersCm,
            hips_cm: bm.hipsCm,
            thigh_cm: bm.thighCm,
            body_fat_pct: bm.bodyFatPct,
            notes: bm.notes ?? null,
          },
          { onConflict: "user_id,logged_date" }
        );
        if (error) throw error;
      }
      break;
    }
    case "water_log": {
      if (operation === "delete") {
        const { error } = await supabase
          .from("water_logs")
          .delete()
          .eq("id", recordId)
          .eq("user_id", userId);
        if (error) throw error;
      } else {
        const w = payload as WaterLog;
        const { error } = await supabase.from("water_logs").upsert({
          id: w.id,
          user_id: userId,
          logged_date: w.date,
          amount_ml: w.amountMl,
          logged_time: w.time,
        });
        if (error) throw error;
      }
      break;
    }
    case "sleep_log": {
      if (operation === "delete") {
        const { error } = await supabase
          .from("sleep_logs")
          .delete()
          .eq("id", recordId)
          .eq("user_id", userId);
        if (error) throw error;
      } else {
        const s = payload as SleepLog;
        const { error } = await supabase.from("sleep_logs").upsert(
          {
            id: s.id,
            user_id: userId,
            logged_date: s.date,
            bed_time: s.bedTime,
            wake_time: s.wakeTime,
            duration_hours: s.durationHours,
            quality: s.quality ?? null,
            notes: s.notes ?? null,
          },
          { onConflict: "user_id,logged_date" }
        );
        if (error) throw error;
      }
      break;
    }
    case "step_log": {
      const st = payload as StepLog;
      const { error } = await supabase.from("step_logs").upsert(
        {
          id: st.id,
          user_id: userId,
          logged_date: st.date,
          steps: st.steps,
          is_recovery_day: st.isRecoveryDay,
        },
        { onConflict: "user_id,logged_date" }
      );
      if (error) throw error;
      break;
    }
    case "custom_food": {
      if (operation === "delete") {
        const { error } = await supabase
          .from("custom_foods")
          .delete()
          .eq("id", recordId)
          .eq("user_id", userId);
        if (error) throw error;
      } else {
        const f = payload as FoodItem;
        const { error } = await supabase.from("custom_foods").upsert({
          id: f.id,
          user_id: userId,
          name: f.name,
          category: f.category,
          is_ethiopian: f.isEthiopian,
          prep_state: f.prepState,
          unit_basis: f.unitBasis,
          serving_label: f.servingLabel,
          serving_grams: f.servingGrams,
          calories_per_100: f.caloriesPer100,
          protein_per_100: f.proteinPer100,
          carbs_per_100: f.carbsPer100,
          fat_per_100: f.fatPer100,
          fiber_per_100: f.fiberPer100 ?? null,
          is_estimate: f.isEstimate,
          notes: f.notes ?? null,
        });
        if (error) throw error;
      }
      break;
    }
    case "meal_preset": {
      if (operation === "delete") {
        const { error } = await supabase
          .from("meal_presets")
          .delete()
          .eq("id", recordId)
          .eq("user_id", userId);
        if (error) throw error;
      } else {
        const p = payload as MealPreset;
        const { error } = await supabase.from("meal_presets").upsert({
          id: p.id,
          user_id: userId,
          name: p.name,
          category: p.category,
          items: p.items,
          calories: p.calories,
          protein_g: p.proteinG,
          carbs_g: p.carbsG,
          fat_g: p.fatG,
          fiber_g: p.fiberG ?? null,
          notes: p.notes,
        });
        if (error) throw error;
      }
      break;
    }
    case "progress_photo": {
      if (operation === "delete") {
        const p = payload as { storagePath?: string } | null;
        if (p?.storagePath) {
          await supabase.storage.from("progress-photos").remove([p.storagePath]);
        }
        const { error } = await supabase
          .from("progress_photos")
          .delete()
          .eq("id", recordId)
          .eq("user_id", userId);
        if (error) throw error;
      } else {
        const ph = payload as ProgressPhoto;
        const storagePath = await uploadPrivateProgressPhoto(supabase, userId, ph);
        if (storagePath) {
          const { error } = await supabase.from("progress_photos").upsert(
            {
              id: ph.id,
              user_id: userId,
              photo_date: ph.date,
              angle: ph.angle,
              storage_path: storagePath,
              notes: ph.notes ?? null,
            },
            { onConflict: "user_id,photo_date,angle" }
          );
          if (error) throw error;
        }
      }
      break;
    }
    case "meal_plan": {
      const mp = payload as {
        title?: string;
        scheduleType: string;
        slots: FitplanDataset["mealPlanSlots"];
      };
      const { error } = await supabase.from("meal_plans").upsert({
        id: userId,
        user_id: userId,
        title: mp.title ?? "Personalized Meal Plan",
        schedule_type: mp.scheduleType,
        is_active: true,
        weekly_plan: mp.slots,
      });
      if (error) throw error;
      break;
    }
    case "habit": {
      const h = payload as HabitItem;
      if (!isUuid(h.id)) break;
      const { error } = await supabase.from("habits").upsert({
        id: h.id,
        user_id: userId,
        title: h.title,
        sort_order: h.sortOrder,
        is_active: h.isActive,
      });
      if (error) throw error;
      break;
    }
    case "habit_log": {
      const hl = payload as HabitLog;
      if (!isUuid(hl.id) || !isUuid(hl.habitId)) break;
      const { error } = await supabase.from("habit_logs").upsert(
        {
          id: hl.id,
          user_id: userId,
          habit_id: hl.habitId,
          logged_date: hl.date,
          completed: hl.completed,
        },
        { onConflict: "habit_id,logged_date" }
      );
      if (error) throw error;
      break;
    }
    case "shopping_item": {
      const si = payload as ShoppingItem;
      if (!isUuid(recordId)) break;
      if (operation === "delete") {
        await supabase.from("shopping_items").delete().eq("id", recordId).eq("user_id", userId);
      } else {
        const { data: listRow } = await supabase
          .from("shopping_lists")
          .upsert(
            { user_id: userId, week_start: si.weekStart },
            { onConflict: "user_id,week_start" }
          )
          .select("id")
          .single();
        if (listRow?.id) {
          await supabase.from("shopping_items").upsert({
            id: si.id,
            user_id: userId,
            shopping_list_id: listRow.id,
            name: si.name,
            quantity: si.quantity,
            category: si.category,
            purchased: si.purchased,
            estimated_price_etb: si.estimatedPriceEtb,
            is_custom: si.isCustom,
          });
        }
      }
      break;
    }
    default:
      break;
  }
}
