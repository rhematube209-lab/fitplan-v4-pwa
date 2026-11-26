"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Copy,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { Badge, Progress } from "@/components/ui/progress";
import {
  PROTEIN_ALTERNATIVES,
  V4_FOUR_MEAL_SLOTS,
  V4_THREE_MEAL_SLOTS,
  V4_TWO_MEAL_SHAKE_SLOTS,
  V4_TWO_MEAL_SLOTS,
} from "@/data/defaults";
import {
  calculateFoodNutrition,
  calculateSoraaNutrition,
  roundTo,
} from "@/lib/nutrition";
import { createUid } from "@/lib/utils";
import type {
  FoodItem,
  FoodPrepState,
  FoodUnitBasis,
  MealScheduleType,
} from "@/types/fitplan";

export default function NutritionPage() {
  const {
    dataset,
    allFoods,
    selectedDate,
    openQuickAction,
    deleteMeal,
    duplicateMeal,
    deleteMealPreset,
    upsertCustomFood,
    deleteCustomFood,
    updateMealPlanSlots,
    regenerateShoppingFromMealPlan,
    setSoyGrams,
    upsertMeal,
  } = useFitplan();

  const [tab, setTab] = useState<"log" | "foods" | "soraa" | "planner">("log");
  const [foodQuery, setFoodQuery] = useState("");
  const [prepFilter, setPrepFilter] = useState<"all" | "raw_dry" | "cooked">(
    "all"
  );
  const [ethiopianOnly, setEthiopianOnly] = useState(false);
  const [customFoodDialog, setCustomFoodDialog] = useState<FoodItem | null>(
    null
  );
  const [portionScale, setPortionScale] = useState(1);

  const dayMeals = useMemo(
    () =>
      dataset.meals
        .filter((m) => m.date === selectedDate)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [dataset.meals, selectedDate]
  );

  const totals = useMemo(() => {
    const sum = (
      key:
        | "totalCalories"
        | "totalProteinG"
        | "totalCarbsG"
        | "totalFatG"
        | "totalFiberG"
    ) =>
      roundTo(
        dayMeals.reduce((acc, m) => acc + (m[key] ?? 0), 0),
        1
      );
    return {
      cal: Math.round(sum("totalCalories")),
      protein: sum("totalProteinG"),
      carbs: sum("totalCarbsG"),
      fat: sum("totalFatG"),
      fiber: sum("totalFiberG"),
    };
  }, [dayMeals]);

  const frequentFoods = useMemo(() => {
    const counts = new Map<string, { name: string; count: number; foodId?: string }>();
    for (const m of dataset.meals) {
      for (const item of m.items) {
        const key = item.foodId || item.foodName.toLowerCase();
        const prev = counts.get(key);
        counts.set(key, {
          name: item.foodName,
          foodId: item.foodId,
          count: (prev?.count ?? 0) + 1,
        });
      }
    }
    return Array.from(counts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [dataset.meals]);

  const filteredFoods = useMemo(() => {
    const q = foodQuery.trim().toLowerCase();
    return allFoods.filter((f) => {
      if (ethiopianOnly && !f.isEthiopian) return false;
      if (
        prepFilter === "raw_dry" &&
        !["raw", "dry"].includes(f.prepState)
      ) {
        return false;
      }
      if (
        prepFilter === "cooked" &&
        !["cooked", "prepared", "ready"].includes(f.prepState)
      ) {
        return false;
      }
      if (
        q &&
        !f.name.toLowerCase().includes(q) &&
        !f.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allFoods, foodQuery, prepFilter, ethiopianOnly]);

  const soraaCalc = useMemo(
    () => calculateSoraaNutrition(dataset.soyCalculatorGrams),
    [dataset.soyCalculatorGrams]
  );

  const foodsById = useMemo(
    () => new Map(allFoods.map((f) => [f.id, f])),
    [allFoods]
  );

  const mealPlanTotals = useMemo(() => {
    return dataset.mealPlanSlots.map((slot) => {
      let cal = 0;
      let protein = 0;
      let carbs = 0;
      let fat = 0;
      for (const item of slot.items) {
        const f = item.foodId ? foodsById.get(item.foodId) : undefined;
        if (f) {
          const scaledGrams = item.grams * portionScale;
          const calc = calculateFoodNutrition(f, scaledGrams, "g");
          cal += calc.calories ?? 0;
          protein += calc.proteinG ?? 0;
          carbs += calc.carbsG ?? 0;
          fat += calc.fatG ?? 0;
        }
      }
      return {
        slot,
        cal: Math.round(cal),
        protein: roundTo(protein, 1),
        carbs: roundTo(carbs, 1),
        fat: roundTo(fat, 1),
      };
    });
  }, [dataset.mealPlanSlots, foodsById, portionScale]);

  const planTotalSummary = useMemo(
    () =>
      mealPlanTotals.reduce(
        (acc, x) => ({
          cal: acc.cal + x.cal,
          protein: roundTo(acc.protein + x.protein, 1),
        }),
        { cal: 0, protein: 0 }
      ),
    [mealPlanTotals]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">Nutrition</h1>
          <p className="text-xs text-[var(--fp-muted)]">
            Track meals, Ethiopian food DB, Soraa lab values & meal planner
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => openQuickAction({ type: "meal", date: selectedDate })}
        >
          <Plus className="h-4 w-4" /> Log Meal
        </Button>
      </div>

      {/* Macro Overview */}
      <Card accentTop>
        <CardHeader className="mb-2">
          <CardTitle>Intake on {selectedDate}</CardTitle>
          <span className="text-xs text-[var(--fp-muted)]">
            {dayMeals.length} meals
          </span>
        </CardHeader>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <div className="text-[11px] text-[var(--fp-muted)]">Calories</div>
            <div className="text-lg font-bold tabular-nums">
              {totals.cal} / {dataset.goals.dailyCalories}
            </div>
            <Progress
              value={
                (totals.cal / Math.max(1, dataset.goals.dailyCalories)) * 100
              }
              className="mt-1"
            />
          </div>
          <div>
            <div className="text-[11px] text-[var(--fp-muted)]">Protein</div>
            <div className="text-lg font-bold tabular-nums">
              {totals.protein} / {dataset.goals.dailyProteinG} g
            </div>
            <Progress
              value={
                (totals.protein / Math.max(1, dataset.goals.dailyProteinG)) * 100
              }
              className="mt-1"
            />
          </div>
          <div>
            <div className="text-[11px] text-[var(--fp-muted)]">Carbs</div>
            <div className="text-lg font-bold tabular-nums">
              {totals.carbs} / {dataset.goals.dailyCarbsG} g
            </div>
            <Progress
              value={
                (totals.carbs / Math.max(1, dataset.goals.dailyCarbsG)) * 100
              }
              indicatorClassName="bg-[var(--fp-blue)]"
              className="mt-1"
            />
          </div>
          <div>
            <div className="text-[11px] text-[var(--fp-muted)]">Fat</div>
            <div className="text-lg font-bold tabular-nums">
              {totals.fat} / {dataset.goals.dailyFatG} g
            </div>
            <Progress
              value={(totals.fat / Math.max(1, dataset.goals.dailyFatG)) * 100}
              indicatorClassName="bg-[var(--fp-orange)]"
              className="mt-1"
            />
          </div>
        </div>
        {totals.fiber > 0 && (
          <div className="text-[11px] text-[var(--fp-muted)] mt-2">
            Dietary fiber logged: <strong>{totals.fiber} g</strong>
          </div>
        )}
      </Card>

      {/* Sub-navigation */}
      <div className="grid grid-cols-4 gap-1 bg-[var(--fp-card)] border border-[var(--fp-line)] p-1 rounded-xl">
        {(
          [
            ["log", "Meals"],
            ["foods", "Food DB"],
            ["soraa", "Soraa Lab"],
            ["planner", "Planner"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`min-h-[38px] rounded-lg text-xs font-bold cursor-pointer ${
              tab === k
                ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)]"
                : "text-[var(--fp-muted)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "log" && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="mb-2">
              <CardTitle>Logged meals ({selectedDate})</CardTitle>
              <Button
                size="sm"
                variant="ghost"
                className="text-[var(--fp-accent)]"
                onClick={() =>
                  openQuickAction({ type: "meal", date: selectedDate })
                }
              >
                + Add
              </Button>
            </CardHeader>
            {dayMeals.length === 0 ? (
              <p className="text-xs text-[var(--fp-muted)] py-2">
                No meals logged on {selectedDate}.
              </p>
            ) : (
              <div className="divide-y divide-[var(--fp-line)]">
                {dayMeals.map((m) => (
                  <div
                    key={m.id}
                    className="py-2.5 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold">{m.name}</span>
                        <Badge variant="muted">{m.category}</Badge>
                      </div>
                      <div className="text-[11px] text-[var(--fp-muted)] mt-0.5 tabular-nums">
                        {m.time} · {m.totalCalories ?? "–"} kcal ·{" "}
                        {m.totalProteinG ?? "–"}g P · {m.totalCarbsG ?? "–"}g C ·{" "}
                        {m.totalFatG ?? "–"}g F
                      </div>
                      {m.notes && (
                        <p className="text-[11px] text-[var(--fp-muted)] mt-0.5">
                          {m.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={`Edit ${m.name}`}
                        onClick={() =>
                          openQuickAction({
                            type: "meal",
                            date: selectedDate,
                            editMeal: m,
                          })
                        }
                        className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Duplicate ${m.name}`}
                        onClick={() => duplicateMeal(m.id, selectedDate)}
                        className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-muted)] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${m.name}`}
                        onClick={() => deleteMeal(m.id)}
                        className="p-2 rounded-lg hover:bg-[var(--fp-card2)] text-[var(--fp-danger)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {frequentFoods.length > 0 && (
            <Card>
              <CardHeader className="mb-2">
                <CardTitle>Frequent & recent foods</CardTitle>
              </CardHeader>
              <div className="flex flex-wrap gap-2">
                {frequentFoods.map((ff) => (
                  <Button
                    key={ff.name}
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      openQuickAction({
                        type: "meal",
                        date: selectedDate,
                        prefillFoodId: ff.foodId,
                      })
                    }
                  >
                    + {ff.name}
                  </Button>
                ))}
              </div>
            </Card>
          )}

          <Card>
            <CardHeader className="mb-2">
              <CardTitle>Saved meal presets</CardTitle>
            </CardHeader>
            {dataset.mealPresets.length === 0 ? (
              <p className="text-xs text-[var(--fp-muted)]">
                Check &ldquo;Save as reusable meal preset&rdquo; when logging a
                meal to save it here.
              </p>
            ) : (
              <div className="divide-y divide-[var(--fp-line)]">
                {dataset.mealPresets.map((p) => (
                  <div
                    key={p.id}
                    className="py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{p.name}</div>
                      <div className="text-[11px] text-[var(--fp-muted)]">
                        {p.calories ?? "–"} kcal · {p.proteinG ?? "–"} g protein
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          openQuickAction({
                            type: "meal",
                            date: selectedDate,
                            prefillPresetId: p.id,
                          })
                        }
                      >
                        Log
                      </Button>
                      <button
                        type="button"
                        aria-label={`Delete preset ${p.name}`}
                        onClick={() => deleteMealPreset(p.id)}
                        className="p-2 text-[var(--fp-danger)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === "foods" && (
        <div className="space-y-3">
          <Card className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Ethiopian & Staple Food Database</CardTitle>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  setCustomFoodDialog({
                    id: createUid("cf"),
                    name: "",
                    category: "Custom",
                    isEthiopian: true,
                    isCustom: true,
                    prepState: "cooked",
                    unitBasis: "100g",
                    servingLabel: "100 g",
                    servingGrams: 100,
                    caloriesPer100: 150,
                    proteinPer100: 10,
                    carbsPer100: 15,
                    fatPer100: 5,
                    fiberPer100: 2,
                    isEstimate: true,
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" /> Custom Food
              </Button>
            </div>

            <div className="relative">
              <Input
                placeholder="Search injera, shiro, misir, kik alicha, gomen, tibs, doro wot, kitfo, soraa..."
                value={foodQuery}
                onChange={(e) => setFoodQuery(e.target.value)}
                className="pl-9"
              />
              <Search className="h-4 w-4 text-[var(--fp-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={prepFilter}
                onChange={(e) =>
                  setPrepFilter(e.target.value as "all" | "raw_dry" | "cooked")
                }
                className="w-auto min-w-[160px]"
              >
                <option value="all">All weights (raw & cooked)</option>
                <option value="cooked">Cooked / prepared only</option>
                <option value="raw_dry">Raw / dry only</option>
              </Select>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer px-2">
                <input
                  type="checkbox"
                  checked={ethiopianOnly}
                  onChange={(e) => setEthiopianOnly(e.target.checked)}
                  className="h-4 w-4 accent-[var(--fp-accent)]"
                />
                Ethiopian foods only
              </label>
              <span className="text-xs text-[var(--fp-muted)] ml-auto">
                {filteredFoods.length} items
              </span>
            </div>
          </Card>

          <div className="space-y-2">
            {filteredFoods.map((food) => (
              <Card key={food.id} className="p-3.5 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold">{food.name}</span>
                      <Badge variant="muted">{food.prepState}</Badge>
                      {food.isLabVerified ? (
                        <Badge>Lab report</Badge>
                      ) : food.isEstimate ? (
                        <Badge variant="warning">Estimate</Badge>
                      ) : null}
                      {food.isCustom && <Badge>Custom</Badge>}
                    </div>
                    <div className="text-xs text-[var(--fp-muted)] tabular-nums mt-1">
                      Per {food.unitBasis}:{" "}
                      <strong>{food.caloriesPer100} kcal</strong> ·{" "}
                      <strong>{food.proteinPer100}g P</strong> ·{" "}
                      {food.carbsPer100}g C · {food.fatPer100}g F
                      {food.fiberPer100 != null
                        ? ` · ${food.fiberPer100}g fiber`
                        : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        openQuickAction({
                          type: "meal",
                          date: selectedDate,
                          prefillFoodId: food.id,
                        })
                      }
                    >
                      + Log
                    </Button>
                    {food.isCustom && (
                      <>
                        <button
                          type="button"
                          onClick={() => setCustomFoodDialog(food)}
                          className="p-2 text-[var(--fp-muted)] cursor-pointer"
                          aria-label={`Edit ${food.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCustomFood(food.id)}
                          className="p-2 text-[var(--fp-danger)] cursor-pointer"
                          aria-label={`Delete ${food.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {food.notes && (
                  <p className="text-[11px] text-[var(--fp-muted)]">
                    {food.notes}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "soraa" && (
        <Card accentTop className="space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle>Soraa Soya Powder Calculator</CardTitle>
              <p className="text-xs text-[var(--fp-muted)]">
                Lab-reported values per 100 g: 485.92 kcal · 48.04 g protein ·
                23.04 g fat · 21.60 g carbs
              </p>
            </div>
            <Badge>48.04% protein</Badge>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[11px] text-[var(--fp-muted)]">
                Serving size
              </div>
              <div className="text-3xl font-extrabold tabular-nums">
                {soraaCalc.grams} g
              </div>
            </div>
            <Input
              type="number"
              min="5"
              max="300"
              step="5"
              aria-label="Soraa grams input"
              value={soraaCalc.grams}
              onChange={(e) => setSoyGrams(Math.max(0, Number(e.target.value) || 0))}
              className="max-w-[110px]"
            />
          </div>

          <input
            type="range"
            min="10"
            max="150"
            step="5"
            aria-label="Soraa soya powder grams slider"
            value={Math.min(150, Math.max(10, soraaCalc.grams))}
            onChange={(e) => setSoyGrams(Number(e.target.value))}
            className="w-full accent-[var(--fp-accent)]"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="fp-mini p-3">
              <div className="text-[11px] text-[var(--fp-muted)]">Calories</div>
              <div className="text-xl font-bold tabular-nums">
                {soraaCalc.calories} kcal
              </div>
            </div>
            <div className="fp-mini p-3">
              <div className="text-[11px] text-[var(--fp-muted)]">Protein</div>
              <div className="text-xl font-bold tabular-nums text-[var(--fp-accent)]">
                {soraaCalc.protein} g
              </div>
            </div>
            <div className="fp-mini p-3">
              <div className="text-[11px] text-[var(--fp-muted)]">Fat</div>
              <div className="text-xl font-bold tabular-nums">
                {soraaCalc.fat} g
              </div>
            </div>
            <div className="fp-mini p-3">
              <div className="text-[11px] text-[var(--fp-muted)]">Carbs</div>
              <div className="text-xl font-bold tabular-nums">
                {soraaCalc.carbs} g
              </div>
            </div>
          </div>

          <div className="rounded-xl border-l-2 border-[var(--fp-accent)] bg-[var(--fp-accent-soft)] p-3 text-xs leading-relaxed">
            <strong>Preparation note:</strong> Confirm with the manufacturer
            whether this Soraa soya powder batch is heat-treated and ready to
            consume, or requires cooking before intake.
          </div>

          <Button
            className="w-full"
            onClick={() => {
              upsertMeal({
                id: createUid("meal"),
                name: `Soraa soya powder (${soraaCalc.grams} g)`,
                category: "shake",
                date: selectedDate,
                time: "18:30",
                items: [
                  {
                    id: createUid("mi"),
                    foodId: "soraa-soya-powder",
                    foodName: "Soraa soya powder",
                    quantity: soraaCalc.grams,
                    unit: "g",
                    gramsEquivalent: soraaCalc.grams,
                    calories: soraaCalc.calories,
                    proteinG: soraaCalc.protein,
                    carbsG: soraaCalc.carbs,
                    fatG: soraaCalc.fat,
                    fiberG: soraaCalc.fiber,
                  },
                ],
                totalCalories: soraaCalc.calories,
                totalProteinG: soraaCalc.protein,
                totalCarbsG: soraaCalc.carbs,
                totalFatG: soraaCalc.fat,
                totalFiberG: soraaCalc.fiber,
                notes: `${soraaCalc.grams} g dry Soraa powder (lab values). Confirm ready-to-consume prep.`,
              });
            }}
          >
            <Plus className="h-4 w-4" /> Log {soraaCalc.grams} g Soraa Serving
          </Button>
        </Card>
      )}

      {tab === "planner" && (
        <div className="space-y-4">
          <Card accentTop className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Daily & Weekly Meal Planner</CardTitle>
                <p className="text-xs text-[var(--fp-muted)]">
                  Estimated daily plan total:{" "}
                  <strong>{planTotalSummary.cal.toLocaleString()} kcal</strong>{" "}
                  · <strong>{planTotalSummary.protein} g protein</strong>
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  regenerateShoppingFromMealPlan();
                }}
              >
                <ShoppingBag className="h-3.5 w-3.5" /> Generate Grocery List
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {(
                [
                  ["two_meals_shake", "2 Meals + Shake", V4_TWO_MEAL_SHAKE_SLOTS],
                  ["two_meals", "2 Main Meals", V4_TWO_MEAL_SLOTS],
                  ["three_meals", "3 Meals/day", V4_THREE_MEAL_SLOTS],
                  ["four_meals", "4 Meals (V4)", V4_FOUR_MEAL_SLOTS],
                ] as const
              ).map(([type, label, template]) => (
                <Button
                  key={type}
                  size="sm"
                  variant={
                    dataset.preferences.mealScheduleType === type
                      ? "default"
                      : "secondary"
                  }
                  onClick={() =>
                    updateMealPlanSlots(
                      structuredClone(template),
                      type as MealScheduleType
                    )
                  }
                >
                  {label}
                </Button>
              ))}
              <Link href="/shopping">
                <Button size="sm" variant="outline" className="w-full">
                  Open Shopping List
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-[var(--fp-line)]">
              <span className="text-xs font-semibold">
                Portion scale multiplier: {Math.round(portionScale * 100)}%
              </span>
              <input
                type="range"
                min="0.7"
                max="1.3"
                step="0.05"
                value={portionScale}
                onChange={(e) => setPortionScale(Number(e.target.value))}
                className="w-40 accent-[var(--fp-accent)]"
              />
            </div>
          </Card>

          {mealPlanTotals.map(({ slot, cal, protein, carbs, fat }) => (
            <Card key={slot.id} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="h-9 w-9 rounded-xl bg-[var(--fp-card2)] grid place-items-center text-lg">
                    {slot.emoji}
                  </span>
                  <div>
                    <div className="text-[11px] text-[var(--fp-muted)]">
                      {slot.time}
                    </div>
                    <h3 className="text-sm font-bold">{slot.title}</h3>
                  </div>
                </div>
                <Badge>
                  {cal} kcal · {protein} g P
                </Badge>
              </div>
              <div className="divide-y divide-[var(--fp-line)] text-xs">
                {slot.items.map((item, idx) => (
                  <div key={idx} className="py-1.5 flex justify-between">
                    <span>{item.name}</span>
                    <span className="text-[var(--fp-muted)] tabular-nums">
                      {Math.round(item.grams * portionScale)}{" "}
                      {item.unit === "ml" ? "ml" : "g"}
                    </span>
                  </div>
                ))}
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="w-full"
                onClick={() => {
                  const builtItems = slot.items
                    .map((item) => {
                      const f = item.foodId
                        ? foodsById.get(item.foodId)
                        : undefined;
                      if (!f) return null;
                      const calc = calculateFoodNutrition(
                        f,
                        Math.round(item.grams * portionScale),
                        f.unitBasis === "100ml" ? "ml" : "g"
                      );
                      return { ...calc, id: createUid("mi") };
                    })
                    .filter((x): x is NonNullable<typeof x> => Boolean(x));
                  upsertMeal({
                    id: createUid("meal"),
                    name: slot.title,
                    category: slot.title.toLowerCase().includes("shake")
                      ? "shake"
                      : "meal",
                    date: selectedDate,
                    time: slot.time,
                    items: builtItems,
                    totalCalories: cal,
                    totalProteinG: protein,
                    totalCarbsG: carbs,
                    totalFatG: fat,
                    notes: `Logged from meal planner (${Math.round(
                      portionScale * 100
                    )}% portions).`,
                  });
                }}
              >
                <Sparkles className="h-3.5 w-3.5" /> Log This Planned Meal
              </Button>
            </Card>
          ))}

          <Card>
            <CardHeader className="mb-2">
              <CardTitle>Ethiopian & Budget-Friendly Protein Options</CardTitle>
            </CardHeader>
            <div className="divide-y divide-[var(--fp-line)] text-xs">
              {PROTEIN_ALTERNATIVES.map((alt) => (
                <div
                  key={alt.label}
                  className="py-2 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold">{alt.label}</div>
                    <div className="text-[11px] text-[var(--fp-muted)]">
                      {alt.budgetNote}
                    </div>
                  </div>
                  <Badge variant="muted">{alt.protein} protein</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Custom Food Modal */}
      {customFoodDialog && (
        <Dialog
          open={true}
          onOpenChange={(o) => !o && setCustomFoodDialog(null)}
        >
          <DialogContent
            title="Custom Food"
            subtitle="Nutrition per 100 g or 100 ml"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customFoodDialog.name.trim()) return;
                upsertCustomFood(customFoodDialog);
                setCustomFoodDialog(null);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Food name
                </label>
                <Input
                  required
                  placeholder="e.g. Homemade Chechebsa (light oil)"
                  value={customFoodDialog.name}
                  onChange={(e) =>
                    setCustomFoodDialog({
                      ...customFoodDialog,
                      name: e.target.value,
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                    State
                  </label>
                  <Select
                    value={customFoodDialog.prepState}
                    onChange={(e) =>
                      setCustomFoodDialog({
                        ...customFoodDialog,
                        prepState: e.target.value as FoodPrepState,
                      })
                    }
                  >
                    <option value="cooked">Cooked</option>
                    <option value="prepared">Prepared</option>
                    <option value="raw">Raw</option>
                    <option value="dry">Dry</option>
                    <option value="ready">Ready to eat</option>
                  </Select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                    Unit basis
                  </label>
                  <Select
                    value={customFoodDialog.unitBasis}
                    onChange={(e) =>
                      setCustomFoodDialog({
                        ...customFoodDialog,
                        unitBasis: e.target.value as FoodUnitBasis,
                      })
                    }
                  >
                    <option value="100g">Per 100 g</option>
                    <option value="100ml">Per 100 ml</option>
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
                    required
                    value={customFoodDialog.caloriesPer100}
                    onChange={(e) =>
                      setCustomFoodDialog({
                        ...customFoodDialog,
                        caloriesPer100: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                    Protein (g)
                  </label>
                  <Input
                    type="number"
                    step="any"
                    required
                    value={customFoodDialog.proteinPer100}
                    onChange={(e) =>
                      setCustomFoodDialog({
                        ...customFoodDialog,
                        proteinPer100: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                    Carbs (g)
                  </label>
                  <Input
                    type="number"
                    step="any"
                    required
                    value={customFoodDialog.carbsPer100}
                    onChange={(e) =>
                      setCustomFoodDialog({
                        ...customFoodDialog,
                        carbsPer100: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                    Fat (g)
                  </label>
                  <Input
                    type="number"
                    step="any"
                    required
                    value={customFoodDialog.fatPer100}
                    onChange={(e) =>
                      setCustomFoodDialog({
                        ...customFoodDialog,
                        fatPer100: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                Save Custom Food
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
