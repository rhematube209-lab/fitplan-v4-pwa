import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("Supabase PostgreSQL schema and RLS policy verification", () => {
  const schemaPath = path.resolve(
    process.cwd(),
    "supabase/migrations/20261126000001_initial_schema.sql"
  );
  const sql = fs.readFileSync(schemaPath, "utf8");

  const expectedTables = [
    "profiles",
    "fitness_goals",
    "user_preferences",
    "foods",
    "custom_foods",
    "meals",
    "meal_items",
    "meal_presets",
    "meal_plans",
    "exercises",
    "workout_programs",
    "workout_days",
    "workout_exercises",
    "workout_sessions",
    "workout_sets",
    "weight_logs",
    "body_measurements",
    "progress_photos",
    "water_logs",
    "sleep_logs",
    "step_logs",
    "habits",
    "habit_logs",
    "shopping_lists",
    "shopping_items",
    "notifications",
  ];

  it("defines all 26 relational entities and enables RLS on every single one", () => {
    for (const table of expectedTables) {
      expect(sql).toContain(`create table if not exists public.${table}`);
      expect(sql).toContain(`alter table public.${table} enable row level security`);
    }
  });

  it("enforces auth.uid() isolation and keeps progress-photos storage private", () => {
    expect(sql).toContain("using ((select auth.uid()) = id)");
    expect(sql).toContain("using ((select auth.uid()) = user_id)");
    expect(sql).toContain("'progress-photos'");
    expect(sql).toContain("false,");
    expect(sql).toContain(
      "(storage.foldername(name))[1] = (select auth.uid())::text"
    );
  });
});
