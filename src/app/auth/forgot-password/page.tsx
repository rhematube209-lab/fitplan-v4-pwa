"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Supabase is not configured in this environment.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <Card accentTop className="max-w-md w-full p-5 space-y-4">
        <h1 className="text-xl font-bold">Reset password</h1>
        <p className="text-xs text-[var(--fp-muted)]">
          Enter your email address and we will send a secure password reset link.
        </p>

        {errorMsg && (
          <div className="rounded-xl bg-red-500/10 p-3 text-xs text-[var(--fp-danger)]">
            {errorMsg}
          </div>
        )}

        {sent ? (
          <div className="rounded-xl bg-[var(--fp-accent-soft)] p-3 text-xs">
            Reset instructions sent to <strong>{email}</strong>. Check your inbox.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Sending..." : "Send reset link"}
            </Button>
          </form>
        )}

        <Link
          href="/auth/login"
          className="block text-center text-xs font-semibold text-[var(--fp-accent)]"
        >
          Back to Sign in
        </Link>
      </Card>
    </div>
  );
}
