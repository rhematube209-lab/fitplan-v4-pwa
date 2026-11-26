import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  isSupabasePublicConfigured,
  resolveSupabasePublicConfig,
} from "@/lib/supabase/config";

export function isSupabaseConfigured(): boolean {
  return isSupabasePublicConfigured();
}

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  const cfg = resolveSupabasePublicConfig();
  if (!cfg) return null;
  if (!browserClient) {
    browserClient = createBrowserClient(cfg.url, cfg.key);
  }
  return browserClient;
}
