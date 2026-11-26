"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dumbbell, Lock, Mail } from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const { supabaseConfigured, showToast } = useFitplan();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase credentials are not configured in environment variables. Continue in Local Offline Mode or configure .env.local."
      );
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      showToast("Signed in to FITPLAN");
      router.push("/");
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setErrorMsg(null);
    const redirectTo = `${window.location.origin}/auth/callback?next=/`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) {
      setErrorMsg(
        `Google sign-in unavailable: ${error.message}. Ensure Google OAuth provider is enabled in Supabase Auth.`
      );
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-center gap-2.5">
          <span className="h-10 w-10 rounded-xl grid place-items-center bg-[var(--fp-accent-bg)] text-[var(--fp-accent-text)]">
            <Dumbbell className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-[0.06em]">
            FITPLAN<span className="text-[var(--fp-accent)]">.</span>
          </span>
        </div>

        <Card accentTop className="p-5 space-y-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Sign in</h1>
            <p className="text-xs text-[var(--fp-muted)] mt-1">
              Sync your workouts, nutrition, and progress securely across devices.
            </p>
          </div>

          {!supabaseConfigured && (
            <div className="rounded-xl border border-[var(--fp-line)] bg-[var(--fp-accent-soft)] p-3 text-xs space-y-2">
              <div className="font-bold">Local Offline Mode Active</div>
              <p className="text-[var(--fp-muted)]">
                <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> (or{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>) are not configured
                yet. You can use all tracking features locally in IndexedDB
                right now.
              </p>
              <Link href="/" className="block">
                <Button variant="secondary" className="w-full">
                  Continue in Local Offline Mode
                </Button>
              </Link>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--fp-danger)]/40 bg-red-500/10 p-3 text-xs text-[var(--fp-danger)]"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                Email address
              </label>
              <div className="relative">
                <Input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                />
                <Mail className="h-4 w-4 text-[var(--fp-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[var(--fp-muted)]">
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs font-semibold text-[var(--fp-accent)] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9"
                />
                <Lock className="h-4 w-4 text-[var(--fp-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          {supabaseConfigured && (
            <>
              <div className="relative text-center text-[11px] text-[var(--fp-muted)]">
                <span className="bg-[var(--fp-card)] px-2 relative z-10">
                  or continue with
                </span>
                <div className="absolute inset-x-0 top-1/2 h-px bg-[var(--fp-line)]" />
              </div>
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={handleGoogleSignIn}
              >
                Continue with Google
              </Button>
            </>
          )}

          <p className="text-xs text-center text-[var(--fp-muted)]">
            New to FITPLAN?{" "}
            <Link
              href="/auth/signup"
              className="font-bold text-[var(--fp-accent)] hover:underline"
            >
              Create account
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
