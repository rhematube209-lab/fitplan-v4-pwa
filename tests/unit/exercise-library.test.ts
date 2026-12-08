import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_V4_WORKOUT_PROGRAM } from "@/data/defaults";
import { SYSTEM_EXERCISES } from "@/data/exercises";
import {
  buildRoutineCategoryLookup,
  getExerciseWorkoutCategories,
  WORKOUT_SPLIT_CATEGORIES,
} from "@/lib/exercise-categories";

describe("Exercise Library catalog, images, and short video links", () => {
  it("categorizes every exercise into Upper A, Lower A, Push/Pull Mix, Cardio, Upper B, or Lower B", () => {
    const lookup = buildRoutineCategoryLookup(DEFAULT_V4_WORKOUT_PROGRAM);
    const counts = new Map<string, number>();

    for (const ex of SYSTEM_EXERCISES) {
      const cats = getExerciseWorkoutCategories(ex, lookup);
      expect(
        cats.length,
        `Exercise "${ex.name}" has no workout category`
      ).toBeGreaterThan(0);
      for (const c of cats) {
        counts.set(c, (counts.get(c) ?? 0) + 1);
      }
    }

    for (const category of WORKOUT_SPLIT_CATEGORIES) {
      expect(
        counts.get(category) ?? 0,
        `Workout category "${category}" should be populated`
      ).toBeGreaterThanOrEqual(10);
    }
  });
  it("contains at least 10 best exercises in every muscle group", () => {
    const counts = new Map<string, number>();
    for (const ex of SYSTEM_EXERCISES) {
      counts.set(ex.muscleGroup, (counts.get(ex.muscleGroup) ?? 0) + 1);
    }

    expect(counts.size).toBeGreaterThanOrEqual(12);
    for (const [muscleGroup, count] of counts.entries()) {
      expect(
        count,
        `Muscle group "${muscleGroup}" has only ${count} exercises (expected >= 10)`
      ).toBeGreaterThanOrEqual(10);
    }
  });

  it("assigns unique IDs, local start/end workout images on disk, and real short video URLs to every exercise", () => {
    const ids = new Set<string>();
    const publicDir = path.resolve(process.cwd(), "public");

    for (const ex of SYSTEM_EXERCISES) {
      expect(ids.has(ex.id), `Duplicate ID: ${ex.id}`).toBe(false);
      ids.add(ex.id);

      expect(ex.imageUrl, `${ex.id} missing imageUrl`).toMatch(
        /^\/exercises\/.+\.jpg$/
      );
      expect(ex.secondaryImageUrl, `${ex.id} missing secondaryImageUrl`).toMatch(
        /^\/exercises\/.+\.jpg$/
      );

      const primaryPath = path.join(publicDir, ex.imageUrl!.slice(1));
      const secondaryPath = path.join(publicDir, ex.secondaryImageUrl!.slice(1));
      expect(
        fs.existsSync(primaryPath),
        `Missing image file on disk: ${primaryPath}`
      ).toBe(true);
      expect(
        fs.existsSync(secondaryPath),
        `Missing image file on disk: ${secondaryPath}`
      ).toBe(true);

      expect(ex.videoUrl, `${ex.id} missing direct short videoUrl`).toMatch(
        /^https:\/\/(www\.youtube\.com\/shorts\/|youtu\.be\/)[A-Za-z0-9_-]{11}$/
      );
      expect(ex.instructions.trim().length).toBeGreaterThan(20);
      expect(ex.commonMistakes.length).toBeGreaterThan(0);
      expect(ex.alternatives.length).toBeGreaterThan(0);
    }
  });
});
