import { roundTo } from "@/lib/nutrition";
import { createUid } from "@/lib/utils";
import type {
  FitnessObjective,
  MealScheduleType,
  PlannedMealSlot,
  RoutineExercise,
  TrainingExperience,
  WorkoutDayRoutine,
} from "@/types/fitplan";

const WEEK_DAYS = [
  { dayIndex: 0, shortLabel: "Mon", dayName: "Monday" },
  { dayIndex: 1, shortLabel: "Tue", dayName: "Tuesday" },
  { dayIndex: 2, shortLabel: "Wed", dayName: "Wednesday" },
  { dayIndex: 3, shortLabel: "Thu", dayName: "Thursday" },
  { dayIndex: 4, shortLabel: "Fri", dayName: "Friday" },
  { dayIndex: 5, shortLabel: "Sat", dayName: "Saturday" },
  { dayIndex: 6, shortLabel: "Sun", dayName: "Sunday" },
] as const;

interface ExerciseTemplate {
  exerciseId: string;
  name: string;
  setsOffset?: number;
  reps?: string;
  restSeconds: number;
}

interface DayBlueprint {
  title: string;
  focus: string;
  estimatedDuration: string;
  exercises: ExerciseTemplate[];
}

function getRepAndSetTargets(
  objective: FitnessObjective,
  experience: TrainingExperience
) {
  const baseSets =
    experience === "beginner" ? 2 : experience === "intermediate" ? 3 : 4;
  const compoundReps =
    objective === "endurance"
      ? "12–15"
      : experience === "beginner"
        ? "10–12"
        : experience === "advanced"
          ? "6–10"
          : objective === "build_muscle"
            ? "8–10"
            : "10";
  const accessoryReps =
    objective === "endurance"
      ? "15"
      : experience === "beginner"
        ? "12–15"
        : experience === "advanced"
          ? "10–12"
          : objective === "build_muscle"
            ? "10–12"
            : "12";
  const cardioDuration =
    experience === "beginner"
      ? "15–20 min"
      : experience === "advanced"
        ? "30 min"
        : "25 min";
  return { baseSets, compoundReps, accessoryReps, cardioDuration };
}

function materializeExercises(
  templates: ExerciseTemplate[],
  objective: FitnessObjective,
  experience: TrainingExperience
): RoutineExercise[] {
  const { baseSets, compoundReps, accessoryReps, cardioDuration } =
    getRepAndSetTargets(objective, experience);
  return templates.map((t, idx) => {
    const isCardio =
      t.exerciseId === "incline-treadmill-walking" ||
      t.exerciseId === "stationary-bicycle" ||
      t.exerciseId === "rowing-machine" ||
      t.exerciseId === "gentle-walk" ||
      t.exerciseId === "light-stretching" ||
      t.exerciseId === "full-body-stretching";
    const sets = isCardio
      ? 1
      : Math.max(1, Math.min(5, baseSets + (t.setsOffset ?? 0)));
    const reps =
      t.reps ??
      (isCardio
        ? cardioDuration
        : idx < 3
          ? compoundReps
          : accessoryReps);
    const restDelta =
      experience === "beginner" ? -15 : experience === "advanced" ? 15 : 0;
    const restSeconds = isCardio
      ? t.restSeconds
      : Math.max(45, Math.min(180, t.restSeconds + restDelta));
    return {
      id: createUid("rex"),
      exerciseId: t.exerciseId,
      name: t.name,
      targetSets: sets,
      targetReps: reps,
      restSeconds,
    };
  });
}

const BLUEPRINTS: Record<string, DayBlueprint> = {
  fullBodyA: {
    title: "Full Body A",
    focus: "Compound push, pull, legs & core",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "goblet-squat", name: "Goblet squat", restSeconds: 120 },
      { exerciseId: "machine-chest-press", name: "Machine chest press", restSeconds: 120 },
      { exerciseId: "lat-pulldown", name: "Lat pulldown", restSeconds: 120 },
      { exerciseId: "dumbbell-romanian-deadlift", name: "Dumbbell Romanian deadlift", restSeconds: 120 },
      { exerciseId: "dumbbell-lateral-raise", name: "Dumbbell lateral raise", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "plank", name: "Plank", reps: "30 sec", restSeconds: 60 },
    ],
  },
  fullBodyB: {
    title: "Full Body B",
    focus: "Squat/hinge balance, upper push & pull",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "leg-press", name: "Leg press", restSeconds: 120 },
      { exerciseId: "incline-dumbbell-press", name: "Incline dumbbell press", restSeconds: 120 },
      { exerciseId: "seated-cable-row", name: "Seated cable row", restSeconds: 120 },
      { exerciseId: "hip-thrust", name: "Hip thrust", restSeconds: 120 },
      { exerciseId: "machine-shoulder-press", name: "Machine shoulder press", restSeconds: 90 },
      { exerciseId: "dead-bug", name: "Dead bug", reps: "10/side", restSeconds: 60 },
    ],
  },
  fullBodyC: {
    title: "Full Body C",
    focus: "Unilateral lower body, back & arms",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "supported-reverse-lunge", name: "Supported reverse lunge", reps: "10/leg", restSeconds: 120 },
      { exerciseId: "dumbbell-bench-press", name: "Dumbbell bench press", restSeconds: 120 },
      { exerciseId: "single-arm-dumbbell-row", name: "Single-arm dumbbell row", restSeconds: 120 },
      { exerciseId: "seated-leg-curl", name: "Seated leg curl", restSeconds: 90 },
      { exerciseId: "dumbbell-biceps-curl", name: "Dumbbell biceps curl", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "triceps-rope-pushdown", name: "Triceps rope pushdown", setsOffset: -1, restSeconds: 75 },
    ],
  },
  upperA: {
    title: "Upper Body A",
    focus: "Chest, back, shoulders & arms",
    estimatedDuration: "45–65 min",
    exercises: [
      { exerciseId: "machine-chest-press", name: "Machine chest press", restSeconds: 120 },
      { exerciseId: "lat-pulldown", name: "Lat pulldown", restSeconds: 120 },
      { exerciseId: "incline-dumbbell-press", name: "Incline dumbbell press", restSeconds: 120 },
      { exerciseId: "seated-cable-row", name: "Seated cable row", restSeconds: 120 },
      { exerciseId: "dumbbell-lateral-raise", name: "Dumbbell lateral raise", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "dumbbell-biceps-curl", name: "Dumbbell biceps curl", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "triceps-rope-pushdown", name: "Triceps rope pushdown", setsOffset: -1, restSeconds: 75 },
    ],
  },
  lowerA: {
    title: "Lower Body A",
    focus: "Quads, hamstrings, calves & core",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "leg-press", name: "Leg press", restSeconds: 150 },
      { exerciseId: "dumbbell-romanian-deadlift", name: "Dumbbell Romanian deadlift", restSeconds: 150 },
      { exerciseId: "leg-extension", name: "Leg extension", restSeconds: 90 },
      { exerciseId: "seated-leg-curl", name: "Seated leg curl", restSeconds: 90 },
      { exerciseId: "standing-calf-raise", name: "Standing calf raise", reps: "15", restSeconds: 75 },
      { exerciseId: "plank", name: "Plank", reps: "30 sec", restSeconds: 60 },
    ],
  },
  upperB: {
    title: "Upper Body B",
    focus: "Overhead press, vertical/horizontal pull & arms",
    estimatedDuration: "45–65 min",
    exercises: [
      { exerciseId: "dumbbell-bench-press", name: "Dumbbell bench press", restSeconds: 120 },
      { exerciseId: "lat-pulldown", name: "Lat pulldown", restSeconds: 120 },
      { exerciseId: "machine-shoulder-press", name: "Machine shoulder press", restSeconds: 120 },
      { exerciseId: "seated-cable-row", name: "Seated cable row", restSeconds: 120 },
      { exerciseId: "face-pull", name: "Face pull", reps: "15", restSeconds: 75 },
      { exerciseId: "hammer-curl", name: "Hammer curl", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "triceps-pushdown", name: "Triceps pushdown", setsOffset: -1, restSeconds: 75 },
    ],
  },
  lowerB: {
    title: "Lower Body B",
    focus: "Glutes, posterior chain, legs & core",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "goblet-squat", name: "Goblet squat", restSeconds: 150 },
      { exerciseId: "hip-thrust", name: "Hip thrust", restSeconds: 150 },
      { exerciseId: "supported-reverse-lunge", name: "Supported reverse lunge", reps: "10/leg", restSeconds: 90 },
      { exerciseId: "seated-leg-curl", name: "Seated leg curl", restSeconds: 90 },
      { exerciseId: "seated-calf-raise", name: "Seated calf raise", reps: "15", restSeconds: 75 },
      { exerciseId: "reverse-crunch", name: "Reverse crunch", restSeconds: 60 },
    ],
  },
  push: {
    title: "Push A",
    focus: "Chest focus, front delts & triceps",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "barbell-bench-press", name: "Barbell bench press", restSeconds: 150 },
      { exerciseId: "incline-dumbbell-press", name: "Incline dumbbell press", restSeconds: 120 },
      { exerciseId: "seated-dumbbell-shoulder-press", name: "Seated dumbbell shoulder press", restSeconds: 120 },
      { exerciseId: "pec-deck-fly", name: "Pec deck machine fly", setsOffset: -1, restSeconds: 90 },
      { exerciseId: "dumbbell-lateral-raise", name: "Dumbbell lateral raise", setsOffset: -1, reps: "15", restSeconds: 75 },
      { exerciseId: "triceps-rope-pushdown", name: "Triceps rope pushdown", setsOffset: -1, restSeconds: 75 },
    ],
  },
  pushB: {
    title: "Push B",
    focus: "Overhead press, incline chest & triceps",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "barbell-overhead-press", name: "Barbell overhead press", restSeconds: 150 },
      { exerciseId: "dumbbell-bench-press", name: "Dumbbell bench press", restSeconds: 120 },
      { exerciseId: "cable-chest-fly", name: "Cable chest fly", setsOffset: -1, restSeconds: 90 },
      { exerciseId: "cable-lateral-raise", name: "Cable lateral raise", setsOffset: -1, reps: "15", restSeconds: 75 },
      { exerciseId: "ez-bar-skullcrusher", name: "EZ-bar skullcrusher", setsOffset: -1, restSeconds: 90 },
      { exerciseId: "triceps-pushdown", name: "Triceps pushdown", setsOffset: -1, restSeconds: 75 },
    ],
  },
  pull: {
    title: "Pull A",
    focus: "Lat width, mid-back, rear delts & biceps",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "lat-pulldown", name: "Lat pulldown", restSeconds: 120 },
      { exerciseId: "chest-supported-row", name: "Chest-supported T-bar row", restSeconds: 120 },
      { exerciseId: "single-arm-dumbbell-row", name: "Single-arm dumbbell row", restSeconds: 120 },
      { exerciseId: "face-pull", name: "Face pull", setsOffset: -1, reps: "15", restSeconds: 75 },
      { exerciseId: "barbell-biceps-curl", name: "Barbell biceps curl", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "hammer-curl", name: "Hammer curl", setsOffset: -1, restSeconds: 75 },
    ],
  },
  pullB: {
    title: "Pull B",
    focus: "Row thickness, pull-ups & arm detail",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "pull-ups", name: "Pull-ups", restSeconds: 150 },
      { exerciseId: "bent-over-barbell-row", name: "Barbell bent-over row", restSeconds: 120 },
      { exerciseId: "seated-cable-row", name: "Seated cable row", restSeconds: 120 },
      { exerciseId: "reverse-machine-fly", name: "Reverse machine fly", setsOffset: -1, reps: "15", restSeconds: 75 },
      { exerciseId: "incline-dumbbell-curl", name: "Incline dumbbell curl", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "preacher-curl", name: "Preacher curl", setsOffset: -1, restSeconds: 75 },
    ],
  },
  legsA: {
    title: "Legs A",
    focus: "Quad-dominant squats, RDL & calves",
    estimatedDuration: "45–65 min",
    exercises: [
      { exerciseId: "barbell-back-squat", name: "Barbell back squat", restSeconds: 150 },
      { exerciseId: "leg-press", name: "Leg press", restSeconds: 120 },
      { exerciseId: "dumbbell-romanian-deadlift", name: "Dumbbell Romanian deadlift", restSeconds: 120 },
      { exerciseId: "leg-extension", name: "Leg extension", setsOffset: -1, restSeconds: 90 },
      { exerciseId: "standing-calf-raise", name: "Standing calf raise", reps: "15", restSeconds: 75 },
      { exerciseId: "plank", name: "Plank", reps: "30 sec", restSeconds: 60 },
    ],
  },
  legsB: {
    title: "Legs B",
    focus: "Posterior chain, glutes & unilateral legs",
    estimatedDuration: "45–65 min",
    exercises: [
      { exerciseId: "barbell-romanian-deadlift", name: "Barbell Romanian deadlift", restSeconds: 150 },
      { exerciseId: "hack-squat", name: "Hack squat machine", restSeconds: 120 },
      { exerciseId: "bulgarian-split-squat", name: "Bulgarian split squat", setsOffset: -1, reps: "10/leg", restSeconds: 90 },
      { exerciseId: "lying-leg-curl", name: "Lying leg curl", setsOffset: -1, restSeconds: 90 },
      { exerciseId: "hip-thrust", name: "Hip thrust", restSeconds: 120 },
      { exerciseId: "seated-calf-raise", name: "Seated calf raise", reps: "15", restSeconds: 75 },
    ],
  },
  chestTriceps: {
    title: "Chest & Triceps",
    focus: "Chest pressing, flyes & triceps isolation",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "barbell-bench-press", name: "Barbell bench press", restSeconds: 150 },
      { exerciseId: "incline-dumbbell-press", name: "Incline dumbbell press", restSeconds: 120 },
      { exerciseId: "cable-chest-fly", name: "Cable chest fly", setsOffset: -1, restSeconds: 90 },
      { exerciseId: "chest-dips", name: "Chest dips", restSeconds: 90 },
      { exerciseId: "triceps-rope-pushdown", name: "Triceps rope pushdown", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "overhead-cable-triceps-extension", name: "Overhead cable triceps extension", setsOffset: -1, restSeconds: 75 },
    ],
  },
  backBiceps: {
    title: "Back & Biceps",
    focus: "Vertical/horizontal back & biceps",
    estimatedDuration: "45–60 min",
    exercises: [
      { exerciseId: "lat-pulldown", name: "Lat pulldown", restSeconds: 120 },
      { exerciseId: "bent-over-barbell-row", name: "Barbell bent-over row", restSeconds: 120 },
      { exerciseId: "seated-cable-row", name: "Seated cable row", restSeconds: 120 },
      { exerciseId: "straight-arm-pulldown", name: "Straight-arm cable pulldown", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "barbell-biceps-curl", name: "Barbell biceps curl", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "incline-dumbbell-curl", name: "Incline dumbbell curl", setsOffset: -1, restSeconds: 75 },
    ],
  },
  shouldersCore: {
    title: "Shoulders & Core",
    focus: "Deltoid pressing, raises, rear delts & abs",
    estimatedDuration: "45–55 min",
    exercises: [
      { exerciseId: "machine-shoulder-press", name: "Machine shoulder press", restSeconds: 120 },
      { exerciseId: "arnold-press", name: "Arnold dumbbell press", restSeconds: 120 },
      { exerciseId: "dumbbell-lateral-raise", name: "Dumbbell lateral raise", reps: "15", restSeconds: 75 },
      { exerciseId: "face-pull", name: "Face pull", setsOffset: -1, reps: "15", restSeconds: 75 },
      { exerciseId: "bent-over-reverse-fly", name: "Bent-over reverse fly", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "hanging-leg-raise", name: "Hanging leg raise", restSeconds: 60 },
    ],
  },
  armsConditioning: {
    title: "Arms & Conditioning",
    focus: "Biceps, triceps & aerobic conditioning",
    estimatedDuration: "45–55 min",
    exercises: [
      { exerciseId: "ez-bar-curl", name: "EZ-bar curl", restSeconds: 90 },
      { exerciseId: "hammer-curl", name: "Hammer curl", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "close-grip-bench-press", name: "Close-grip bench press", restSeconds: 120 },
      { exerciseId: "triceps-pushdown", name: "Triceps pushdown", setsOffset: -1, restSeconds: 75 },
      { exerciseId: "incline-treadmill-walking", name: "Incline treadmill walking", restSeconds: 60 },
    ],
  },
  cardioCore: {
    title: "Cardio & Core",
    focus: "Conditioning, endurance & core stability",
    estimatedDuration: "40–50 min",
    exercises: [
      { exerciseId: "incline-treadmill-walking", name: "Incline treadmill walking", restSeconds: 60 },
      { exerciseId: "stationary-bicycle", name: "Stationary bicycle", reps: "15 min", restSeconds: 60 },
      { exerciseId: "dead-bug", name: "Dead bug", reps: "10/side", restSeconds: 60 },
      { exerciseId: "cable-crunch", name: "Cable crunch", setsOffset: -1, restSeconds: 60 },
      { exerciseId: "side-plank", name: "Side plank", setsOffset: -1, reps: "20 sec/side", restSeconds: 60 },
      { exerciseId: "full-body-stretching", name: "Full-body stretching", reps: "5–10 min", restSeconds: 60 },
    ],
  },
  activeRecovery: {
    title: "Active Recovery",
    focus: "Walking and light mobility",
    estimatedDuration: "30 min",
    exercises: [
      { exerciseId: "gentle-walk", name: "Gentle walk", reps: "20–30 min", restSeconds: 60 },
      { exerciseId: "light-stretching", name: "Light stretching", reps: "10 min", restSeconds: 60 },
    ],
  },
};

export type WeeklyPlanTemplateId =
  | "v4_balanced"
  | "ppl_6"
  | "ppl_ul_5"
  | "classic_5"
  | "upper_lower_4"
  | "full_body_3";

export interface WeeklyPlanTemplateMeta {
  id: WeeklyPlanTemplateId;
  name: string;
  tagline: string;
  highlightBadge: string;
  trainingDays: number;
  trainingDayIndices: readonly number[];
  slots: readonly (keyof typeof BLUEPRINTS | null)[];
  dayLabels: readonly string[];
}

export const WEEKLY_PLAN_TEMPLATES: readonly WeeklyPlanTemplateMeta[] = [
  {
    id: "v4_balanced",
    name: "V4 Balanced (Upper / Lower + Cardio)",
    tagline: "Upper A/B, Lower A/B, mid-week Cardio & Core, plus Sat Active Recovery",
    highlightBadge: "5 Days · Balanced",
    trainingDays: 5,
    trainingDayIndices: [0, 1, 2, 3, 4],
    slots: ["upperA", "lowerA", "cardioCore", "upperB", "lowerB", "activeRecovery", null],
    dayLabels: [
      "Upper Body A",
      "Lower Body A",
      "Cardio & Core",
      "Upper Body B",
      "Lower Body B",
      "Active Recovery",
      "Rest",
    ],
  },
  {
    id: "ppl_6",
    name: "6-Day Push / Pull / Legs (A/B)",
    tagline: "High-frequency PPL × 2 with distinct A & B sessions for hypertrophy",
    highlightBadge: "6 Days · PPL",
    trainingDays: 6,
    trainingDayIndices: [0, 1, 2, 3, 4, 5],
    slots: ["push", "pull", "legsA", "pushB", "pullB", "legsB", null],
    dayLabels: ["Push A", "Pull A", "Legs A", "Push B", "Pull B", "Legs B", "Rest"],
  },
  {
    id: "ppl_ul_5",
    name: "5-Day PPL + Upper / Lower",
    tagline: "Push, Pull, Legs, mid-week Rest on Thursday, then Upper & Lower",
    highlightBadge: "5 Days · Mid-week rest",
    trainingDays: 5,
    trainingDayIndices: [0, 1, 2, 4, 5],
    slots: ["push", "pull", "legsA", null, "upperB", "lowerB", null],
    dayLabels: ["Push A", "Pull A", "Legs A", "Rest", "Upper Body B", "Lower Body B", "Rest"],
  },
  {
    id: "classic_5",
    name: "5-Day Classic Muscle Split",
    tagline: "Chest/Tri, Back/Bi, Legs, mid-week Rest Thu, Shoulders & Arms",
    highlightBadge: "5 Days · Mid-week rest",
    trainingDays: 5,
    trainingDayIndices: [0, 1, 2, 4, 5],
    slots: [
      "chestTriceps",
      "backBiceps",
      "legsA",
      null,
      "shouldersCore",
      "armsConditioning",
      null,
    ],
    dayLabels: [
      "Chest & Triceps",
      "Back & Biceps",
      "Legs A",
      "Rest",
      "Shoulders & Core",
      "Arms & Conditioning",
      "Rest",
    ],
  },
  {
    id: "upper_lower_4",
    name: "4-Day Upper / Lower",
    tagline: "Mon/Tue Upper & Lower, mid-week Rest Wed, Thu/Fri Upper & Lower",
    highlightBadge: "4 Days · Mid-week rest",
    trainingDays: 4,
    trainingDayIndices: [0, 1, 3, 4],
    slots: ["upperA", "lowerA", null, "upperB", "lowerB", null, null],
    dayLabels: [
      "Upper Body A",
      "Lower Body A",
      "Rest",
      "Upper Body B",
      "Lower Body B",
      "Rest",
      "Rest",
    ],
  },
  {
    id: "full_body_3",
    name: "3-Day Full Body",
    tagline: "Three balanced compound sessions Mon / Wed / Fri with alternate rest",
    highlightBadge: "3 Days · Alternate rest",
    trainingDays: 3,
    trainingDayIndices: [0, 2, 4],
    slots: ["fullBodyA", null, "fullBodyB", null, "fullBodyC", null, null],
    dayLabels: ["Full Body A", "Rest", "Full Body B", "Rest", "Full Body C", "Rest", "Rest"],
  },
];

export const EXPERIENCE_LEVEL_META: Record<
  TrainingExperience,
  { label: string; summary: string }
> = {
  beginner: {
    label: "Beginner",
    summary: "2 working sets on compounds · 1–2 sets accessories · 10–15 reps",
  },
  intermediate: {
    label: "Intermediate",
    summary: "3 working sets on compounds · 2 sets accessories · 8–12 reps",
  },
  advanced: {
    label: "Advanced",
    summary: "4 working sets on compounds · 3 sets accessories · 6–12 reps",
  },
};

export function buildWorkoutProgramFromTemplate(
  templateId: WeeklyPlanTemplateId,
  experience: TrainingExperience,
  objective: FitnessObjective = "recomposition"
): WorkoutDayRoutine[] {
  const meta =
    WEEKLY_PLAN_TEMPLATES.find((t) => t.id === templateId) ??
    WEEKLY_PLAN_TEMPLATES[0];

  return WEEK_DAYS.map((dayMeta) => {
    const slotKey = meta.slots[dayMeta.dayIndex];
    const bp = slotKey ? BLUEPRINTS[slotKey] : null;
    if (!bp) {
      return {
        id: createUid("wday"),
        dayIndex: dayMeta.dayIndex,
        shortLabel: dayMeta.shortLabel,
        dayName: dayMeta.dayName,
        title: "Rest",
        focus: "Mid-week recovery, walking & mobility",
        estimatedDuration: "Rest day",
        isRestDay: true,
        exercises: [],
      };
    }
    return {
      id: createUid("wday"),
      dayIndex: dayMeta.dayIndex,
      shortLabel: dayMeta.shortLabel,
      dayName: dayMeta.dayName,
      title: bp.title,
      focus: bp.focus,
      estimatedDuration: bp.estimatedDuration,
      isRestDay: false,
      exercises: materializeExercises(bp.exercises, objective, experience),
    };
  });
}

export function detectActivePlanTemplateId(
  workoutProgram: WorkoutDayRoutine[]
): WeeklyPlanTemplateId | null {
  if (workoutProgram.length !== 7) return null;
  const byIdx = new Map(workoutProgram.map((d) => [d.dayIndex, d]));
  const norm = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/\band\b/g, "&")
      .replace(/\s+/g, " ");

  for (const tpl of WEEKLY_PLAN_TEMPLATES) {
    const matches = WEEK_DAYS.every((meta) => {
      const day = byIdx.get(meta.dayIndex);
      if (!day) return false;
      const expectedTitle = norm(tpl.dayLabels[meta.dayIndex]);
      const actualTitle = norm(day.title);
      if (expectedTitle === "rest") {
        return day.isRestDay || actualTitle === "rest";
      }
      return actualTitle === expectedTitle && !day.isRestDay;
    });
    if (matches) return tpl.id;
  }
  return null;
}

function selectSplitBlueprints(
  dayCount: number,
  objective: FitnessObjective
): DayBlueprint[] {
  if (dayCount <= 1) return [BLUEPRINTS.fullBodyA];
  if (dayCount === 2) return [BLUEPRINTS.fullBodyA, BLUEPRINTS.fullBodyB];
  if (dayCount === 3) {
    return objective === "endurance"
      ? [BLUEPRINTS.fullBodyA, BLUEPRINTS.cardioCore, BLUEPRINTS.fullBodyB]
      : [BLUEPRINTS.fullBodyA, BLUEPRINTS.fullBodyB, BLUEPRINTS.fullBodyC];
  }
  if (dayCount === 4) {
    return [
      BLUEPRINTS.upperA,
      BLUEPRINTS.lowerA,
      BLUEPRINTS.upperB,
      BLUEPRINTS.lowerB,
    ];
  }
  if (dayCount === 5) {
    return [
      BLUEPRINTS.push,
      BLUEPRINTS.pull,
      BLUEPRINTS.legsA,
      BLUEPRINTS.upperB,
      BLUEPRINTS.lowerB,
    ];
  }
  return [
    BLUEPRINTS.push,
    BLUEPRINTS.pull,
    BLUEPRINTS.legsA,
    BLUEPRINTS.pushB,
    BLUEPRINTS.pullB,
    BLUEPRINTS.legsB,
  ];
}

export function buildEmptyWorkoutProgram(): WorkoutDayRoutine[] {
  return WEEK_DAYS.map((d) => ({
    id: createUid("wday"),
    dayIndex: d.dayIndex,
    shortLabel: d.shortLabel,
    dayName: d.dayName,
    title: "Rest",
    focus: "Set up your schedule in Onboarding or Edit",
    estimatedDuration: "Rest day",
    isRestDay: true,
    exercises: [],
  }));
}

export function buildPersonalizedWorkoutProgram({
  availableDays,
  objective,
  experience,
  templateId,
}: {
  availableDays: number[];
  objective: FitnessObjective;
  experience: TrainingExperience;
  templateId?: WeeklyPlanTemplateId | "auto";
}): WorkoutDayRoutine[] {
  if (templateId && templateId !== "auto") {
    return buildWorkoutProgramFromTemplate(templateId, experience, objective);
  }
  const uniqueDays = [...new Set(availableDays)]
    .filter((d) => d >= 0 && d <= 6)
    .sort((a, b) => a - b);
  const chosenDays = uniqueDays.length > 0 ? uniqueDays : [0, 2, 4];
  const split = selectSplitBlueprints(chosenDays.length, objective);
  const slotByDay = new Map<number, DayBlueprint>();
  chosenDays.forEach((dayIdx, idx) => {
    slotByDay.set(dayIdx, split[idx % split.length]);
  });

  return WEEK_DAYS.map((dayMeta) => {
    const bp = slotByDay.get(dayMeta.dayIndex);
    if (!bp) {
      return {
        id: createUid("wday"),
        dayIndex: dayMeta.dayIndex,
        shortLabel: dayMeta.shortLabel,
        dayName: dayMeta.dayName,
        title: "Rest",
        focus: "Recovery & mobility",
        estimatedDuration: "Rest day",
        isRestDay: true,
        exercises: [],
      };
    }
    return {
      id: createUid("wday"),
      dayIndex: dayMeta.dayIndex,
      shortLabel: dayMeta.shortLabel,
      dayName: dayMeta.dayName,
      title: bp.title,
      focus: bp.focus,
      estimatedDuration: bp.estimatedDuration,
      isRestDay: false,
      exercises: materializeExercises(bp.exercises, objective, experience),
    };
  });
}

function scaleGrams(baseGrams: number, scale: number, step = 5): number {
  const raw = baseGrams * scale;
  return Math.max(step, Math.round(raw / step) * step);
}

export function buildPersonalizedMealPlan({
  dailyCalories,
  mealScheduleType,
  mealTimes,
  dietaryPreferences,
}: {
  dailyCalories: number;
  dailyProteinG: number;
  mealScheduleType: MealScheduleType;
  mealTimes: string[];
  dietaryPreferences: string[];
}): PlannedMealSlot[] {
  const scale = Math.max(0.65, Math.min(1.65, roundTo(dailyCalories / 2200, 2)));
  const prefsLower = dietaryPreferences.join(" ").toLowerCase();
  const isPlantOnly =
    prefsLower.includes("vegan") ||
    prefsLower.includes("vegetarian") ||
    prefsLower.includes("fasting") ||
    prefsLower.includes("plant");

  const t1 = mealTimes[0] || (mealScheduleType.startsWith("two") ? "12:00" : "08:00");
  const t2 = mealTimes[1] || (mealScheduleType.startsWith("two") ? "20:00" : "13:00");

  const lunchProtein = isPlantOnly
    ? { foodId: "lentils-cooked", name: "Cooked brown/red lentils", unit: "g" as const, grams: scaleGrams(240, scale) }
    : { foodId: "chicken-breast-cooked", name: "Chicken breast (cooked, skinless)", unit: "g" as const, grams: scaleGrams(180, scale) };

  const dinnerProtein = isPlantOnly
    ? { foodId: "chickpeas-cooked", name: "Cooked chickpeas", unit: "g" as const, grams: scaleGrams(220, scale) }
    : { foodId: "tibs-lean-beef", name: "Lean beef tibs (cooked, before added oil)", unit: "g" as const, grams: scaleGrams(170, scale) };

  const breakfastSlot: PlannedMealSlot = {
    id: createUid("slot"),
    title: isPlantOnly ? "Oats & Fruit Bowl" : "High-Protein Breakfast",
    time: t1,
    emoji: "🥣",
    items: isPlantOnly
      ? [
          { foodId: "oats-dry", name: "Rolled oats (dry)", quantity: scaleGrams(75, scale), unit: "g", grams: scaleGrams(75, scale) },
          { foodId: "soraa-soya-powder", name: "Soraa soya powder", quantity: scaleGrams(35, scale), unit: "g", grams: scaleGrams(35, scale) },
          { foodId: "banana", name: "Banana", quantity: scaleGrams(120, scale, 10), unit: "g", grams: scaleGrams(120, scale, 10) },
        ]
      : [
          { foodId: "boiled-egg", name: "Boiled eggs", quantity: 3, unit: "serving", grams: 150 },
          { foodId: "oats-dry", name: "Rolled oats (dry)", quantity: scaleGrams(60, scale), unit: "g", grams: scaleGrams(60, scale) },
          { foodId: "low-fat-milk", name: "Low-fat milk", quantity: scaleGrams(250, scale, 25), unit: "ml", grams: scaleGrams(250, scale, 25) },
          { foodId: "banana", name: "Banana", quantity: scaleGrams(120, scale, 10), unit: "g", grams: scaleGrams(120, scale, 10) },
        ],
  };

  const mainLunchSlot: PlannedMealSlot = {
    id: createUid("slot"),
    title: isPlantOnly ? "Shiro & Lentil Bowl" : "Main Meal 1 (Protein & Greens)",
    time: mealScheduleType.startsWith("two") ? t1 : t2,
    emoji: isPlantOnly ? "🍲" : "🍗",
    items: [
      {
        foodId: lunchProtein.foodId,
        name: lunchProtein.name,
        quantity: lunchProtein.grams,
        unit: lunchProtein.unit,
        grams: lunchProtein.grams,
      },
      {
        foodId: "teff-injera",
        name: "Teff injera (prepared)",
        quantity: scaleGrams(180, scale, 10),
        unit: "g",
        grams: scaleGrams(180, scale, 10),
      },
      {
        foodId: "gomen",
        name: "Gomen (cooked collard greens, no added oil)",
        quantity: scaleGrams(160, scale, 10),
        unit: "g",
        grams: scaleGrams(160, scale, 10),
      },
      {
        foodId: "cooking-oil",
        name: "Cooking oil",
        quantity: scaleGrams(10, scale, 5),
        unit: "g",
        grams: scaleGrams(10, scale, 5),
      },
    ],
  };

  const shakeSlot: PlannedMealSlot = {
    id: createUid("slot"),
    title: "Post-Workout Protein Shake",
    time: "18:00",
    emoji: "🥤",
    items: [
      {
        foodId: "soraa-soya-powder",
        name: "Soraa soya powder",
        quantity: scaleGrams(45, scale),
        unit: "g",
        grams: scaleGrams(45, scale),
      },
      ...(isPlantOnly
        ? [
            {
              foodId: "apple",
              name: "Apple",
              quantity: scaleGrams(150, scale, 10),
              unit: "g" as const,
              grams: scaleGrams(150, scale, 10),
            },
          ]
        : [
            {
              foodId: "low-fat-milk",
              name: "Low-fat milk",
              quantity: scaleGrams(250, scale, 25),
              unit: "ml" as const,
              grams: scaleGrams(250, scale, 25),
            },
          ]),
      {
        foodId: "banana",
        name: "Banana",
        quantity: scaleGrams(115, scale, 5),
        unit: "g",
        grams: scaleGrams(115, scale, 5),
      },
    ],
  };

  const mainDinnerSlot: PlannedMealSlot = {
    id: createUid("slot"),
    title: isPlantOnly ? "Chickpea & Misir Dinner" : "Main Meal 2 (Dinner)",
    time: mealScheduleType.startsWith("two") ? t2 : "19:30",
    emoji: "🍛",
    items: [
      {
        foodId: dinnerProtein.foodId,
        name: dinnerProtein.name,
        quantity: dinnerProtein.grams,
        unit: dinnerProtein.unit,
        grams: dinnerProtein.grams,
      },
      {
        foodId: "misir-wot",
        name: "Misir wot (cooked spiced red lentils)",
        quantity: scaleGrams(160, scale, 10),
        unit: "g",
        grams: scaleGrams(160, scale, 10),
      },
      {
        foodId: "rice-cooked",
        name: "Cooked rice",
        quantity: scaleGrams(180, scale, 10),
        unit: "g",
        grams: scaleGrams(180, scale, 10),
      },
      {
        foodId: "tomato-cucumber-salad",
        name: "Tomato & cucumber salad (no oil)",
        quantity: 200,
        unit: "g",
        grams: 200,
      },
    ],
  };

  if (mealScheduleType === "two_meals") {
    return [mainLunchSlot, mainDinnerSlot];
  }
  if (mealScheduleType === "two_meals_shake") {
    return [mainLunchSlot, shakeSlot, mainDinnerSlot];
  }
  if (mealScheduleType === "four_meals") {
    return [breakfastSlot, mainLunchSlot, shakeSlot, mainDinnerSlot];
  }
  return [breakfastSlot, mainLunchSlot, mainDinnerSlot];
}
