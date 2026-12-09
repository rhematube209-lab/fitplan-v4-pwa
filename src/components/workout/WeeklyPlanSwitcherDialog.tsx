"use client";

import React, { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/progress";
import {
  buildWorkoutProgramFromTemplate,
  EXPERIENCE_LEVEL_META,
  WEEKLY_PLAN_TEMPLATES,
  type WeeklyPlanTemplateId,
} from "@/lib/plan-builder";
import type {
  FitnessObjective,
  TrainingExperience,
  WorkoutDayRoutine,
} from "@/types/fitplan";

const SHORT_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const EXPERIENCE_LEVELS: readonly TrainingExperience[] = [
  "beginner",
  "intermediate",
  "advanced",
];

export function WeeklyPlanSwitcherDialog({
  open,
  onClose,
  activeTemplateId,
  initialExperience,
  objective,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  activeTemplateId: WeeklyPlanTemplateId | null;
  initialExperience: TrainingExperience;
  objective: FitnessObjective;
  onApply: (
    templateId: WeeklyPlanTemplateId,
    experience: TrainingExperience,
    program: WorkoutDayRoutine[]
  ) => void;
}) {
  const [selectedId, setSelectedId] = useState<WeeklyPlanTemplateId>(
    activeTemplateId ?? "ppl_6"
  );
  const [experience, setExperience] =
    useState<TrainingExperience>(initialExperience);
  const [previewId, setPreviewId] = useState<WeeklyPlanTemplateId | null>(null);

  const selectedTemplate =
    WEEKLY_PLAN_TEMPLATES.find((t) => t.id === selectedId) ??
    WEEKLY_PLAN_TEMPLATES[0];

  const generatedSelected = useMemo(
    () => buildWorkoutProgramFromTemplate(selectedId, experience, objective),
    [selectedId, experience, objective]
  );

  const previewProgram = useMemo(
    () =>
      previewId
        ? buildWorkoutProgramFromTemplate(previewId, experience, objective)
        : null,
    [previewId, experience, objective]
  );

  if (!open) return null;

  return (
    <Dialog open={true} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent
        className="md:max-w-[600px]"
        title="Choose weekly plan"
        subtitle="Switch training split & intensity level"
      >
        <div className="space-y-4">
          {/* Experience level customization */}
          <div className="rounded-xl bg-[var(--fp-card2)]/70 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">Experience level</span>
              <span className="text-[11px] text-[var(--fp-muted)]">
                Scales sets, reps &amp; rest
              </span>
            </div>
            <div
              role="group"
              aria-label="Customize plan experience level"
              className="grid grid-cols-3 gap-1.5"
            >
              {EXPERIENCE_LEVELS.map((lvl) => {
                const active = experience === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setExperience(lvl)}
                    className={`min-h-[36px] rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] border-transparent"
                        : "bg-[var(--fp-card)] text-[var(--fp-muted)] border-[var(--fp-line)] hover:text-[var(--fp-text)]"
                    }`}
                  >
                    {EXPERIENCE_LEVEL_META[lvl].label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--fp-muted)]">
              {EXPERIENCE_LEVEL_META[experience].summary}
            </p>
          </div>

          {/* Plan template options */}
          <div className="space-y-2.5">
            {WEEKLY_PLAN_TEMPLATES.map((tpl) => {
              const selected = selectedId === tpl.id;
              const isCurrent = activeTemplateId === tpl.id;
              const isExpanded = previewId === tpl.id;

              return (
                <div
                  key={tpl.id}
                  className={`rounded-2xl border p-3.5 transition-colors ${
                    selected
                      ? "border-[var(--fp-accent)] bg-[var(--fp-accent-soft)]/30"
                      : "border-[var(--fp-line)] bg-[var(--fp-card)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(tpl.id)}
                    aria-pressed={selected}
                    className="w-full text-left space-y-2 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`h-4 w-4 rounded-full border grid place-items-center shrink-0 ${
                            selected
                              ? "bg-[var(--fp-accent)] border-[var(--fp-accent)] text-[var(--fp-accent-fg)]"
                              : "border-[var(--fp-line)]"
                          }`}
                        >
                          {selected && <Check className="h-3 w-3" />}
                        </span>
                        <span className="text-sm font-bold leading-snug">
                          {tpl.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isCurrent && <Badge>Active</Badge>}
                        <Badge variant="muted">{tpl.highlightBadge}</Badge>
                      </div>
                    </div>

                    <p className="text-xs text-[var(--fp-muted)] pl-6">
                      {tpl.tagline}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pl-6">
                      {tpl.dayLabels.map((label, idx) => {
                        const isRest = label === "Rest";
                        return (
                          <span
                            key={`${tpl.id}-${SHORT_DAYS[idx]}`}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                              isRest
                                ? "bg-[var(--fp-card2)] text-[var(--fp-muted)]"
                                : "bg-[var(--fp-card2)] text-[var(--fp-text)] border border-[var(--fp-line)]/70"
                            }`}
                          >
                            {SHORT_DAYS[idx]}: {label}
                          </span>
                        );
                      })}
                    </div>
                  </button>

                  <div className="pt-2 pl-6">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewId((prev) =>
                          prev === tpl.id ? null : tpl.id
                        )
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--fp-accent)] hover:underline cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" /> Hide workouts
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" /> Preview{" "}
                          {EXPERIENCE_LEVEL_META[experience].label.toLowerCase()}{" "}
                          workouts
                        </>
                      )}
                    </button>

                    {isExpanded && previewProgram && (
                      <div className="mt-2.5 space-y-2 border-t border-[var(--fp-line)]/70 pt-2.5">
                        {previewProgram.map((day) => (
                          <div
                            key={day.dayIndex}
                            className="rounded-xl bg-[var(--fp-card2)]/70 px-3 py-2 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2 font-semibold">
                              <span>
                                {day.shortLabel} · {day.title}
                              </span>
                              <span className="text-[11px] font-normal text-[var(--fp-muted)]">
                                {day.isRestDay
                                  ? "Recovery"
                                  : `${day.exercises.length} exercises`}
                              </span>
                            </div>
                            {!day.isRestDay && (
                              <div className="mt-1 space-y-0.5 text-[11px] text-[var(--fp-muted)]">
                                {day.exercises.map((ex) => (
                                  <div
                                    key={ex.id}
                                    className="flex items-center justify-between gap-2"
                                  >
                                    <span className="truncate">{ex.name}</span>
                                    <span className="tabular-nums shrink-0 font-medium text-[var(--fp-text)]">
                                      {ex.targetSets} × {ex.targetReps}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-1 space-y-2">
            <p className="text-[11px] text-[var(--fp-muted)] text-center">
              Switching updates your Mon–Sun schedule only. Past sessions, PRs
              &amp; calendar history stay preserved.
            </p>
            <Button
              type="button"
              className="w-full"
              onClick={() =>
                onApply(selectedId, experience, generatedSelected)
              }
            >
              <Layers className="h-4 w-4" /> Apply {selectedTemplate.name} (
              {EXPERIENCE_LEVEL_META[experience].label})
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
