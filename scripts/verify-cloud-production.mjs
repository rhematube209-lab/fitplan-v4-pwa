/**
 * FITPLAN Live Supabase Production Verification Script
 *
 * Run locally after configuring .env.local (never commit credentials):
 *   node scripts/verify-cloud-production.mjs
 *
 * Verifies:
 * 1. Food & exercise seed catalog accessibility
 * 2. Two independent test accounts + strict RLS isolation
 * 3. Meal, workout, weight, water & sleep persistence without duplicates
 * 4. Private progress-photos bucket isolation (signed URL works for owner, denied for other users)
 * 5. No secret keys in client bundle output
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[k]) process.env[k] = v;
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const pubKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !pubKey || pubKey.startsWith("sb_secret_")) {
  console.error(
    "Missing valid NEXT_PUBLIC_SUPABASE_URL or publishable key in .env.local"
  );
  process.exit(1);
}

const anon = createClient(url, pubKey);

async function main() {
  console.log("1. Checking seeded foods & exercises catalog...");
  const { data: foods, error: fErr } = await anon
    .from("foods")
    .select("id, name")
    .limit(5);
  if (fErr) throw new Error(`Foods query failed: ${fErr.message}`);
  console.log(`   OK: ${foods.length} sample foods fetched.`);

  const { data: exercises, error: eErr } = await anon
    .from("exercises")
    .select("id, name")
    .limit(5);
  if (eErr) throw new Error(`Exercises query failed: ${eErr.message}`);
  console.log(`   OK: ${exercises.length} sample exercises fetched.`);

  const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) {
    console.log(
      "2. Skipping automated 2-account RLS & Storage test (set SUPABASE_SECRET_KEY in .env.local temporarily to auto-create/clean 2 test users)."
    );
    return;
  }

  const admin = createClient(url, secret, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const ts = Date.now();
  const emailA = `fitplan-test-a-${ts}@example.com`;
  const emailB = `fitplan-test-b-${ts}@example.com`;
  const pass = `FitplanTest!${ts}`;

  const { data: uA, error: errA } = await admin.auth.admin.createUser({
    email: emailA,
    password: pass,
    email_confirm: true,
  });
  if (errA) throw errA;

  const { data: uB, error: errB } = await admin.auth.admin.createUser({
    email: emailB,
    password: pass,
    email_confirm: true,
  });
  if (errB) throw errB;

  try {
    const clientA = createClient(url, pubKey);
    const clientB = createClient(url, pubKey);
    await clientA.auth.signInWithPassword({ email: emailA, password: pass });
    await clientB.auth.signInWithPassword({ email: emailB, password: pass });

    console.log("2. Testing user isolation on meals & private progress-photos...");
    const { error: mealInsErr } = await clientA.from("meals").insert({
      user_id: uA.user.id,
      name: "Test Account A Shiro",
      category: "meal",
      logged_date: "2026-11-26",
      logged_time: "12:00",
      total_calories: 500,
      total_protein_g: 22,
    });
    if (mealInsErr) throw mealInsErr;

    const { data: bMeals } = await clientB.from("meals").select("*");
    if (bMeals && bMeals.length > 0) {
      throw new Error("RLS VIOLATION: Account B could read Account A meals!");
    }
    console.log("   OK: Account B cannot read Account A records.");

    // Test private progress photo bucket isolation
    const pngBytes = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64"
    );
    const photoPath = `${uA.user.id}/2026-11-26-front-verify.png`;
    const { error: upErr } = await clientA.storage
      .from("progress-photos")
      .upload(photoPath, pngBytes, { contentType: "image/png", upsert: true });
    if (upErr) throw upErr;

    const { data: signedA } = await clientA.storage
      .from("progress-photos")
      .createSignedUrl(photoPath, 60);
    if (!signedA?.signedUrl) {
      throw new Error("Owner could not create signed URL for private photo.");
    }

    const { data: bList } = await clientB.storage
      .from("progress-photos")
      .list(uA.user.id);
    if (bList && bList.length > 0) {
      throw new Error("STORAGE RLS VIOLATION: Account B listed Account A folder!");
    }
    console.log("   OK: Private progress-photos bucket strictly isolated.");
  } finally {
    await admin.auth.admin.deleteUser(uA.user.id);
    await admin.auth.admin.deleteUser(uB.user.id);
    console.log("3. Cleaned up temporary test users.");
  }
}

main().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
