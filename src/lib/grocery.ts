import type { FoodItem, PlannedMealSlot, ShoppingItem } from "@/types/fitplan";
import { roundTo } from "@/lib/nutrition";

/**
 * Generates a 7-day categorized weekly grocery list from the user's active meal plan slots.
 */
export function generateWeeklyGroceryListFromMealPlan(
  slots: PlannedMealSlot[],
  foodsCatalog: FoodItem[],
  weekStart: string,
  existingCustomItems: ShoppingItem[] = []
): ShoppingItem[] {
  const byFoodId = new Map(foodsCatalog.map((f) => [f.id, f]));
  const aggregated = new Map<
    string,
    {
      name: string;
      grams: number;
      unit: string;
      category: string;
      estimatedEtbPerKg: number | null;
    }
  >();

  for (const slot of slots) {
    for (const item of slot.items) {
      const food = item.foodId ? byFoodId.get(item.foodId) : undefined;
      const key = (item.foodId || item.name).toLowerCase();
      const weeklyGrams = item.grams * 7;
      const prev = aggregated.get(key);
      if (prev) {
        prev.grams += weeklyGrams;
      } else {
        aggregated.set(key, {
          name: food?.name ?? item.name,
          grams: weeklyGrams,
          unit: food?.unitBasis === "100ml" ? "ml" : "g",
          category: mapFoodCategoryToShoppingCategory(food?.category),
          estimatedEtbPerKg: food?.estimatedEtbPerKg ?? null,
        });
      }
    }
  }

  const now = new Date().toISOString();
  const generated: ShoppingItem[] = Array.from(aggregated.entries()).map(
    ([key, entry], idx) => {
      const quantity =
        entry.grams >= 1000
          ? `${roundTo(entry.grams / 1000, 2)} ${entry.unit === "ml" ? "L" : "kg"}`
          : `${Math.round(entry.grams)} ${entry.unit}`;
      const estimatedPriceEtb =
        entry.estimatedEtbPerKg != null
          ? Math.round((entry.grams / 1000) * entry.estimatedEtbPerKg)
          : null;

      return {
        id: `shop-gen-${weekStart}-${idx}-${key.replace(/[^a-z0-9]/g, "")}`,
        name: entry.name,
        quantity,
        category: entry.category,
        purchased: false,
        estimatedPriceEtb,
        isCustom: false,
        weekStart,
        updatedAt: now,
      };
    }
  );

  return [...generated, ...existingCustomItems.filter((i) => i.isCustom)];
}

function mapFoodCategoryToShoppingCategory(category?: string): string {
  if (!category) return "Pantry";
  if (["Meat & Fish", "Eggs & Dairy", "Ethiopian Dishes"].includes(category)) {
    return "Proteins & Dairy";
  }
  if (["Ethiopian Vegetables", "Vegetables", "Fruits & Fats"].includes(category)) {
    return "Produce";
  }
  if (["Ethiopian Staples", "Ethiopian Stews", "Grains", "Legumes"].includes(category)) {
    return "Grains & Legumes";
  }
  return "Supplements & Pantry";
}
