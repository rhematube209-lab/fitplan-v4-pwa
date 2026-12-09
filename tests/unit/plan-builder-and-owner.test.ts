import { describe, expect, it } from "vitest";
import { createStarterDatasetForUser } from "@/data/defaults";
import { SYSTEM_EXERCISES } from "@/data/exercises";
import { SYSTEM_FOODS } from "@/data/foods";
import { isOwnerEmail, OWNER_EMAIL } from "@/lib/owner";
import {
  buildPersonalizedMealPlan,
  buildPersonalizedWorkoutProgram,
  buildWorkoutProgramFromTemplate,
  detectActivePlanTemplateId,
  WEEKLY_PLAN_TEMPLATES,
} from "@/lib/plan-builder";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe("Owner V4 provisioning vs independent registered user plans", () => {
  it("detects the owner email case-insensitively and separates starter datasets", () => {
    expect(isOwnerEmail(OWNER_EMAIL)).toBe(true);
    expect(isOwnerEmail(" TameruMengesha209@gmail.com ")).toBe(true);
    expect(isOwnerEmail("alex@example.com")).toBe(false);
    expect(isOwnerEmail("")).toBe(false);

    const ownerData = createStarterDatasetForUser(
      "00000000-0000-4000-8000-000000000001",
      OWNER_EMAIL,
      "Tamer"
    );
    expect(ownerData.profile.onboardingCompleted).toBe(true);
    expect(ownerData.goals.dailyCalories).toBe(2450);
    expect(ownerData.goals.dailyProteinG).toBe(185);
    expect(ownerData.workoutProgram.some((d) => d.exercises.length > 0)).toBe(
      true
    );
    expect(ownerData.mealPlanSlots.length).toBeGreaterThan(0);

    const newUserData = createStarterDatasetForUser(
      "00000000-0000-4000-8000-000000000002",
      "alex@example.com",
      "Alex"
    );
    expect(newUserData.profile.fullName).toBe("Alex");
    expect(newUserData.profile.onboardingCompleted).toBe(false);
    expect(newUserData.goals.dailyCalories).toBe(2000);
    expect(newUserData.goals.targetWeightKg).toBe(70);
    expect(newUserData.mealPlanSlots).toHaveLength(0);
    expect(
      newUserData.workoutProgram.every((d) => d.exercises.length === 0)
    ).toBe(true);
    expect(newUserData.habits.every((h) => UUID_RE.test(h.id))).toBe(true);
  });

  it("generates personalized workout splits on chosen days with valid catalog exercises", () => {
    const validIds = new Set(SYSTEM_EXERCISES.map((e) => e.id));
    const threeDay = buildPersonalizedWorkoutProgram({
      availableDays: [0, 2, 4],
      objective: "build_muscle",
      experience: "intermediate",
    });

    expect(threeDay).toHaveLength(7);
    expect(threeDay.filter((d) => !d.isRestDay).map((d) => d.dayIndex)).toEqual([
      0, 2, 4,
    ]);
    for (const day of threeDay) {
      for (const ex of day.exercises) {
        expect(validIds.has(ex.exerciseId ?? "")).toBe(true);
      }
    }

    const fourDay = buildPersonalizedWorkoutProgram({
      availableDays: [1, 3, 4, 6],
      objective: "lose_fat",
      experience: "beginner",
    });
    expect(fourDay.filter((d) => !d.isRestDay).map((d) => d.dayIndex)).toEqual([
      1, 3, 4, 6,
    ]);
  });

  it("supports all 3/4/5/6-day templates with mid-week rest and Beginner/Intermediate/Advanced scaling", () => {
    const byId = new Map(SYSTEM_EXERCISES.map((e) => [e.id, e]));
    expect(WEEKLY_PLAN_TEMPLATES.map((t) => t.id)).toEqual([
      "v4_balanced",
      "ppl_6",
      "ppl_ul_5",
      "classic_5",
      "upper_lower_4",
      "full_body_3",
    ]);

    for (const tpl of WEEKLY_PLAN_TEMPLATES) {
      const beginner = buildWorkoutProgramFromTemplate(tpl.id, "beginner");
      const intermediate = buildWorkoutProgramFromTemplate(tpl.id, "intermediate");
      const advanced = buildWorkoutProgramFromTemplate(tpl.id, "advanced");

      expect(detectActivePlanTemplateId(beginner)).toBe(tpl.id);
      expect(detectActivePlanTemplateId(intermediate)).toBe(tpl.id);
      expect(detectActivePlanTemplateId(advanced)).toBe(tpl.id);

      const firstTrainingIdx = beginner.findIndex((d) => !d.isRestDay);
      expect(firstTrainingIdx).toBeGreaterThanOrEqual(0);
      expect(beginner[firstTrainingIdx].exercises[0].targetSets).toBe(2);
      expect(intermediate[firstTrainingIdx].exercises[0].targetSets).toBe(3);
      expect(advanced[firstTrainingIdx].exercises[0].targetSets).toBe(4);

      for (const day of intermediate) {
        for (const ex of day.exercises) {
          const cat = byId.get(ex.exerciseId ?? "");
          expect(cat, `Missing catalog ID ${ex.exerciseId} in ${tpl.id}`).toBeDefined();
          expect(cat?.name).toBe(ex.name);
        }
      }
    }

    // Confirm mid-week rest placement for 5-day and 4-day templates
    const pplUl5 = buildWorkoutProgramFromTemplate("ppl_ul_5", "intermediate");
    expect(pplUl5[3].isRestDay).toBe(true); // Thursday rest
    expect(pplUl5[6].isRestDay).toBe(true); // Sunday rest

    const classic5 = buildWorkoutProgramFromTemplate("classic_5", "intermediate");
    expect(classic5[3].isRestDay).toBe(true); // Thursday rest
    expect(classic5[6].isRestDay).toBe(true); // Sunday rest

    const upperLower4 = buildWorkoutProgramFromTemplate("upper_lower_4", "intermediate");
    expect(upperLower4[2].isRestDay).toBe(true); // Wednesday rest
    expect(upperLower4[5].isRestDay).toBe(true);
    expect(upperLower4[6].isRestDay).toBe(true);
  });

  it("generates personalized meal plans respecting dietary preferences and schedule", () => {
    const validFoods = new Set(SYSTEM_FOODS.map((f) => f.id));
    const vegPlan = buildPersonalizedMealPlan({
      dailyCalories: 1900,
      dailyProteinG: 120,
      mealScheduleType: "three_meals",
      mealTimes: ["08:30", "13:30"],
      dietaryPreferences: ["Vegetarian", "High fiber"],
    });

    expect(vegPlan).toHaveLength(3);
    for (const slot of vegPlan) {
      for (const item of slot.items) {
        expect(validFoods.has(item.foodId ?? "")).toBe(true);
        expect(item.foodId).not.toBe("chicken-breast-cooked");
        expect(item.foodId).not.toBe("tibs-lean-beef");
      }
    }
  });
});
