"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { getLocalDateKey } from "@/data/defaults";
import {
  getPreviousExercisePerformance,
  getPreviousExerciseSets,
  getRecentExercises,
  getRecentFoods,
} from "@/lib/analytics";
import {
  calculateFoodNutrition,
  fromInputLength,
  fromInputWeight,
  roundTo,
  sumMealItems,
  toDisplayLength,
  toDisplayWeight,
} from "@/lib/nutrition";
import { calculateSleepDurationHours, getLocalTimeHHMM } from "@/lib/sleep";
import { compressImageFile, createUid } from "@/lib/utils";
import type {
  FoodQuantityUnit,
  MealCategory,
  MealEntryItem,
  PhotoAngle,
  WorkoutSetLog,
} from "@/types/fitplan";

export function QuickActionModals() {
  const {
    quickAction,
    closeQuickAction,
    selectedDate,
    dataset,
    allFoods,
    allExercises,
    upsertMeal,
    saveMealPreset,
    upsertWorkoutSession,
    addWaterLog,
    upsertWeightLog,
    upsertSleepLog,
    addProgressPhoto,
    upsertBodyMeasurement,
    showToast,
  } = useFitplan();

  const todayKey = getLocalDateKey();
  const activeDate = quickAction?.date ?? selectedDate ?? todayKey;

  if (!quickAction) return null;

  return (
    <Dialog open={true} onOpenChange={(open) => !open && closeQuickAction()}>
      {quickAction.type === "meal" && (
        <MealSheetForm
          defaultDate={activeDate}
          editMeal={quickAction.editMeal}
          duplicateMeal={quickAction.duplicateMeal}
          prefillFoodId={quickAction.prefillFoodId}
          prefillPresetId={quickAction.prefillPresetId}
          allFoods={allFoods}
          meals={dataset.meals}
          presets={dataset.mealPresets}
          onSave={(meal, alsoPreset) => {
            upsertMeal(meal);
            if (alsoPreset) {
              saveMealPreset({
                id: createUid("preset"),
                name: meal.name,
                category: meal.category,
                items: meal.items,
                calories: meal.totalCalories,
                proteinG: meal.totalProteinG,
                carbsG: meal.totalCarbsG,
                fatG: meal.totalFatG,
                fiberG: meal.totalFiberG,
                notes: meal.notes,
              });
            }
            closeQuickAction();
          }}
        />
      )}

      {quickAction.type === "workout" && (
        <WorkoutSheetForm
          defaultDate={activeDate}
          editWorkout={quickAction.editWorkout}
          duplicateWorkout={quickAction.duplicateWorkout}
          weightUnit={dataset.preferences.weightUnit}
          exercisesCatalog={allExercises}
          sessions={dataset.workoutSessions}
          onSave={(session) => {
            upsertWorkoutSession(session);
            closeQuickAction();
          }}
        />
      )}

      {quickAction.type === "water" && (
        <WaterSheetForm
          defaultDate={activeDate}
          currentMl={dataset.waterLogs
            .filter((w) => w.date === activeDate)
            .reduce((a, b) => a + b.amountMl, 0)}
          targetMl={dataset.goals.dailyWaterMl}
          onAdd={(ml, date) => {
            addWaterLog(ml, date);
            closeQuickAction();
          }}
        />
      )}

      {quickAction.type === "weight" && (
        <WeightSheetForm
          defaultDate={activeDate}
          weightUnit={dataset.preferences.weightUnit}
          currentWeightKg={dataset.profile.currentWeightKg}
          onSave={(kg, date, notes) => {
            upsertWeightLog(kg, date, notes);
            closeQuickAction();
          }}
        />
      )}

      {quickAction.type === "sleep" && (
        <SleepSheetForm
          defaultDate={activeDate}
          defaultBed={dataset.preferences.bedTime}
          defaultWake={dataset.preferences.wakeTime}
          existing={dataset.sleepLogs.find((s) => s.date === activeDate)}
          onSave={(log) => {
            upsertSleepLog(log);
            closeQuickAction();
          }}
        />
      )}

      {quickAction.type === "photo" && (
        <PhotoSheetForm
          defaultDate={activeDate}
          onSave={async (date, angle, file, notes) => {
            try {
              const dataUrl = await compressImageFile(file);
              await addProgressPhoto({ date, angle, dataUrl, notes });
              closeQuickAction();
            } catch (err) {
              showToast(
                err instanceof Error ? err.message : "Could not save photo",
                "error"
              );
            }
          }}
        />
      )}

      {quickAction.type === "measurement" && (
        <MeasurementSheetForm
          defaultDate={activeDate}
          lengthUnit={dataset.preferences.lengthUnit}
          existing={dataset.bodyMeasurements.find((m) => m.date === activeDate)}
          onSave={(log) => {
            upsertBodyMeasurement(log);
            closeQuickAction();
          }}
        />
      )}
    </Dialog>
  );
}

function MealSheetForm({
  defaultDate,
  editMeal,
  duplicateMeal,
  prefillFoodId,
  prefillPresetId,
  allFoods,
  meals,
  presets,
  onSave,
}: {
  defaultDate: string;
  editMeal?: QuickActionModalMeal;
  duplicateMeal?: QuickActionModalMeal;
  prefillFoodId?: string;
  prefillPresetId?: string;
  allFoods: ReturnType<typeof useFitplan>["allFoods"];
  meals: QuickActionModalMeal[];
  presets: ReturnType<typeof useFitplan>["dataset"]["mealPresets"];
  onSave: (
    meal: Omit<QuickActionModalMeal, "updatedAt">,
    saveAsPreset: boolean
  ) => void;
}) {
  const source = editMeal ?? duplicateMeal;
  const prefillFood = !source && prefillFoodId ? allFoods.find((x) => x.id === prefillFoodId) : undefined;
  const prefillPreset = !source && !prefillFood && prefillPresetId ? presets.find((x) => x.id === prefillPresetId) : undefined;

  const initialFoodItem: MealEntryItem[] = prefillFood
    ? (() => {
        const defaultQty = prefillFood.id === "soraa-soya-powder" ? 50 : prefillFood.servingGrams;
        const u: FoodQuantityUnit = prefillFood.unitBasis === "100ml" ? "ml" : "g";
        return [{ ...calculateFoodNutrition(prefillFood, defaultQty, u), id: createUid("mi") }];
      })()
    : [];

  const initialItems: MealEntryItem[] = source?.items ?? prefillPreset?.items ?? initialFoodItem;
  const initialTotals = sumMealItems(initialItems);

  const [name, setName] = useState(
    source?.name ?? prefillPreset?.name ?? prefillFood?.name ?? ""
  );
  const [category, setCategory] = useState<MealCategory>(
    source?.category ??
      prefillPreset?.category ??
      (prefillFood?.id === "soraa-soya-powder" ? "shake" : "meal")
  );
  const [date, setDate] = useState(
    editMeal ? editMeal.date : defaultDate
  );
  const [time, setTime] = useState(
    editMeal ? editMeal.time : getLocalTimeHHMM()
  );
  const [items, setItems] = useState<MealEntryItem[]>(initialItems);
  const [manualCal, setManualCal] = useState<string>(
    source?.totalCalories != null
      ? String(source.totalCalories)
      : prefillPreset?.calories != null
        ? String(prefillPreset.calories)
        : initialTotals.totalCalories != null
          ? String(initialTotals.totalCalories)
          : ""
  );
  const [manualProtein, setManualProtein] = useState<string>(
    source?.totalProteinG != null
      ? String(source.totalProteinG)
      : prefillPreset?.proteinG != null
        ? String(prefillPreset.proteinG)
        : initialTotals.totalProteinG != null
          ? String(initialTotals.totalProteinG)
          : ""
  );
  const [manualCarbs, setManualCarbs] = useState<string>(
    source?.totalCarbsG != null
      ? String(source.totalCarbsG)
      : prefillPreset?.carbsG != null
        ? String(prefillPreset.carbsG)
        : initialTotals.totalCarbsG != null
          ? String(initialTotals.totalCarbsG)
          : ""
  );
  const [manualFat, setManualFat] = useState<string>(
    source?.totalFatG != null
      ? String(source.totalFatG)
      : prefillPreset?.fatG != null
        ? String(prefillPreset.fatG)
        : initialTotals.totalFatG != null
          ? String(initialTotals.totalFatG)
          : ""
  );
  const [notes, setNotes] = useState(
    source?.notes ??
      prefillPreset?.notes ??
      (prefillFood?.id === "soraa-soya-powder"
        ? "Confirm powder is ready-to-consume before mixing."
        : "")
  );
  const [saveAsPreset, setSaveAsPreset] = useState(false);

  // Food picker inline state
  const [foodQuery, setFoodQuery] = useState("");
  const [selectedFoodId, setSelectedFoodId] = useState<string>(
    prefillFood?.id ?? prefillFoodId ?? allFoods[0]?.id ?? ""
  );
  const [qty, setQty] = useState<string>(
    prefillFood
      ? String(prefillFood.id === "soraa-soya-powder" ? 50 : prefillFood.servingGrams)
      : prefillFoodId === "soraa-soya-powder"
        ? "50"
        : "100"
  );
  const [unit, setUnit] = useState<FoodQuantityUnit>(
    prefillFood?.unitBasis === "100ml" ? "ml" : "g"
  );

  const recentFoods = useMemo(
    () => getRecentFoods(meals, allFoods, 5),
    [meals, allFoods]
  );

  const filteredFoods = useMemo(() => {
    const q = foodQuery.trim().toLowerCase();
    const recentIds = new Set(recentFoods.map((r) => r.food.id));
    const ordered = [
      ...recentFoods.map((r) => r.food),
      ...allFoods.filter((f) => !recentIds.has(f.id)),
    ];
    if (!q) return ordered;
    return ordered.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [allFoods, foodQuery, recentFoods]);

  const computedTotals = useMemo(() => sumMealItems(items), [items]);

  const syncMacrosFromItems = (nextItems: MealEntryItem[]) => {
    const sums = sumMealItems(nextItems);
    setManualCal(sums.totalCalories != null ? String(sums.totalCalories) : "");
    setManualProtein(sums.totalProteinG != null ? String(sums.totalProteinG) : "");
    setManualCarbs(sums.totalCarbsG != null ? String(sums.totalCarbsG) : "");
    setManualFat(sums.totalFatG != null ? String(sums.totalFatG) : "");
  };

  const quickAddFoodItem = (
    food: (typeof allFoods)[number],
    quantity: number,
    itemUnit: FoodQuantityUnit
  ) => {
    const calc = calculateFoodNutrition(food, quantity, itemUnit);
    const nextItems = [...items, { ...calc, id: createUid("mi") }];
    setItems(nextItems);
    syncMacrosFromItems(nextItems);
    if (!name.trim()) {
      setName(food.name);
    }
  };

  const addSelectedFood = () => {
    const food = allFoods.find((f) => f.id === selectedFoodId);
    const numQty = Number(qty);
    if (!food || !Number.isFinite(numQty) || numQty <= 0) return;
    quickAddFoodItem(food, numQty, unit);
  };

  const applyPreset = (presetId: string) => {
    const p = presets.find((x) => x.id === presetId);
    if (!p) return;
    setName(p.name);
    setCategory(p.category);
    setItems(p.items);
    setManualCal(p.calories != null ? String(p.calories) : "");
    setManualProtein(p.proteinG != null ? String(p.proteinG) : "");
    setManualCarbs(p.carbsG != null ? String(p.carbsG) : "");
    setManualFat(p.fatG != null ? String(p.fatG) : "");
    setNotes(p.notes);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const parseOpt = (s: string) =>
      s.trim() === "" ? null : roundTo(Number(s), 1);
    onSave(
      {
        id: editMeal ? editMeal.id : createUid("meal"),
        name: name.trim(),
        category,
        date,
        time,
        items,
        totalCalories: parseOpt(manualCal),
        totalProteinG: parseOpt(manualProtein),
        totalCarbsG: parseOpt(manualCarbs),
        totalFatG: parseOpt(manualFat),
        totalFiberG: computedTotals.totalFiberG,
        notes: notes.trim(),
      },
      saveAsPreset
    );
  };

  return (
    <DialogContent
      title={editMeal ? "Edit meal" : duplicateMeal ? "Duplicate meal" : "Log meal"}
      subtitle="Nutrition"
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        {presets.length > 0 && (
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Load saved preset
            </label>
            <Select
              defaultValue=""
              onChange={(e) => e.target.value && applyPreset(e.target.value)}
            >
              <option value="">Choose a preset...</option>
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.calories ?? "–"} kcal · {p.proteinG ?? "–"} g P)
                </option>
              ))}
            </Select>
          </div>
        )}

        <div className="rounded-xl border border-[var(--fp-line)] bg-[var(--fp-card2)] p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--fp-text)]">
              Add foods to meal
            </span>
            <span className="text-[11px] text-[var(--fp-muted)]">
              Ethiopian & staple DB
            </span>
          </div>
          {recentFoods.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {recentFoods.map(({ food, lastQuantity, lastUnit }) => (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => quickAddFoodItem(food, lastQuantity, lastUnit)}
                  className="rounded-full border border-[var(--fp-line)] bg-[var(--fp-card)] px-2.5 py-1 text-[11px] font-semibold hover:bg-[var(--fp-accent-soft)] cursor-pointer"
                >
                  + {food.name} ({lastQuantity} {lastUnit})
                </button>
              ))}
            </div>
          )}
          <Input
            placeholder="Search injera, shiro, soraa, eggs..."
            value={foodQuery}
            onChange={(e) => setFoodQuery(e.target.value)}
            aria-label="Search food database"
          />
          <Select
            aria-label="Select food item"
            value={selectedFoodId}
            onChange={(e) => {
              const f = allFoods.find((x) => x.id === e.target.value);
              setSelectedFoodId(e.target.value);
              if (f) {
                setUnit(f.unitBasis === "100ml" ? "ml" : "g");
                setQty(String(f.id === "soraa-soya-powder" ? 50 : f.servingGrams));
              }
            }}
          >
            {filteredFoods.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.caloriesPer100} kcal · {f.proteinPer100}g P / 100)
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-3 gap-2">
            <Input
              type="number"
              min="0.5"
              step="any"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              aria-label="Food quantity"
            />
            <Select
              value={unit}
              onChange={(e) => setUnit(e.target.value as FoodQuantityUnit)}
              aria-label="Quantity unit"
            >
              <option value="g">grams (g)</option>
              <option value="ml">millilitres (ml)</option>
              <option value="serving">servings</option>
            </Select>
            <Button type="button" variant="secondary" onClick={addSelectedFood}>
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>

          {items.length > 0 && (
            <div className="divide-y divide-[var(--fp-line)] border-t border-[var(--fp-line)] pt-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 py-1.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{item.foodName}</div>
                    <div className="text-[11px] text-[var(--fp-muted)]">
                      {item.quantity} {item.unit} ({item.gramsEquivalent}g) ·{" "}
                      {item.calories ?? 0} kcal · {item.proteinG ?? 0}g P
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${item.foodName}`}
                    onClick={() => {
                      const nextItems = items.filter((x) => x.id !== item.id);
                      setItems(nextItems);
                      syncMacrosFromItems(nextItems);
                    }}
                    className="p-1.5 text-[var(--fp-muted)] hover:text-[var(--fp-danger)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Meal name
            </label>
            <Input
              required
              placeholder="e.g. Chicken, injera & gomen"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Category
            </label>
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value as MealCategory)}
            >
              <option value="meal">Main meal</option>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="shake">Protein shake</option>
              <option value="snack">Snack</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Calories
            </label>
            <Input
              type="number"
              step="any"
              min="0"
              placeholder="kcal"
              value={manualCal}
              onChange={(e) => setManualCal(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Protein (g)
            </label>
            <Input
              type="number"
              step="any"
              min="0"
              placeholder="g"
              value={manualProtein}
              onChange={(e) => setManualProtein(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Carbs (g)
            </label>
            <Input
              type="number"
              step="any"
              min="0"
              placeholder="g"
              value={manualCarbs}
              onChange={(e) => setManualCarbs(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Fat (g)
            </label>
            <Input
              type="number"
              step="any"
              min="0"
              placeholder="g"
              value={manualFat}
              onChange={(e) => setManualFat(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Date
            </label>
            <Input
              type="date"
              required
              max={todayKeyForInput()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Time
            </label>
            <Input
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
            Portions / notes
          </label>
          <Textarea
            placeholder="Optional notes, preparation details..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer py-1">
          <input
            type="checkbox"
            checked={saveAsPreset}
            onChange={(e) => setSaveAsPreset(e.target.checked)}
            className="h-4 w-4 accent-[var(--fp-accent)]"
          />
          Save as reusable meal preset
        </label>

        <Button type="submit" className="w-full">
          {editMeal ? "Save changes" : "Save meal"}
        </Button>
      </form>
    </DialogContent>
  );
}

type QuickActionModalMeal = ReturnType<
  typeof useFitplan
>["dataset"]["meals"][number];
type QuickActionModalWorkout = ReturnType<
  typeof useFitplan
>["dataset"]["workoutSessions"][number];

function WorkoutSheetForm({
  defaultDate,
  editWorkout,
  duplicateWorkout,
  weightUnit,
  exercisesCatalog,
  sessions,
  onSave,
}: {
  defaultDate: string;
  editWorkout?: QuickActionModalWorkout;
  duplicateWorkout?: QuickActionModalWorkout;
  weightUnit: "kg" | "lb";
  exercisesCatalog: ReturnType<typeof useFitplan>["allExercises"];
  sessions: QuickActionModalWorkout[];
  onSave: (
    session: Omit<QuickActionModalWorkout, "updatedAt" | "totalVolumeKg">
  ) => void;
}) {
  const source = editWorkout ?? duplicateWorkout;
  const [name, setName] = useState(source?.name ?? "");
  const [date, setDate] = useState(
    editWorkout ? editWorkout.date : defaultDate
  );
  const [time, setTime] = useState(
    editWorkout ? editWorkout.time : getLocalTimeHHMM()
  );
  const [duration, setDuration] = useState(
    source?.durationMinutes != null ? String(source.durationMinutes) : ""
  );
  const [notes, setNotes] = useState(source?.notes ?? "");
  const [sets, setSets] = useState<WorkoutSetLog[]>(
    source?.sets?.length
      ? source.sets.map((s) => ({ ...s, id: createUid("set") }))
      : [
          {
            id: createUid("set"),
            exerciseName: "",
            setNumber: 1,
            setType: "working",
            reps: 10,
            weightKg: null,
            completed: true,
          },
        ]
  );

  const recentExercises = useMemo(
    () => getRecentExercises(sessions, 5),
    [sessions]
  );

  const orderedCatalog = useMemo(() => {
    const recentLower = new Set(recentExercises.map((r) => r.toLowerCase()));
    const recentItems = recentExercises
      .map((r) =>
        exercisesCatalog.find(
          (ex) => ex.name.trim().toLowerCase() === r.toLowerCase()
        )
      )
      .filter((x): x is (typeof exercisesCatalog)[number] => Boolean(x));
    const remaining = exercisesCatalog.filter(
      (ex) => !recentLower.has(ex.name.trim().toLowerCase())
    );
    return [...recentItems, ...remaining];
  }, [exercisesCatalog, recentExercises]);

  const prevPerformance = useMemo(
    () =>
      getPreviousExercisePerformance(
        sessions,
        name,
        date,
        editWorkout?.id
      ),
    [sessions, name, date, editWorkout?.id]
  );

  const selectExerciseWithSuggestions = (exerciseName: string) => {
    setName(exerciseName);
    if (!editWorkout) {
      const prev = getPreviousExerciseSets(
        sessions,
        exerciseName,
        date
      );
      if (prev && prev.sets.length > 0) {
        setSets(
          prev.sets.map((s, idx) => ({
            id: createUid("set"),
            exerciseName,
            setNumber: idx + 1,
            setType: s.setType,
            reps: s.reps,
            weightKg: s.weightKg,
            completed: true,
          }))
        );
        return;
      }
    }
    setSets((prev) => prev.map((s) => ({ ...s, exerciseName })));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cleanedSets: WorkoutSetLog[] = sets
      .filter((s) => s.reps != null || s.weightKg != null)
      .map((s, idx) => ({
        ...s,
        exerciseName: s.exerciseName.trim() || name.trim(),
        setNumber: idx + 1,
        completed: true,
      }));
    onSave({
      id: editWorkout ? editWorkout.id : createUid("wk"),
      workoutDayId: source?.workoutDayId,
      name: name.trim(),
      date,
      time,
      durationMinutes: duration ? Number(duration) : null,
      status: "completed",
      sets: cleanedSets,
      notes: notes.trim(),
      startedAt: editWorkout?.startedAt ?? new Date().toISOString(),
      completedAt: new Date().toISOString(),
    });
  };

  return (
    <DialogContent
      title={
        editWorkout
          ? "Edit workout"
          : duplicateWorkout
            ? "Duplicate workout"
            : "Quick log workout"
      }
      subtitle="Training"
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        {recentExercises.length > 0 && (
          <div className="space-y-1">
            <span className="block text-[11px] font-semibold text-[var(--fp-muted)]">
              Recent exercises
            </span>
            <div className="flex flex-wrap gap-1.5">
              {recentExercises.map((exName) => (
                <button
                  key={exName}
                  type="button"
                  onClick={() => selectExerciseWithSuggestions(exName)}
                  className="rounded-full border border-[var(--fp-line)] bg-[var(--fp-card2)] px-2.5 py-1 text-[11px] font-semibold hover:bg-[var(--fp-accent-soft)] cursor-pointer"
                >
                  {exName}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
            Choose from exercise library
          </label>
          <Select
            aria-label="Exercise library picker"
            value=""
            onChange={(e) => {
              if (!e.target.value) return;
              selectExerciseWithSuggestions(e.target.value);
            }}
          >
            <option value="">Custom exercise or routine...</option>
            {orderedCatalog.map((ex) => (
              <option key={ex.id} value={ex.name}>
                {ex.name} ({ex.muscleGroup})
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
            Exercise / workout title
          </label>
          <Input
            required
            placeholder="e.g. Machine chest press or Upper Body A"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {prevPerformance && (
          <div className="rounded-xl border-l-2 border-[var(--fp-accent)] bg-[var(--fp-accent-soft)] p-2.5 text-xs">
            <strong>
              {editWorkout ? "Previous" : "Suggested from previous"} (
              {prevPerformance.date}):
            </strong>{" "}
            {prevPerformance.summary}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[var(--fp-muted)]">
              Sets (Reps × {weightUnit})
            </label>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                setSets((prev) => [
                  ...prev,
                  {
                    id: createUid("set"),
                    exerciseName: name,
                    setNumber: prev.length + 1,
                    setType: "working",
                    reps: prev.at(-1)?.reps ?? 10,
                    weightKg: prev.at(-1)?.weightKg ?? null,
                    completed: true,
                  },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Set
            </Button>
          </div>
          {sets.map((set, idx) => (
            <div key={set.id} className="grid grid-cols-12 gap-2 items-center">
              <Select
                className="col-span-4 text-xs"
                value={set.setType}
                onChange={(e) =>
                  setSets((prev) =>
                    prev.map((x) =>
                      x.id === set.id
                        ? { ...x, setType: e.target.value as "warmup" | "working" }
                        : x
                    )
                  )
                }
              >
                <option value="working">Set {idx + 1}</option>
                <option value="warmup">Warmup</option>
              </Select>
              <Input
                className="col-span-3"
                type="number"
                min="1"
                aria-label={`Set ${idx + 1} reps`}
                placeholder="Reps"
                value={set.reps ?? ""}
                onChange={(e) =>
                  setSets((prev) =>
                    prev.map((x) =>
                      x.id === set.id
                        ? {
                            ...x,
                            reps: e.target.value ? Number(e.target.value) : null,
                          }
                        : x
                    )
                  )
                }
              />
              <Input
                className="col-span-4"
                type="number"
                step="any"
                min="0"
                aria-label={`Set ${idx + 1} weight`}
                placeholder={weightUnit}
                value={
                  set.weightKg != null
                    ? toDisplayWeight(set.weightKg, weightUnit)
                    : ""
                }
                onChange={(e) =>
                  setSets((prev) =>
                    prev.map((x) =>
                      x.id === set.id
                        ? {
                            ...x,
                            weightKg: e.target.value
                              ? fromInputWeight(
                                  Number(e.target.value),
                                  weightUnit
                                )
                              : null,
                          }
                        : x
                    )
                  )
                }
              />
              <button
                type="button"
                aria-label="Remove set"
                onClick={() =>
                  setSets((prev) => prev.filter((x) => x.id !== set.id))
                }
                className="col-span-1 flex justify-center text-[var(--fp-muted)] hover:text-[var(--fp-danger)] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Duration (min)
            </label>
            <Input
              type="number"
              min="1"
              placeholder="45"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Date
            </label>
            <Input
              type="date"
              required
              max={todayKeyForInput()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Time
            </label>
            <Input
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
            Notes
          </label>
          <Textarea
            placeholder="Effort, reps in reserve, soreness..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full">
          {editWorkout ? "Save changes" : "Save workout"}
        </Button>
      </form>
    </DialogContent>
  );
}

function WaterSheetForm({
  defaultDate,
  currentMl,
  targetMl,
  onAdd,
}: {
  defaultDate: string;
  currentMl: number;
  targetMl: number;
  onAdd: (amountMl: number, date: string) => void;
}) {
  const [date, setDate] = useState(defaultDate);
  const [amount, setAmount] = useState("500");

  return (
    <DialogContent title="Log water" subtitle="Hydration">
      <div className="space-y-4">
        <div className="fp-mini p-3 flex items-center justify-between">
          <div>
            <div className="text-xs text-[var(--fp-muted)]">Today so far</div>
            <div className="text-xl font-bold tabular-nums">
              {currentMl.toLocaleString()} ml
            </div>
          </div>
          <span className="fp-tag">Goal {targetMl.toLocaleString()} ml</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[250, 500, 750].map((v) => (
            <Button
              key={v}
              type="button"
              variant="secondary"
              onClick={() => onAdd(v, date)}
            >
              +{v} ml
            </Button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const val = Number(amount);
            if (Number.isFinite(val) && val > 0) onAdd(val, date);
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                Custom amount (ml)
              </label>
              <Input
                type="number"
                min="50"
                max="5000"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                Date
              </label>
              <Input
                type="date"
                required
                max={todayKeyForInput()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>
          <Button type="submit" className="w-full">
            Add custom water
          </Button>
        </form>
      </div>
    </DialogContent>
  );
}

function WeightSheetForm({
  defaultDate,
  weightUnit,
  currentWeightKg,
  onSave,
}: {
  defaultDate: string;
  weightUnit: "kg" | "lb";
  currentWeightKg: number;
  onSave: (weightKg: number, date: string, notes?: string) => void;
}) {
  const [date, setDate] = useState(defaultDate);
  const [weight, setWeight] = useState(
    String(toDisplayWeight(currentWeightKg, weightUnit))
  );
  const [notes, setNotes] = useState("");

  return (
    <DialogContent title="Log weight" subtitle="Body tracking">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const val = Number(weight);
          if (!Number.isFinite(val) || val <= 0) return;
          onSave(fromInputWeight(val, weightUnit), date, notes.trim() || undefined);
        }}
        className="space-y-3"
      >
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Weight ({weightUnit})
            </label>
            <Input
              type="number"
              step="0.1"
              min="25"
              max="600"
              required
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Date
            </label>
            <Input
              type="date"
              required
              max={todayKeyForInput()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
            Notes (optional)
          </label>
          <Input
            placeholder="Morning fasted weigh-in..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        <Button type="submit" className="w-full">
          Save weight
        </Button>
      </form>
    </DialogContent>
  );
}

function SleepSheetForm({
  defaultDate,
  defaultBed,
  defaultWake,
  existing,
  onSave,
}: {
  defaultDate: string;
  defaultBed: string;
  defaultWake: string;
  existing?: ReturnType<typeof useFitplan>["dataset"]["sleepLogs"][number];
  onSave: (
    log: Omit<
      NonNullable<typeof existing>,
      "id" | "updatedAt"
    > & { id?: string }
  ) => void;
}) {
  const [date, setDate] = useState(existing?.date ?? defaultDate);
  const [bedTime, setBedTime] = useState(existing?.bedTime ?? defaultBed);
  const [wakeTime, setWakeTime] = useState(existing?.wakeTime ?? defaultWake);
  const [notes, setNotes] = useState(existing?.notes ?? "");

  const computedHours = useMemo(
    () => calculateSleepDurationHours(bedTime, wakeTime),
    [bedTime, wakeTime]
  );

  return (
    <DialogContent title="Log sleep" subtitle="Recovery">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            id: existing?.id,
            date,
            bedTime,
            wakeTime,
            durationHours: computedHours,
            notes: notes.trim() || undefined,
          });
        }}
        className="space-y-3"
      >
        <div className="fp-mini p-3 flex items-center justify-between">
          <span className="text-xs text-[var(--fp-muted)]">
            Calculated sleep duration
          </span>
          <span className="text-xl font-bold tabular-nums text-[var(--fp-accent)]">
            {computedHours} h
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Bedtime
            </label>
            <Input
              type="time"
              required
              value={bedTime}
              onChange={(e) => setBedTime(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Wake-up time
            </label>
            <Input
              type="time"
              required
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
            Date (morning of wake-up)
          </label>
          <Input
            type="date"
            required
            max={todayKeyForInput()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
            Notes (optional)
          </label>
          <Input
            placeholder="Rested, woke up once..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full">
          Save sleep
        </Button>
      </form>
    </DialogContent>
  );
}

function PhotoSheetForm({
  defaultDate,
  onSave,
}: {
  defaultDate: string;
  onSave: (
    date: string,
    angle: PhotoAngle,
    file: File,
    notes?: string
  ) => Promise<void>;
}) {
  const [date, setDate] = useState(defaultDate);
  const [angle, setAngle] = useState<PhotoAngle>("Front");
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  return (
    <DialogContent title="Add progress photo" subtitle="Private storage">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!file) return;
          setSubmitting(true);
          try {
            await onSave(date, angle, file, notes.trim() || undefined);
          } finally {
            setSubmitting(false);
          }
        }}
        className="space-y-3"
      >
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Angle
            </label>
            <Select
              value={angle}
              onChange={(e) => setAngle(e.target.value as PhotoAngle)}
            >
              <option value="Front">Front</option>
              <option value="Side">Side</option>
              <option value="Back">Back</option>
            </Select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Date
            </label>
            <Input
              type="date"
              required
              max={todayKeyForInput()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
            Photo file
          </label>
          <Input
            type="file"
            accept="image/*"
            required
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
            Notes (optional)
          </label>
          <Input
            placeholder="Morning lighting, fasted..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <p className="text-[11px] text-[var(--fp-muted)]">
          Stored privately on your device and in your private Supabase bucket
          when signed in. Never publicly exposed.
        </p>

        <Button type="submit" disabled={!file || submitting} className="w-full">
          {submitting ? "Compressing & saving..." : "Save progress photo"}
        </Button>
      </form>
    </DialogContent>
  );
}

function MeasurementSheetForm({
  defaultDate,
  lengthUnit,
  existing,
  onSave,
}: {
  defaultDate: string;
  lengthUnit: "cm" | "in";
  existing?: ReturnType<typeof useFitplan>["dataset"]["bodyMeasurements"][number];
  onSave: (
    log: Omit<NonNullable<typeof existing>, "id" | "updatedAt"> & { id?: string }
  ) => void;
}) {
  const fmt = (v?: number | null) =>
    v != null ? String(toDisplayLength(v, lengthUnit)) : "";

  const [date, setDate] = useState(existing?.date ?? defaultDate);
  const [waist, setWaist] = useState(fmt(existing?.waistCm));
  const [chest, setChest] = useState(fmt(existing?.chestCm));
  const [arm, setArm] = useState(fmt(existing?.armCm));
  const [shoulders, setShoulders] = useState(fmt(existing?.shouldersCm));
  const [hips, setHips] = useState(fmt(existing?.hipsCm));
  const [thigh, setThigh] = useState(fmt(existing?.thighCm));
  const [bodyFat, setBodyFat] = useState(
    existing?.bodyFatPct != null ? String(existing.bodyFatPct) : ""
  );

  const parseLen = (s: string) =>
    s.trim() === "" ? null : fromInputLength(Number(s), lengthUnit);

  return (
    <DialogContent title="Body measurements" subtitle="Composition">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            id: existing?.id,
            date,
            waistCm: parseLen(waist),
            chestCm: parseLen(chest),
            armCm: parseLen(arm),
            shouldersCm: parseLen(shoulders),
            hipsCm: parseLen(hips),
            thighCm: parseLen(thigh),
            bodyFatPct: bodyFat.trim() === "" ? null : Number(bodyFat),
          });
        }}
        className="space-y-3"
      >
        <div>
          <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
            Date
          </label>
          <Input
            type="date"
            required
            max={todayKeyForInput()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="meas-waist"
              className="block text-xs font-semibold text-[var(--fp-muted)] mb-1"
            >
              Waist ({lengthUnit})
            </label>
            <Input
              id="meas-waist"
              type="number"
              step="0.1"
              value={waist}
              onChange={(e) => setWaist(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="meas-chest"
              className="block text-xs font-semibold text-[var(--fp-muted)] mb-1"
            >
              Chest ({lengthUnit})
            </label>
            <Input
              id="meas-chest"
              type="number"
              step="0.1"
              value={chest}
              onChange={(e) => setChest(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="meas-arms"
              className="block text-xs font-semibold text-[var(--fp-muted)] mb-1"
            >
              Arms ({lengthUnit})
            </label>
            <Input
              id="meas-arms"
              type="number"
              step="0.1"
              value={arm}
              onChange={(e) => setArm(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="meas-shoulders"
              className="block text-xs font-semibold text-[var(--fp-muted)] mb-1"
            >
              Shoulders ({lengthUnit})
            </label>
            <Input
              id="meas-shoulders"
              type="number"
              step="0.1"
              value={shoulders}
              onChange={(e) => setShoulders(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="meas-hips"
              className="block text-xs font-semibold text-[var(--fp-muted)] mb-1"
            >
              Hips ({lengthUnit})
            </label>
            <Input
              id="meas-hips"
              type="number"
              step="0.1"
              value={hips}
              onChange={(e) => setHips(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="meas-thighs"
              className="block text-xs font-semibold text-[var(--fp-muted)] mb-1"
            >
              Thighs ({lengthUnit})
            </label>
            <Input
              id="meas-thighs"
              type="number"
              step="0.1"
              value={thigh}
              onChange={(e) => setThigh(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="meas-bf"
            className="block text-xs font-semibold text-[var(--fp-muted)] mb-1"
          >
            Body fat % (optional)
          </label>
          <Input
            id="meas-bf"
            type="number"
            step="0.1"
            min="3"
            max="65"
            placeholder="e.g. 22.5"
            value={bodyFat}
            onChange={(e) => setBodyFat(e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full">
          Save measurements
        </Button>
      </form>
    </DialogContent>
  );
}

function todayKeyForInput() {
  return getLocalDateKey();
}
