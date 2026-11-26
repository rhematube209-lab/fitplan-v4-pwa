import type { FitplanDataset } from "@/types/fitplan";
import { roundTo } from "@/lib/nutrition";
import { getDayIndexMonSun } from "@/lib/sleep";

export interface SmartRecommendation {
  id: string;
  category: "protein" | "calories" | "hydration" | "sleep" | "training" | "progress";
  priority: "high" | "medium" | "low";
  title: string;
  message: string;
  actionLabel?: string;
  actionHref?: string;
}

/**
 * Generates grounded, rule-based recommendations strictly from actual logged data.
 * Designed with structured outputs so an AI provider can enhance or rank items later.
 * Never promises medical outcomes or encourages unsafe deficits or overtraining.
 */
export function buildSmartRecommendations(
  dataset: FitplanDataset,
  dateKey: string
): SmartRecommendation[] {
  const recs: SmartRecommendation[] = [];
  const goals = dataset.goals;
  const prefs = dataset.preferences;

  const dayMeals = dataset.meals.filter((m) => m.date === dateKey);
  const consumedCalories = dayMeals.reduce(
    (sum, m) => sum + (m.totalCalories ?? 0),
    0
  );
  const consumedProtein = dayMeals.reduce(
    (sum, m) => sum + (m.totalProteinG ?? 0),
    0
  );

  const proteinRemaining = Math.max(0, roundTo(goals.dailyProteinG - consumedProtein, 1));
  const caloriesRemaining = Math.round(goals.dailyCalories - consumedCalories);

  if (dayMeals.length === 0) {
    recs.push({
      id: "rec-start-meal-log",
      category: "protein",
      priority: "medium",
      title: "Start today's nutrition log",
      message: `Your daily targets are ${goals.dailyCalories.toLocaleString()} kcal and ${goals.dailyProteinG} g protein. Planned meal times: ${prefs.mealTimes.join(" & ") || "flexible"}.`,
      actionLabel: "Log meal",
      actionHref: "/nutrition",
    });
  } else if (proteinRemaining > 10) {
    const suggestions: string[] = [];
    if (proteinRemaining >= 24 && caloriesRemaining >= 243) {
      suggestions.push("50 g Soraa soya powder (~24 g protein, 243 kcal, if ready-to-consume)");
    }
    if (proteinRemaining >= 28 && caloriesRemaining >= 165) {
      suggestions.push("150 g cooked chicken breast (~46.5 g protein, 248 kcal)");
    }
    if (proteinRemaining >= 15) {
      suggestions.push("3 boiled eggs + 150 g cooked misir wot (~31.7 g protein)");
    }
    if (suggestions.length === 0) {
      suggestions.push("200 g plain yogurt or 150 g cooked lentils");
    }

    recs.push({
      id: "rec-protein-gap",
      category: "protein",
      priority: "high",
      title: `${proteinRemaining} g protein remaining today`,
      message: `You have logged ${roundTo(consumedProtein, 1)} g of ${goals.dailyProteinG} g protein (${caloriesRemaining >= 0 ? `${caloriesRemaining} kcal remaining` : `${Math.abs(caloriesRemaining)} kcal over target`}). Practical options: ${suggestions.slice(0, 2).join(" or ")}.`,
      actionLabel: "Open foods",
      actionHref: "/nutrition",
    });
  } else {
    recs.push({
      id: "rec-protein-hit",
      category: "protein",
      priority: "low",
      title: "Daily protein target reached",
      message: `You logged ${roundTo(consumedProtein, 1)} g of protein today, meeting your ${goals.dailyProteinG} g goal.`,
    });
  }

  // Hydration check
  const waterMl = dataset.waterLogs
    .filter((w) => w.date === dateKey)
    .reduce((sum, w) => sum + w.amountMl, 0);
  const waterRemaining = Math.max(0, goals.dailyWaterMl - waterMl);
  if (waterRemaining > 500) {
    recs.push({
      id: "rec-water",
      category: "hydration",
      priority: waterMl === 0 ? "medium" : "low",
      title: `${waterRemaining.toLocaleString()} ml water remaining`,
      message: `Logged ${waterMl.toLocaleString()} ml toward your ${goals.dailyWaterMl.toLocaleString()} ml daily hydration target.`,
    });
  }

  // Sleep check
  const sleepToday = dataset.sleepLogs.find((s) => s.date === dateKey);
  if (sleepToday && sleepToday.durationHours < goals.sleepTargetHours - 0.5) {
    recs.push({
      id: "rec-sleep-short",
      category: "sleep",
      priority: "high",
      title: `Sleep was ${sleepToday.durationHours} h vs ${goals.sleepTargetHours} h goal`,
      message: `Prioritize recovery today: keep 2–3 reps in reserve during training and aim for your ${prefs.bedTime}–${prefs.wakeTime} sleep window tonight.`,
    });
  }

  // Workout status for today
  const dayIdx = getDayIndexMonSun(dateKey);
  const scheduled = dataset.workoutProgram.find((d) => d.dayIndex === dayIdx);
  const completedToday = dataset.workoutSessions.some(
    (s) => s.date === dateKey && s.status === "completed"
  );
  if (scheduled && !scheduled.isRestDay && !completedToday) {
    recs.push({
      id: "rec-workout-today",
      category: "training",
      priority: "medium",
      title: `Scheduled: ${scheduled.title}`,
      message: `${scheduled.focus} (${scheduled.estimatedDuration}). Planned gym time: ${prefs.preferredWorkoutTime}.`,
      actionLabel: "Start workout",
      actionHref: "/workout/active",
    });
  }

  // Weight trend check (safe guidance if enough logs exist)
  const sortedWeights = [...dataset.weightLogs].sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  if (sortedWeights.length >= 2) {
    const first = sortedWeights[0];
    const latest = sortedWeights[sortedWeights.length - 1];
    const diff = roundTo(latest.weightKg - first.weightKg, 1);
    const remainingToGoal = roundTo(
      latest.weightKg - goals.targetWeightKg,
      1
    );
    recs.push({
      id: "rec-weight-trend",
      category: "progress",
      priority: "low",
      title: `Weight trend: ${diff <= 0 ? `${Math.abs(diff)} kg down` : `+${diff} kg`}`,
      message:
        remainingToGoal > 0
          ? `Latest weight is ${latest.weightKg} kg (${remainingToGoal} kg from your ${goals.targetWeightKg} kg target). Evaluate weekly averages over 2–3 weeks before adjusting calories.`
          : `Latest weight is ${latest.weightKg} kg — you have reached your ${goals.targetWeightKg} kg milestone target.`,
      actionLabel: "View progress",
      actionHref: "/progress",
    });
  }

  return recs;
}
