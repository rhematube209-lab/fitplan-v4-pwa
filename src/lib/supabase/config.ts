export type SupabaseKeyFormat = "publishable" | "legacy_anon" | "unconfigured";

export interface SupabasePublicConfig {
  url: string;
  key: string;
  keyFormat: Exclude<SupabaseKeyFormat, "unconfigured">;
}

/**
 * Resolves and validates public Supabase configuration.
 * Supports the latest `sb_publishable_...` API keys via:
 * - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 * - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY (publishable or legacy JWT anon key)
 * Strictly rejects secret/service_role keys so they are never accepted as client keys.
 */
export function resolveSupabasePublicConfig(): SupabasePublicConfig | null {
  // Literal env reads required for Next.js client bundle inlining
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (!url || !key) return null;
  if (!url.startsWith("https://") || url.includes("your-project-ref")) {
    return null;
  }
  if (
    key.includes("your-anon") ||
    key.includes("your-publishable") ||
    key.startsWith("sb_secret_")
  ) {
    return null;
  }

  const keyFormat: Exclude<SupabaseKeyFormat, "unconfigured"> = key.startsWith(
    "sb_publishable_"
  )
    ? "publishable"
    : "legacy_anon";

  return { url, key, keyFormat };
}

export function isSupabasePublicConfigured(): boolean {
  return resolveSupabasePublicConfig() !== null;
}

export function getSupabaseServerSecretKey(): string | null {
  const key = (
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();
  if (!key || key.includes("your-server-only")) return null;
  return key;
}
