import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { isOwnerEmail } from "@/lib/owner";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/";
  const safeNext =
    next.startsWith("/") && !next.startsWith("//") ? next : "/";

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    let authedUserEmail: string | undefined;
    let authedUserId: string | undefined;
    let verified = false;

    if (code) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        verified = true;
        authedUserId = data.user?.id;
        authedUserEmail = data.user?.email;
      }
    } else if (tokenHash && type) {
      const { data, error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type,
      });
      if (!error) {
        verified = true;
        authedUserId = data.user?.id;
        authedUserEmail = data.user?.email;
      }
    }

    if (verified) {
      if (type === "recovery") {
        return NextResponse.redirect(`${origin}/auth/reset-password`);
      }

      let target = safeNext;
      if (
        safeNext === "/" &&
        authedUserId &&
        !isOwnerEmail(authedUserEmail)
      ) {
        const { data: profileRow } = await supabase
          .from("profiles")
          .select("onboarding_completed")
          .eq("id", authedUserId)
          .maybeSingle();
        if (profileRow && !profileRow.onboarding_completed) {
          target = "/onboarding";
        }
      }
      return NextResponse.redirect(`${origin}${target}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/login?error=verification_failed`);
}
