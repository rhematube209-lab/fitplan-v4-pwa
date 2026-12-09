"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Badge, Skeleton } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { getLocalDateKey } from "@/data/defaults";
import {
  estimateNutritionTargets,
  fromInputLength,
  fromInputWeight,
  toDisplayLength,
  toDisplayWeight,
} from "@/lib/nutrition";
import { isOwnerEmail } from "@/lib/owner";
import {
  buildPersonalizedMealPlan,
  buildPersonalizedWorkoutProgram,
  WEEKLY_PLAN_TEMPLATES,
  type WeeklyPlanTemplateId,
} from "@/lib/plan-builder";
import { calculateSleepDurationHours } from "@/lib/sleep";
import type {
  ActivityLevel,
  FitnessObjective,
  LengthUnit,
  MealScheduleType,
  Sex,
  TrainingExperience,
  VolumeUnit,
  WeightUnit,
} from "@/types/fitplan";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function OnboardingPage() {
  const { ready, dataset } = useFitplan();

  if (!ready) {
    return (
      <div className="max-w-xl mx-auto px-4 py-6 space-y-4">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  return <OnboardingWizard key={dataset.profile.id} />;
}

function OnboardingWizard() {
  const router = useRouter();
  const {
    dataset,
    user,
    updateProfileAndGoals,
    importV4DefaultProgram,
    saveWorkoutProgram,
    updateMealPlanSlots,
    regenerateShoppingFromMealPlan,
    upsertWeightLog,
    showToast,
  } = useFitplan();

  const [step, setStep] = useState(1);
  const canUseV4Preset = user?.isLocalMode || isOwnerEmail(user?.email);

  // Units & basics
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(
    dataset.preferences.weightUnit
  );
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>(
    dataset.preferences.lengthUnit
  );
  const [volumeUnit, setVolumeUnit] = useState<VolumeUnit>(
    dataset.preferences.volumeUnit
  );

  const initialName =
    dataset.profile.fullName === "New Athlete" ||
    dataset.profile.fullName === "FITPLAN Athlete"
      ? ""
      : dataset.profile.fullName;

  const [fullName, setFullName] = useState(initialName);
  const [age, setAge] = useState(String(dataset.profile.age));
  const [sex, setSex] = useState<Sex>(dataset.profile.sex);
  const [heightInput, setHeightInput] = useState(
    String(toDisplayLength(dataset.profile.heightCm, lengthUnit))
  );
  const [currentWeightInput, setCurrentWeightInput] = useState(
    String(toDisplayWeight(dataset.profile.currentWeightKg, weightUnit))
  );
  const [targetWeightInput, setTargetWeightInput] = useState(
    String(toDisplayWeight(dataset.goals.targetWeightKg, weightUnit))
  );

  // Training & schedule
  const [objective, setObjective] = useState<FitnessObjective>(
    dataset.goals.objective
  );
  const [experience, setExperience] = useState<TrainingExperience>(
    dataset.goals.experience
  );
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    dataset.goals.activityLevel
  );
  const [availableDays, setAvailableDays] = useState<number[]>(
    dataset.goals.availableDays
  );
  const [splitTemplateId, setSplitTemplateId] = useState<
    WeeklyPlanTemplateId | "auto"
  >("auto");
  const [workoutTime, setWorkoutTime] = useState(
    dataset.preferences.preferredWorkoutTime
  );
  const [mealScheduleType, setMealScheduleType] = useState<MealScheduleType>(
    dataset.preferences.mealScheduleType
  );
  const [meal1Time, setMeal1Time] = useState(
    dataset.preferences.mealTimes[0] ?? "08:00"
  );
  const [meal2Time, setMeal2Time] = useState(
    dataset.preferences.mealTimes[1] ?? "19:00"
  );
  const [bedTime, setBedTime] = useState(dataset.preferences.bedTime);
  const [wakeTime, setWakeTime] = useState(dataset.preferences.wakeTime);
  const [dietaryText, setDietaryText] = useState(
    dataset.preferences.dietaryPreferences.join(", ")
  );

  // Calculated nutrition estimates (manual override supported)
  const heightCm = fromInputLength(Number(heightInput) || 175, lengthUnit);
  const weightKg = fromInputWeight(Number(currentWeightInput) || 75, weightUnit);
  const targetWeightKg = fromInputWeight(
    Number(targetWeightInput) || 70,
    weightUnit
  );

  const estimate = useMemo(
    () =>
      estimateNutritionTargets({
        age: Number(age) || 28,
        sex,
        heightCm,
        weightKg,
        activityLevel,
        gymDaysPerWeek: Math.max(1, availableDays.length),
        objective,
      }),
    [
      age,
      sex,
      heightCm,
      weightKg,
      activityLevel,
      availableDays.length,
      objective,
    ]
  );

  const [calories, setCalories] = useState<string>("");
  const [protein, setProtein] = useState<string>("");
  const [carbs, setCarbs] = useState<string>("");
  const [fat, setFat] = useState<string>("");
  const [waterMl, setWaterMl] = useState<string>("");
  const [manualOverride, setManualOverride] = useState(false);

  const effectiveCal = calories ? Number(calories) : estimate.dailyCalories;
  const effectiveProtein = protein ? Number(protein) : estimate.dailyProteinG;
  const effectiveCarbs = carbs ? Number(carbs) : estimate.dailyCarbsG;
  const effectiveFat = fat ? Number(fat) : estimate.dailyFatG;
  const effectiveWater = waterMl ? Number(waterMl) : estimate.dailyWaterMl;
  const sleepHours = calculateSleepDurationHours(bedTime, wakeTime);

  const parsedDietary = useMemo(
    () =>
      dietaryText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [dietaryText]
  );

  const previewSlotsCount = useMemo(() => {
    if (mealScheduleType === "two_meals") return 2;
    if (mealScheduleType === "four_meals") return 4;
    return 3;
  }, [mealScheduleType]);

  const toggleDay = (idx: number) => {
    setSplitTemplateId("auto");
    setAvailableDays((prev) =>
      prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx].sort()
    );
  };

  const handleTemplateSelect = (value: WeeklyPlanTemplateId | "auto") => {
    setSplitTemplateId(value);
    if (value !== "auto") {
      const tpl = WEEKLY_PLAN_TEMPLATES.find((t) => t.id === value);
      if (tpl) {
        setAvailableDays([...tpl.trainingDayIndices]);
      }
    }
  };

  const handleLoadV4Defaults = () => {
    importV4DefaultProgram();
    router.push("/");
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedDays = availableDays.length > 0 ? availableDays : [0, 2, 4];

    const personalizedProgram = buildPersonalizedWorkoutProgram({
      availableDays: resolvedDays,
      objective,
      experience,
      templateId: splitTemplateId,
    });

    const personalizedSlots = buildPersonalizedMealPlan({
      dailyCalories: effectiveCal,
      dailyProteinG: effectiveProtein,
      mealScheduleType,
      mealTimes: [meal1Time, meal2Time],
      dietaryPreferences: parsedDietary,
    });

    updateProfileAndGoals(
      {
        fullName: fullName.trim() || "FITPLAN Athlete",
        age: Math.max(13, Math.min(120, Number(age) || 28)),
        sex,
        heightCm,
        startingWeightKg: weightKg,
        currentWeightKg: weightKg,
        onboardingCompleted: true,
      },
      {
        objective,
        experience,
        activityLevel,
        targetWeightKg,
        gymDaysPerWeek: Math.max(1, resolvedDays.length),
        availableDays: resolvedDays,
        dailyCalories: effectiveCal,
        dailyProteinG: effectiveProtein,
        dailyCarbsG: effectiveCarbs,
        dailyFatG: effectiveFat,
        dailyWaterMl: effectiveWater,
        sleepTargetHours: Math.max(
          5,
          Math.min(12, Math.round(sleepHours * 2) / 2)
        ),
        manualMacroOverride: manualOverride,
      },
      {
        weightUnit,
        lengthUnit,
        volumeUnit,
        mealScheduleType,
        preferredWorkoutTime: workoutTime,
        mealTimes: [meal1Time, meal2Time],
        bedTime,
        wakeTime,
        dietaryPreferences: parsedDietary,
      }
    );

    saveWorkoutProgram(personalizedProgram, true);
    updateMealPlanSlots(personalizedSlots, mealScheduleType, true);
    regenerateShoppingFromMealPlan(personalizedSlots, true);

    if (dataset.weightLogs.length === 0) {
      upsertWeightLog(weightKg, getLocalDateKey(), "Starting weight");
    }

    showToast("Personal profile, workout split & meal plan created");
    router.push("/");
    router.refresh();
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Badge>Step {step} of 3</Badge>
          <h1 className="text-2xl font-bold tracking-tight mt-2">
            Personalize FITPLAN
          </h1>
          <p className="text-xs text-[var(--fp-muted)]">
            Configure your body metrics, training schedule, and nutrition
            targets.
          </p>
        </div>
        {canUseV4Preset && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleLoadV4Defaults}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Use V4 Default Plan
          </Button>
        )}
      </div>

      <form onSubmit={handleFinish}>
        {step === 1 && (
          <Card accentTop className="space-y-3">
            <h2 className="text-base font-bold">Body &amp; Units</h2>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Weight unit
                </label>
                <Select
                  value={weightUnit}
                  onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
                >
                  <option value="kg">kg</option>
                  <option value="lb">lb</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Length unit
                </label>
                <Select
                  value={lengthUnit}
                  onChange={(e) => setLengthUnit(e.target.value as LengthUnit)}
                >
                  <option value="cm">cm</option>
                  <option value="in">in</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Water unit
                </label>
                <Select
                  value={volumeUnit}
                  onChange={(e) => setVolumeUnit(e.target.value as VolumeUnit)}
                >
                  <option value="ml">ml</option>
                  <option value="oz">oz</option>
                </Select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                Name
              </label>
              <Input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Age
                </label>
                <Input
                  type="number"
                  min="13"
                  max="120"
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Sex
                </label>
                <Select
                  value={sex}
                  onChange={(e) => setSex(e.target.value as Sex)}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Height ({lengthUnit})
                </label>
                <Input
                  type="number"
                  step="0.1"
                  required
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Current ({weightUnit})
                </label>
                <Input
                  type="number"
                  step="0.1"
                  required
                  value={currentWeightInput}
                  onChange={(e) => setCurrentWeightInput(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Target ({weightUnit})
                </label>
                <Input
                  type="number"
                  step="0.1"
                  required
                  value={targetWeightInput}
                  onChange={(e) => setTargetWeightInput(e.target.value)}
                />
              </div>
            </div>

            <Button type="button" className="w-full" onClick={() => setStep(2)}>
              Continue to Schedule
            </Button>
          </Card>
        )}

        {step === 2 && (
          <Card accentTop className="space-y-3">
            <h2 className="text-base font-bold">Goal &amp; Routine</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Fitness objective
                </label>
                <Select
                  value={objective}
                  onChange={(e) =>
                    setObjective(e.target.value as FitnessObjective)
                  }
                >
                  <option value="recomposition">Build muscle &amp; lose fat</option>
                  <option value="lose_fat">Fat loss</option>
                  <option value="build_muscle">Muscle gain</option>
                  <option value="maintain">Maintain weight</option>
                  <option value="endurance">Endurance &amp; fitness</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Experience
                </label>
                <Select
                  value={experience}
                  onChange={(e) =>
                    setExperience(e.target.value as TrainingExperience)
                  }
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Daily activity
                </label>
                <Select
                  value={activityLevel}
                  onChange={(e) =>
                    setActivityLevel(e.target.value as ActivityLevel)
                  }
                >
                  <option value="sedentary">Sedentary</option>
                  <option value="lightly_active">Lightly active</option>
                  <option value="moderately_active">Moderately active</option>
                  <option value="very_active">Very active</option>
                </Select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1.5">
                Weekly plan template
              </label>
              <Select
                aria-label="Choose weekly plan template"
                value={splitTemplateId}
                onChange={(e) =>
                  handleTemplateSelect(
                    e.target.value as WeeklyPlanTemplateId | "auto"
                  )
                }
              >
                <option value="auto">
                  Auto-match selected days ({Math.max(1, availableDays.length)}{" "}
                  days/week)
                </option>
                {WEEKLY_PLAN_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name} — {tpl.highlightBadge}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1.5">
                Available training days ({availableDays.length} days/week)
              </label>
              <div className="grid grid-cols-7 gap-1">
                {DAY_LABELS.map((d, idx) => {
                  const active = availableDays.includes(idx);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDay(idx)}
                      className={`min-h-[40px] rounded-lg text-xs font-bold border cursor-pointer ${
                        active
                          ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] border-transparent"
                          : "bg-[var(--fp-card2)] text-[var(--fp-muted)] border-[var(--fp-line)]"
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Preferred gym time
                </label>
                <Input
                  type="time"
                  value={workoutTime}
                  onChange={(e) => setWorkoutTime(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Eating schedule
                </label>
                <Select
                  value={mealScheduleType}
                  onChange={(e) =>
                    setMealScheduleType(e.target.value as MealScheduleType)
                  }
                >
                  <option value="two_meals_shake">2 main meals + shake</option>
                  <option value="two_meals">2 main meals</option>
                  <option value="three_meals">3 meals/day</option>
                  <option value="four_meals">4 meals/day</option>
                  <option value="custom">Custom</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  First meal
                </label>
                <Input
                  type="time"
                  value={meal1Time}
                  onChange={(e) => setMeal1Time(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Second meal
                </label>
                <Input
                  type="time"
                  value={meal2Time}
                  onChange={(e) => setMeal2Time(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Bedtime
                </label>
                <Input
                  type="time"
                  value={bedTime}
                  onChange={(e) => setBedTime(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Wake time
                </label>
                <Input
                  type="time"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                Dietary preferences (comma-separated)
              </label>
              <Input
                placeholder="e.g. Ethiopian staples, High protein, Vegetarian, Fasting-friendly"
                value={dietaryText}
                onChange={(e) => setDietaryText(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                onClick={() => setStep(1)}
              >
                Back
              </Button>
              <Button
                type="button"
                className="flex-1"
                onClick={() => setStep(3)}
              >
                Review Targets
              </Button>
            </div>
          </Card>
        )}

        {step === 3 && (
          <Card accentTop className="space-y-4">
            <div>
              <h2 className="text-base font-bold">Suggested Daily Targets</h2>
              <p className="text-xs text-[var(--fp-muted)] mt-1">
                {estimate.note}
              </p>
              <div className="mt-2 inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--fp-accent-soft)] text-[var(--fp-accent)] text-[11px] font-semibold">
                Generating {Math.max(1, availableDays.length)}-day workout split
                &amp; {previewSlotsCount}-slot meal plan
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="fp-mini p-3">
                <div className="text-[var(--fp-muted)]">Estimated BMR</div>
                <div className="text-lg font-bold tabular-nums">
                  {estimate.bmr.toLocaleString()} kcal
                </div>
              </div>
              <div className="fp-mini p-3">
                <div className="text-[var(--fp-muted)]">Estimated TDEE</div>
                <div className="text-lg font-bold tabular-nums">
                  {estimate.tdee.toLocaleString()} kcal
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Daily Calories (kcal)
                </label>
                <Input
                  type="number"
                  min="1200"
                  max="6500"
                  value={effectiveCal}
                  onChange={(e) => {
                    setCalories(e.target.value);
                    setManualOverride(true);
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Protein (g)
                </label>
                <Input
                  type="number"
                  min="40"
                  max="400"
                  value={effectiveProtein}
                  onChange={(e) => {
                    setProtein(e.target.value);
                    setManualOverride(true);
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Carbs (g)
                </label>
                <Input
                  type="number"
                  min="0"
                  max="1000"
                  value={effectiveCarbs}
                  onChange={(e) => {
                    setCarbs(e.target.value);
                    setManualOverride(true);
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Fat (g)
                </label>
                <Input
                  type="number"
                  min="20"
                  max="300"
                  value={effectiveFat}
                  onChange={(e) => {
                    setFat(e.target.value);
                    setManualOverride(true);
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Water (ml)
                </label>
                <Input
                  type="number"
                  min="1000"
                  max="8000"
                  value={effectiveWater}
                  onChange={(e) => setWaterMl(e.target.value)}
                />
              </div>
              <div className="fp-mini p-2.5 flex flex-col justify-center">
                <span className="text-[11px] text-[var(--fp-muted)]">
                  Sleep window
                </span>
                <span className="text-sm font-bold tabular-nums">
                  {sleepHours} h ({bedTime}–{wakeTime})
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                onClick={() => setStep(2)}
              >
                Back
              </Button>
              <Button type="submit" className="flex-1">
                <Check className="h-4 w-4" />
                Save &amp; Start FITPLAN
              </Button>
            </div>
          </Card>
        )}
      </form>
    </div>
  );
}
