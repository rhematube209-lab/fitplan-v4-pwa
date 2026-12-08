import {
  computePersonalRecords,
  type SuggestedWorkoutSet,
} from "@/lib/analytics";
import { roundTo } from "@/lib/nutrition";
import type {
  ActiveWorkoutState,
  WeightUnit,
  WorkoutSession,
  WorkoutSetLog,
} from "@/types/fitplan";

export interface PlateCount {
  weight: number;
  count: number;
}

export interface PlateCalculationResult {
  unit: WeightUnit;
  targetWeight: number;
  barWeight: number;
  perSideWeight: number;
  achievableWeight: number;
  remainder: number;
  platesPerSide: PlateCount[];
}

const STANDARD_PLATES: Record<WeightUnit, readonly number[]> = {
  kg: [20, 15, 10, 5, 2.5, 1.25],
  lb: [45, 35, 25, 10, 5, 2.5],
};

export const BAR_WEIGHT_PRESETS: Record<WeightUnit, readonly number[]> = {
  kg: [20, 15, 10, 0],
  lb: [45, 35, 15, 0],
};

export function calculateBarbellPlates(
  targetWeight: number,
  unit: WeightUnit,
  barWeight?: number
): PlateCalculationResult {
  const defaultBar = unit === "kg" ? 20 : 45;
  const safeBar =
    barWeight !== undefined && Number.isFinite(barWeight) && barWeight >= 0
      ? roundTo(barWeight, 2)
      : defaultBar;
  const safeTarget =
    Number.isFinite(targetWeight) && targetWeight >= 0
      ? roundTo(targetWeight, 2)
      : safeBar;

  if (safeTarget <= safeBar) {
    return {
      unit,
      targetWeight: safeTarget,
      barWeight: safeBar,
      perSideWeight: 0,
      achievableWeight: safeBar,
      remainder: 0,
      platesPerSide: [],
    };
  }

  let remainingScaled = Math.round(((safeTarget - safeBar) / 2) * 100);
  const platesPerSide: PlateCount[] = [];
  let loadedPerSideScaled = 0;

  for (const plate of STANDARD_PLATES[unit]) {
    const plateScaled = Math.round(plate * 100);
    if (remainingScaled >= plateScaled) {
      const count = Math.floor(remainingScaled / plateScaled);
      platesPerSide.push({ weight: plate, count });
      loadedPerSideScaled += count * plateScaled;
      remainingScaled -= count * plateScaled;
    }
  }

  const achievableWeight = roundTo(safeBar + (loadedPerSideScaled / 100) * 2, 2);
  const remainder = roundTo(safeTarget - achievableWeight, 2);

  return {
    unit,
    targetWeight: safeTarget,
    barWeight: safeBar,
    perSideWeight: roundTo(loadedPerSideScaled / 100, 2),
    achievableWeight,
    remainder,
    platesPerSide,
  };
}

function resolvePreviousSetForIndex(
  previousSets: SuggestedWorkoutSet[],
  idx: number
): SuggestedWorkoutSet | undefined {
  const direct = previousSets[idx];
  if (direct && direct.weightKg != null) return direct;

  for (let i = Math.min(idx, previousSets.length - 1); i >= 0; i--) {
    if (previousSets[i]?.weightKg != null) return previousSets[i];
  }
  return previousSets.find((s) => s.weightKg != null);
}

export function hasPreviousFillableWeights(
  currentSets: WorkoutSetLog[],
  previousSets: SuggestedWorkoutSet[]
): boolean {
  if (previousSets.length === 0) return false;
  const hasAnyPrevWeight = previousSets.some((s) => s.weightKg != null);
  if (!hasAnyPrevWeight) return false;

  return currentSets.some((set, idx) => {
    const match = resolvePreviousSetForIndex(previousSets, idx);
    if (!match || match.weightKg == null) return false;
    return set.weightKg == null || set.weightKg !== match.weightKg;
  });
}

export function applyPreviousSetsToActiveExercise(
  currentSets: WorkoutSetLog[],
  previousSets: SuggestedWorkoutSet[]
): WorkoutSetLog[] {
  if (previousSets.length === 0) return currentSets;
  const anyMissingWeight = currentSets.some((s) => s.weightKg == null);

  return currentSets.map((set, idx) => {
    const match = resolvePreviousSetForIndex(previousSets, idx);
    if (!match) return set;

    // If some sets are missing weights, fill missing slots first; otherwise sync all set weights to previous
    const nextWeight = anyMissingWeight
      ? set.weightKg ?? match.weightKg ?? null
      : match.weightKg ?? set.weightKg ?? null;

    return {
      ...set,
      weightKg: nextWeight,
      reps: set.reps ?? match.reps ?? null,
    };
  });
}

export interface ExercisePRHit {
  exerciseId: string;
  exerciseName: string;
  bestSetId: string;
  weightKg: number;
  reps: number | null;
  previousBestKg: number;
}

export function findWorkoutPRs(
  exercises: ActiveWorkoutState["exercises"],
  priorSessions: WorkoutSession[],
  excludeSessionId?: string
): {
  byExerciseId: Map<string, ExercisePRHit>;
  summaryPRs: ExercisePRHit[];
} {
  const baselineSessions = excludeSessionId
    ? priorSessions.filter((s) => s.id !== excludeSessionId)
    : priorSessions;
  const priorRecords = computePersonalRecords(baselineSessions);
  const priorByName = new Map(
    priorRecords.map((pr) => [pr.exerciseName.trim().toLowerCase(), pr])
  );

  const byExerciseId = new Map<string, ExercisePRHit>();
  const summaryPRs: ExercisePRHit[] = [];

  for (const ex of exercises) {
    const key = ex.name.trim().toLowerCase();
    const prior = priorByName.get(key);
    if (!prior) continue;

    let bestSet: WorkoutSetLog | null = null;
    for (const set of ex.sets) {
      if (
        !set.completed ||
        set.setType !== "working" ||
        set.weightKg == null ||
        set.weightKg <= 0
      ) {
        continue;
      }

      const beatsPrior =
        set.weightKg > prior.maxWeightKg ||
        (set.weightKg === prior.maxWeightKg &&
          (set.reps ?? 0) > (prior.bestRepsAtMax ?? 0));
      if (!beatsPrior) continue;

      if (
        !bestSet ||
        set.weightKg > (bestSet.weightKg ?? 0) ||
        (set.weightKg === (bestSet.weightKg ?? 0) &&
          (set.reps ?? 0) > (bestSet.reps ?? 0))
      ) {
        bestSet = set;
      }
    }

    if (bestSet && bestSet.weightKg != null) {
      const hit: ExercisePRHit = {
        exerciseId: ex.id,
        exerciseName: ex.name,
        bestSetId: bestSet.id,
        weightKg: bestSet.weightKg,
        reps: bestSet.reps,
        previousBestKg: prior.maxWeightKg,
      };
      byExerciseId.set(ex.id, hit);
      summaryPRs.push(hit);
    }
  }

  return { byExerciseId, summaryPRs };
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new Ctor();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function unlockRestAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
  } catch {
    // Ignore audio context restriction errors
  }
}

export function playRestCompleteSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const playTone = (freq: number, startOffset: number, dur: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.09, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.02);
    };

    // Clean ascending 2-note chime
    playTone(880, 0, 0.18);
    playTone(1174.66, 0.16, 0.24);
  } catch {
    // Ignore audio errors when playback is disallowed
  }
}
