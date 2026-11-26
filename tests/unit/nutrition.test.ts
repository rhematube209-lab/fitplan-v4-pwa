import { describe, expect, it } from "vitest";
import { SYSTEM_FOODS } from "@/data/foods";
import {
  calculateFoodNutrition,
  calculateSoraaNutrition,
  estimateNutritionTargets,
  fromInputWeight,
  toDisplayWeight,
} from "@/lib/nutrition";

describe("Nutrition & Soraa calculations", () => {
  it("calculates Soraa soya powder lab values accurately for 50g and 100g", () => {
    const per50 = calculateSoraaNutrition(50);
    expect(per50.calories).toBe(243);
    expect(per50.protein).toBe(24.02);
    expect(per50.fat).toBe(11.52);
    expect(per50.carbs).toBe(10.8);

    const per100 = calculateSoraaNutrition(100);
    expect(per100.caloriesExact).toBe(485.92);
    expect(per100.protein).toBe(48.04);
    expect(per100.fat).toBe(23.04);
    expect(per100.carbs).toBe(21.6);
  });

  it("includes required Ethiopian and staple foods with raw/cooked distinctions", () => {
    const names = SYSTEM_FOODS.map((f) => f.name.toLowerCase()).join(" | ");
    for (const required of [
      "teff injera",
      "shiro wot",
      "misir wot",
      "kik alicha",
      "gomen",
      "atkilt",
      "firfir",
      "tibs",
      "doro wot",
      "kitfo",
      "ful",
      "boiled egg",
      "chickpeas",
      "lentils",
      "beans",
      "chicken breast",
      "lean beef",
      "tuna",
      "milk",
      "yogurt",
      "oats",
      "avocado",
      "banana",
      "soraa soya powder",
    ]) {
      expect(names).toContain(required);
    }

    const rawChicken = SYSTEM_FOODS.find((f) => f.id === "chicken-breast-raw");
    const cookedChicken = SYSTEM_FOODS.find(
      (f) => f.id === "chicken-breast-cooked"
    );
    expect(rawChicken?.prepState).toBe("raw");
    expect(cookedChicken?.prepState).toBe("cooked");
    expect(cookedChicken!.proteinPer100).toBeGreaterThan(
      rawChicken!.proteinPer100
    );
  });

  it("scales food nutrition across grams, ml, and servings", () => {
    const eggs = SYSTEM_FOODS.find((f) => f.id === "boiled-egg")!;
    const threeEggs = calculateFoodNutrition(eggs, 3, "serving");
    expect(threeEggs.gramsEquivalent).toBe(150);
    expect(threeEggs.calories).toBe(232.5);
    expect(threeEggs.proteinG).toBe(18.9);

    const milk = SYSTEM_FOODS.find((f) => f.id === "low-fat-milk")!;
    const glass = calculateFoodNutrition(milk, 250, "ml");
    expect(glass.calories).toBe(115);
    expect(glass.proteinG).toBe(8.5);
  });

  it("estimates safe BMR/TDEE calorie and macro targets via Mifflin-St Jeor", () => {
    const res = estimateNutritionTargets({
      age: 30,
      sex: "male",
      heightCm: 188,
      weightKg: 102,
      activityLevel: "sedentary",
      gymDaysPerWeek: 5,
      objective: "recomposition",
    });
    expect(res.bmr).toBe(2050);
    expect(res.dailyCalories).toBeGreaterThanOrEqual(2200);
    expect(res.dailyCalories).toBeLessThanOrEqual(2800);
    expect(res.dailyProteinG).toBeGreaterThanOrEqual(160);

    // Unsafe calorie floor check for smaller female in fat loss
    const floorCheck = estimateNutritionTargets({
      age: 40,
      sex: "female",
      heightCm: 152,
      weightKg: 48,
      activityLevel: "sedentary",
      gymDaysPerWeek: 1,
      objective: "lose_fat",
    });
    expect(floorCheck.dailyCalories).toBeGreaterThanOrEqual(1200);
  });

  it("converts kg and lb cleanly", () => {
    expect(toDisplayWeight(100, "lb")).toBeCloseTo(220.5, 1);
    expect(fromInputWeight(220.46, "lb")).toBeCloseTo(100, 1);
  });
});
