import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  isSupabasePublicConfigured,
  resolveSupabasePublicConfig,
} from "@/lib/supabase/config";

describe("Supabase publishable & legacy key configuration", () => {
  const savedEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });

  afterEach(() => {
    process.env = { ...savedEnv };
  });

  it("supports latest sb_publishable_ keys via NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abc123.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY =
      "sb_publishable_test_key_value";

    const cfg = resolveSupabasePublicConfig();
    expect(cfg).toEqual({
      url: "https://abc123.supabase.co",
      key: "sb_publishable_test_key_value",
      keyFormat: "publishable",
    });
    expect(isSupabasePublicConfigured()).toBe(true);
  });

  it("supports NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY and legacy anon keys", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abc123.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY =
      "sb_publishable_default_123";
    expect(resolveSupabasePublicConfig()?.keyFormat).toBe("publishable");

    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.legacy";
    expect(resolveSupabasePublicConfig()?.keyFormat).toBe("legacy_anon");
  });

  it("rejects placeholder values and sb_secret_ keys in public config", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abc123.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY =
      "sb_secret_should_never_be_public";
    expect(resolveSupabasePublicConfig()).toBeNull();
    expect(isSupabasePublicConfigured()).toBe(false);
  });
});
