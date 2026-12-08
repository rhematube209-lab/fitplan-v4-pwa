"use client";

import React from "react";
import Image from "next/image";
import { ExternalLink, Play, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { WorkoutSplitCategory } from "@/lib/exercise-categories";
import { getExerciseVideoHref } from "@/lib/exercise-media";
import type { ExerciseLibraryItem } from "@/types/fitplan";

export function ExercisePreviewDialog({
  exercise,
  categories,
  onAddToRoutine,
  onClose,
}: {
  exercise: ExerciseLibraryItem | null;
  categories?: WorkoutSplitCategory[];
  onAddToRoutine?: (exercise: ExerciseLibraryItem) => void;
  onClose: () => void;
}) {
  if (!exercise) return null;

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title={exercise.name}
        subtitle={`${exercise.muscleGroup} · ${exercise.equipment} · ${exercise.difficulty}`}
      >
        <div className="space-y-4">
          {categories && categories.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <span
                  key={cat}
                  className="px-2.5 py-0.5 rounded-full bg-[var(--fp-accent-soft)] text-[var(--fp-accent)] text-[11px] font-semibold"
                >
                  {cat}
                </span>
              ))}
            </div>
          )}

          {(exercise.imageUrl || exercise.secondaryImageUrl) && (
            <div className="grid grid-cols-2 gap-2.5">
              {exercise.imageUrl && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--fp-muted)]">
                    Start position
                  </div>
                  <Image
                    src={exercise.imageUrl}
                    alt={`${exercise.name} start position`}
                    width={480}
                    height={360}
                    unoptimized
                    className="w-full aspect-[4/3] object-cover rounded-xl border border-[var(--fp-line)] bg-[var(--fp-card2)]"
                  />
                </div>
              )}
              {exercise.secondaryImageUrl && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--fp-muted)]">
                    End position
                  </div>
                  <Image
                    src={exercise.secondaryImageUrl}
                    alt={`${exercise.name} finish position`}
                    width={480}
                    height={360}
                    unoptimized
                    className="w-full aspect-[4/3] object-cover rounded-xl border border-[var(--fp-line)] bg-[var(--fp-card2)]"
                  />
                </div>
              )}
            </div>
          )}

          <div className="rounded-xl bg-[var(--fp-card2)]/60 p-3.5 space-y-1.5">
            <div className="text-xs font-bold">How to perform</div>
            <p className="text-xs text-[var(--fp-text)] leading-relaxed">
              {exercise.instructions}
            </p>
          </div>

          {exercise.commonMistakes.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-bold">Common mistakes to avoid</div>
              <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--fp-muted)] leading-relaxed">
                {exercise.commonMistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          {(exercise.secondaryMuscles.length > 0 ||
            exercise.alternatives.length > 0) && (
            <div className="space-y-1.5 pt-2 border-t border-[var(--fp-line)]/70 text-xs text-[var(--fp-muted)]">
              {exercise.secondaryMuscles.length > 0 && (
                <div>
                  <strong className="text-[var(--fp-text)]">Secondary:</strong>{" "}
                  {exercise.secondaryMuscles.join(", ")}
                </div>
              )}
              {exercise.alternatives.length > 0 && (
                <div>
                  <strong className="text-[var(--fp-text)]">Alternatives:</strong>{" "}
                  {exercise.alternatives.join(", ")}
                </div>
              )}
            </div>
          )}

          <div className="space-y-2 pt-1">
            {onAddToRoutine && (
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={() => onAddToRoutine(exercise)}
              >
                <Plus className="h-4 w-4" /> Add to Weekly Plan
              </Button>
            )}
            <a
              href={getExerciseVideoHref(exercise)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] text-xs font-bold hover:opacity-95 transition-opacity"
            >
              <Play className="h-4 w-4 fill-current" /> Watch Short Form Video
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
