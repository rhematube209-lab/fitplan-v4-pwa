import type { ExerciseLibraryItem } from "@/types/fitplan";

export interface ExerciseLookupInput {
  id: string;
  exerciseId?: string;
  name: string;
  targetSets?: number;
  targetReps?: string;
  notes?: string;
}

export function getExerciseVideoHref(ex: ExerciseLibraryItem): string {
  return (
    ex.videoUrl ||
    `https://www.youtube.com/results?search_query=${encodeURIComponent(
      ex.videoSearchQuery
    )}`
  );
}

export function findLibraryExercise(
  catalog: ExerciseLibraryItem[],
  exercise: ExerciseLookupInput
): ExerciseLibraryItem {
  if (exercise.exerciseId) {
    const byId = catalog.find((item) => item.id === exercise.exerciseId);
    if (byId) return byId;
  }
  const normalized = exercise.name.trim().toLowerCase();
  const byName = catalog.find(
    (item) => item.name.trim().toLowerCase() === normalized
  );
  if (byName) return byName;

  const targetSummary =
    exercise.targetSets != null && exercise.targetReps
      ? `Perform ${exercise.targetSets} sets of ${exercise.targetReps} with controlled tempo.`
      : exercise.targetReps
        ? `Target: ${exercise.targetReps} with controlled tempo.`
        : "Perform each rep with controlled tempo and full range of motion.";

  return {
    id: exercise.exerciseId ?? exercise.id,
    name: exercise.name,
    muscleGroup: "Custom",
    secondaryMuscles: [],
    equipment: "Custom",
    difficulty: "beginner",
    instructions: exercise.notes?.trim() || targetSummary,
    commonMistakes: [],
    alternatives: [],
    videoSearchQuery: `${exercise.name} proper exercise form tutorial`,
  };
}
