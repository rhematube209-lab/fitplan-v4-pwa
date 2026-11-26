import { NextResponse } from "next/server";
import { resolveSupabasePublicConfig } from "@/lib/supabase/config";

export async function GET() {
  const cfg = resolveSupabasePublicConfig();
  return NextResponse.json({
    status: "ok",
    app: "FITPLAN",
    version: "4.1.0",
    supabaseConfigured: Boolean(cfg),
    supabaseKeyFormat: cfg?.keyFormat ?? "unconfigured",
  });
}
