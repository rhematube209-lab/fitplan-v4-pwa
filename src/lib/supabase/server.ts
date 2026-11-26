import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import {
  isSupabasePublicConfigured,
  resolveSupabasePublicConfig,
} from "@/lib/supabase/config";

export function isSupabaseServerConfigured(): boolean {
  return isSupabasePublicConfigured();
}

export async function createSupabaseServerClient() {
  const cfg = resolveSupabasePublicConfig();
  if (!cfg) return null;

  const cookieStore = await cookies();

  return createServerClient(cfg.url, cfg.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Component read-only cookie store; proxy/middleware handles refresh.
        }
      },
    },
  });
}
