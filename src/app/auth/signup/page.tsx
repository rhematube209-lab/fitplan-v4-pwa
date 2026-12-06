"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Dumbbell,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { isOwnerEmail } from "@/lib/owner";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const { supabaseConfigured, showToast } = useFitplan();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase credentials are not configured yet. Use Local Offline Mode or configure .env.local."
      );
      return;
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    if (!cleanName) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const ownerAccount = isOwnerEmail(cleanEmail);
      const nextPath = ownerAccount ? "/" : "/onboarding";
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error) throw error;

      // Supabase returns empty identities array if email already exists when confirmations are enabled
      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        setErrorMsg(
          "An account with this email already exists. Try signing in instead."
        );
        return;
      }

      if (data.session) {
        showToast(
          ownerAccount
            ? "Account created — V4 personal plan ready"
            : "Account created — personalize your plan"
        );
        router.push(nextPath);
        router.refresh();
      } else {
        setVerificationSent(true);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not sign up");
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !email.trim()) return;
    setResending(true);
    setErrorMsg(null);
    try {
      const nextPath = isOwnerEmail(email) ? "/" : "/onboarding";
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error) throw error;
      showToast("Verification email resent");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not resend confirmation email"
      );
    } finally {
      setResending(false);
    }
  };

  const handleGoogleSignup = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setErrorMsg(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/`,
      },
    });
    if (error) {
      setErrorMsg(`Google sign-up unavailable: ${error.message}`);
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
                Separate workspace with your own profile &amp; plan
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-medium text-[#a4f5af] shrink-0">
            <ShieldCheck className="h-3.5 w-3.5" />
            Isolated
          </span>
        </div>

        <section className="rounded-3xl bg-[var(--fp-card)] p-5 sm:p-6 shadow-[var(--fp-shadow)] border border-[var(--fp-line)]/60 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-[22px] leading-[28px] font-bold tracking-[-0.015em] text-[var(--fp-text)]">
                Create account
              </h1>
              <p className="text-xs text-[var(--fp-muted)] mt-1">
                Set up your own private profile, workout split, and calorie
                targets.
              </p>
            </div>
            <div className="inline-flex items-center p-1 rounded-full bg-[var(--fp-card2)] shrink-0">
              <Link
                href="/auth/login"
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-[var(--fp-muted)] hover:text-[var(--fp-text)]"
              >
                Sign in
              </Link>
              <span className="px-2.5 py-1 rounded-full bg-[#28763e] text-white text-[11px] font-semibold">
                Register
              </span>
            </div>
          </div>

          {!supabaseConfigured && (
            <div className="rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-accent-soft)] p-3.5 text-xs space-y-2.5">
              <p className="text-[var(--fp-text)]">
                Cloud authentication requires Supabase env vars. You can still
                run onboarding locally right now.
              </p>
              <Link
                href="/onboarding"
                className="w-full h-10 rounded-full bg-[var(--fp-card)] border border-[var(--fp-line)] text-xs font-semibold text-[var(--fp-text)] inline-flex items-center justify-center hover:opacity-90"
              >
                Start Local Onboarding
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

          {verificationSent ? (
            <div className="rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-accent-soft)] p-4 text-xs space-y-3">
              <div className="font-bold text-sm text-[var(--fp-text)]">
                Check your inbox
              </div>
              <p className="text-[var(--fp-muted)] leading-relaxed">
                We sent a verification link to <strong>{email}</strong>. Open
                the link to verify your account and configure your personal
                FITPLAN profile and schedule.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  disabled={resending}
                  onClick={handleResendVerification}
                  className="h-10 rounded-full bg-[var(--fp-card)] border border-[var(--fp-line)] text-xs font-semibold text-[var(--fp-text)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {resending ? "Sending..." : "Resend link"}
                </button>
                <Link
                  href="/auth/login"
                  className="h-10 rounded-full bg-[#28763e] hover:bg-[#025d28] text-white text-xs font-semibold inline-flex items-center justify-center"
                >
                  Back to Sign in
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSignup} className="space-y-3">
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-semibold text-[var(--fp-muted)] mb-1.5"
                >
                  Full name
                </label>
                <div className="relative">
                  <input
                    id="signup-name"
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="fp-input !pl-9"
                  />
                  <User className="h-4 w-4 text-[var(--fp-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-semibold text-[var(--fp-muted)] mb-1.5"
                >
                  Email address
                </label>
                <div className="relative">
                  <input
                    id="signup-email"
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
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-semibold text-[var(--fp-muted)] mb-1.5"
                >
                  Password (min. 8 characters)
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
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

              <div>
                <label
                  htmlFor="signup-confirm"
                  className="block text-xs font-semibold text-[var(--fp-muted)] mb-1.5"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="signup-confirm"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="fp-input !pl-9"
                  />
                  <Lock className="h-4 w-4 text-[var(--fp-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-full bg-[#28763e] hover:bg-[#025d28] text-white text-sm font-semibold shadow-sm transition-transform active:scale-[0.99] disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>
          )}

          {supabaseConfigured && !verificationSent && (
            <>
              <div className="relative text-center text-[11px] text-[var(--fp-muted)]">
                <span className="bg-[var(--fp-card)] px-2.5 relative z-10">
                  or sign up with
                </span>
                <div className="absolute inset-x-0 top-1/2 h-px bg-[var(--fp-line)]" />
              </div>
              <button
                type="button"
                onClick={handleGoogleSignup}
                className="w-full h-11 rounded-full bg-[var(--fp-card2)] border border-[var(--fp-line)] text-xs font-semibold text-[var(--fp-text)] hover:opacity-90 transition-transform active:scale-[0.99] cursor-pointer"
              >
                Continue with Google
              </button>
            </>
          )}

          <p className="text-xs text-center text-[var(--fp-muted)] pt-1">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-bold text-[var(--fp-accent)] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
