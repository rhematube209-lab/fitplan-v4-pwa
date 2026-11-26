import type {
  ActivityLevel,
  FitnessObjective,
  FoodItem,
  FoodQuantityUnit,
  MealEntryItem,
  Sex,
  WeightUnit,
  LengthUnit,
  VolumeUnit,
} from "@/types/fitplan";

export const SORAA_PER_100G = {
  calories: 485.92,
  protein: 48.04,
  fat: 23.04,
  carbs: 21.6,
  fiber: 9.0,
} as const;

export function roundTo(value: number, decimals = 1): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function calculateSoraaNutrition(grams: number) {
  const safeGrams = Math.max(0, grams);
  const ratio = safeGrams / 100;
  return {
    grams: safeGrams,
    calories: Math.round(SORAA_PER_100G.calories * ratio),
    caloriesExact: roundTo(SORAA_PER_100G.calories * ratio, 2),
    protein: roundTo(SORAA_PER_100G.protein * ratio, 2),
    fat: roundTo(SORAA_PER_100G.fat * ratio, 2),
    carbs: roundTo(SORAA_PER_100G.carbs * ratio, 2),
    fiber: roundTo(SORAA_PER_100G.fiber * ratio, 1),
  };
}

export function calculateFoodNutrition(
  food: FoodItem,
  quantity: number,
  unit: FoodQuantityUnit
): Omit<MealEntryItem, "id"> {
  const safeQty = Math.max(0, quantity);
  const gramsEquivalent =
    unit === "serving" ? safeQty * food.servingGrams : safeQty;
  const factor = gramsEquivalent / 100;
  return {
    foodId: food.id,
    foodName: food.name,
    quantity: safeQty,
    unit,
    gramsEquivalent: roundTo(gramsEquivalent, 1),
    calories: roundTo(food.caloriesPer100 * factor, 1),
    proteinG: roundTo(food.proteinPer100 * factor, 1),
    carbsG: roundTo(food.carbsPer100 * factor, 1),
    fatG: roundTo(food.fatPer100 * factor, 1),
    fiberG:
      food.fiberPer100 != null ? roundTo(food.fiberPer100 * factor, 1) : null,
  };
}

export function sumMealItems(items: MealEntryItem[]) {
  if (!items.length) {
    return {
      totalCalories: null,
      totalProteinG: null,
      totalCarbsG: null,
      totalFatG: null,
      totalFiberG: null,
    };
  }
  const sumNullable = (
    key: "calories" | "proteinG" | "carbsG" | "fatG" | "fiberG"
  ) => {
    const valid = items
      .map((item) => item[key])
      .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
    if (!valid.length) return null;
    return roundTo(
      valid.reduce((acc, v) => acc + v, 0),
      1
    );
  };
  return {
    totalCalories: sumNullable("calories"),
    totalProteinG: sumNullable("proteinG"),
    totalCarbsG: sumNullable("carbsG"),
    totalFatG: sumNullable("fatG"),
    totalFiberG: sumNullable("fiberG"),
  };
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
};

export interface MacroEstimateInput {
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  gymDaysPerWeek: number;
  objective: FitnessObjective;
}

export interface MacroEstimateResult {
  bmr: number;
  tdee: number;
  dailyCalories: number;
  dailyProteinG: number;
  dailyCarbsG: number;
  dailyFatG: number;
  dailyWaterMl: number;
  note: string;
}

/**
 * Estimates BMR (Mifflin-St Jeor), TDEE (activity + light gym adjustment),
 * and safe calorie/macro targets. Never recommends extreme deficits below 1,200 kcal (female/other)
 * or 1,500 kcal (male) without explicit manual adjustment.
 */
export function estimateNutritionTargets(
  input: MacroEstimateInput
): MacroEstimateResult {
  const sexOffset =
    input.sex === "male" ? 5 : input.sex === "female" ? -161 : -78;
  const bmr = Math.round(
    10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + sexOffset
  );

  // Add modest training expenditure (~45 kcal/day per weekly resistance session) on top of non-gym activity factor
  const trainingBonus = Math.min(7, Math.max(0, input.gymDaysPerWeek)) * 45;
  const tdee = Math.round(
    bmr * ACTIVITY_MULTIPLIERS[input.activityLevel] + trainingBonus
  );

  let delta = 0;
  if (input.objective === "lose_fat") delta = -450;
  else if (input.objective === "recomposition") delta = -250;
  else if (input.objective === "build_muscle") delta = 220;
  else if (input.objective === "endurance") delta = 100;

  const floorCalories = input.sex === "male" ? 1500 : 1200;
  const dailyCalories = Math.max(floorCalories, Math.round((tdee + delta) / 10) * 10);

  // Protein: ~1.8g/kg for recomposition/fat loss, ~1.7g/kg for muscle, bounded reasonably for higher BMI
  const effectiveWeightForProtein = Math.min(input.weightKg, 110);
  const proteinPerKg =
    input.objective === "recomposition" || input.objective === "lose_fat"
      ? 1.85
      : input.objective === "build_muscle"
        ? 1.8
        : 1.5;
  const dailyProteinG = Math.round(
    Math.max(70, Math.min(240, effectiveWeightForProtein * proteinPerKg))
  );

  // Fat: ~28% of calories (minimum ~45g for hormonal health)
  const dailyFatG = Math.max(45, Math.round((dailyCalories * 0.275) / 9));

  // Remaining calories to carbohydrates
  const remainingCalories = Math.max(
    160,
    dailyCalories - dailyProteinG * 4 - dailyFatG * 9
  );
  const dailyCarbsG = Math.round(remainingCalories / 4);

  // Water: ~30-35 ml per kg, capped safely
  const dailyWaterMl = Math.min(
    4500,
    Math.max(2000, Math.round((input.weightKg * 30) / 100) * 100)
  );

  return {
    bmr,
    tdee,
    dailyCalories,
    dailyProteinG,
    dailyCarbsG,
    dailyFatG,
    dailyWaterMl,
    note: "These values are starting estimates from the Mifflin-St Jeor equation and typical activity multipliers. Monitor trends for 2–3 weeks and adjust gradually.",
  };
}

export function formatWeight(kg: number, unit: WeightUnit): string {
  if (unit === "lb") return `${roundTo(kg * 2.20462, 1)} lb`;
  return `${roundTo(kg, 1)} kg`;
}

export function toDisplayWeight(kg: number, unit: WeightUnit): number {
  return unit === "lb" ? roundTo(kg * 2.20462, 1) : roundTo(kg, 1);
}

export function fromInputWeight(val: number, unit: WeightUnit): number {
  return unit === "lb" ? roundTo(val / 2.20462, 2) : val;
}

export function formatLength(cm: number, unit: LengthUnit): string {
  if (unit === "in") return `${roundTo(cm / 2.54, 1)} in`;
  return `${roundTo(cm, 1)} cm`;
}

export function toDisplayLength(cm: number, unit: LengthUnit): number {
  return unit === "in" ? roundTo(cm / 2.54, 1) : roundTo(cm, 1);
}

export function fromInputLength(val: number, unit: LengthUnit): number {
  return unit === "in" ? roundTo(val * 2.54, 2) : val;
}

export function formatVolume(ml: number, unit: VolumeUnit): string {
  if (unit === "oz") return `${roundTo(ml / 29.5735, 1)} oz`;
  return `${Math.round(ml)} ml`;
}
