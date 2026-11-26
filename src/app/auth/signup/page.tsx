"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dumbbell } from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const { supabaseConfigured } = useFitplan();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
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
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });
      if (error) throw error;
      if (data.session) {
        router.push("/onboarding");
      } else {
        setVerificationSent(true);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not sign up");
    } finally {
      setLoading(false);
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
            <h1 className="text-xl font-bold tracking-tight">Create account</h1>
            <p className="text-xs text-[var(--fp-muted)] mt-1">
              Set up your private fitness & nutrition workspace.
            </p>
          </div>

          {!supabaseConfigured && (
            <div className="rounded-xl border border-[var(--fp-line)] bg-[var(--fp-accent-soft)] p-3 text-xs space-y-2">
              <p>
                Cloud authentication requires Supabase env vars. You can still
                run the full onboarding locally right now.
              </p>
              <Link href="/onboarding">
                <Button variant="secondary" className="w-full">
                  Start Local Onboarding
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

          {verificationSent ? (
            <div className="rounded-xl border border-[var(--fp-line)] bg-[var(--fp-accent-soft)] p-4 text-xs space-y-2">
              <div className="font-bold text-sm">Check your inbox</div>
              <p className="text-[var(--fp-muted)]">
                We sent a verification link to <strong>{email}</strong>. Open the
                link to verify your email and continue to onboarding.
              </p>
              <Link href="/auth/login" className="block pt-1">
                <Button variant="secondary" className="w-full">
                  Back to Sign in
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSignup} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Full name
                </label>
                <Input
                  required
                  placeholder="Your name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Email address
                </label>
                <Input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
                  Password (min. 8 characters)
                </label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Creating account..." : "Create account"}
              </Button>
            </form>
          )}

          <p className="text-xs text-center text-[var(--fp-muted)]">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-bold text-[var(--fp-accent)] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
