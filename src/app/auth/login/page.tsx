"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Dumbbell,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { isOwnerEmail } from "@/lib/owner";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { supabaseConfigured, showToast } = useFitplan();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(() => {
    const err = searchParams.get("error");
    return err === "verification_failed"
      ? "Verification link expired or already used. Sign in or request a new link."
      : null;
  });

  const requestedRedirect = searchParams.get("redirectTo");
  const safeRedirect =
    requestedRedirect &&
    requestedRedirect.startsWith("/") &&
    !requestedRedirect.startsWith("//")
      ? requestedRedirect
      : "/";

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
      const cleanEmail = email.trim();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) throw error;

      let target = safeRedirect;
      if (data.user && !isOwnerEmail(data.user.email)) {
        const { data: profileRow } = await supabase
          .from("profiles")
          .select("onboarding_completed")
          .eq("id", data.user.id)
          .maybeSingle();
        if (profileRow && !profileRow.onboarding_completed) {
          target = "/onboarding";
        }
      }

      showToast("Signed in to FITPLAN");
      router.push(target);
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
    setOauthLoading(true);
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeRedirect)}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) {
      setOauthLoading(false);
      setErrorMsg(
        `Google sign-in unavailable: ${error.message}. Ensure Google OAuth provider is enabled in Supabase Auth.`
      );
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 bg-[var(--fp-bg)]">
      <div className="w-full max-w-md space-y-4">
        {/* Brand Header Card */}
        <div className="rounded-3xl bg-[#18231d] text-white p-5 shadow-md border border-white/5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-11 w-11 rounded-2xl grid place-items-center bg-[#28763e] text-[#a4f5af] shrink-0">
              <Dumbbell className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="text-lg font-extrabold tracking-[0.06em] leading-none">
                FITPLAN<span className="text-[#89d895]">.</span>
              </div>
              <p className="text-xs text-white/70 mt-1 truncate">
                Training, Ethiopian nutrition &amp; progress sync
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-medium text-[#a4f5af] shrink-0">
            <ShieldCheck className="h-3.5 w-3.5" />
            Private
          </span>
        </div>

        <section className="rounded-3xl bg-[var(--fp-card)] p-5 sm:p-6 shadow-[var(--fp-shadow)] border border-[var(--fp-line)]/60 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-[22px] leading-[28px] font-bold tracking-[-0.015em] text-[var(--fp-text)]">
                Sign in
              </h1>
              <p className="text-xs text-[var(--fp-muted)] mt-1">
                Access your personal training plan, nutrition logs, and cloud
                backups.
              </p>
            </div>
            <div className="inline-flex items-center p-1 rounded-full bg-[var(--fp-card2)] shrink-0">
              <span className="px-2.5 py-1 rounded-full bg-[#28763e] text-white text-[11px] font-semibold">
                Sign in
              </span>
              <Link
                href="/auth/signup"
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-[var(--fp-muted)] hover:text-[var(--fp-text)]"
              >
                Register
              </Link>
            </div>
          </div>

          {!supabaseConfigured && (
            <div className="rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-accent-soft)] p-3.5 text-xs space-y-2.5">
              <div className="font-bold text-[var(--fp-text)]">
                Local Offline Mode Active
              </div>
              <p className="text-[var(--fp-muted)] leading-relaxed">
                <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> (or{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>) are not configured
                yet. You can use all tracking features locally in IndexedDB.
              </p>
              <Link
                href="/"
                className="w-full h-10 rounded-full bg-[var(--fp-card)] border border-[var(--fp-line)] text-xs font-semibold text-[var(--fp-text)] inline-flex items-center justify-center hover:opacity-90"
              >
                Continue in Local Offline Mode
              </Link>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-2xl border border-[var(--fp-danger)]/35 bg-red-500/10 p-3 text-xs text-[var(--fp-danger)]"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[var(--fp-muted)] mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="fp-input !pl-9"
                />
                <Mail className="h-4 w-4 text-[var(--fp-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="text-xs font-semibold text-[var(--fp-muted)]"
                >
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
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="fp-input !pl-9 !pr-10"
                />
                <Lock className="h-4 w-4 text-[var(--fp-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--fp-muted)] hover:text-[var(--fp-text)] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || oauthLoading}
              className="w-full h-11 rounded-full bg-[#28763e] hover:bg-[#025d28] text-white text-sm font-semibold shadow-sm transition-transform active:scale-[0.99] disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          {supabaseConfigured && (
            <>
              <div className="relative text-center text-[11px] text-[var(--fp-muted)]">
                <span className="bg-[var(--fp-card)] px-2.5 relative z-10">
                  or continue with
                </span>
                <div className="absolute inset-x-0 top-1/2 h-px bg-[var(--fp-line)]" />
              </div>
              <button
                type="button"
                disabled={loading || oauthLoading}
                onClick={handleGoogleSignIn}
                className="w-full h-11 rounded-full bg-[var(--fp-card2)] border border-[var(--fp-line)] text-xs font-semibold text-[var(--fp-text)] hover:opacity-90 transition-transform active:scale-[0.99] disabled:opacity-50 cursor-pointer"
              >
                {oauthLoading ? "Redirecting to Google..." : "Continue with Google"}
              </button>
            </>
          )}

          <p className="text-xs text-center text-[var(--fp-muted)] pt-1">
            New to FITPLAN?{" "}
            <Link
              href="/auth/signup"
              className="font-bold text-[var(--fp-accent)] hover:underline"
            >
              Create separate account
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center p-4 text-xs text-[var(--fp-muted)]">
          Loading sign in...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
