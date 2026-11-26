import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  getSupabaseServerSecretKey,
  resolveSupabasePublicConfig,
} from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured in this environment." },
      { status: 400 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const secretKey = getSupabaseServerSecretKey();
  const cfg = resolveSupabasePublicConfig();

  if (!secretKey || !cfg) {
    return NextResponse.json(
      {
        error:
          "Server-side SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) is required to delete auth users permanently.",
      },
      { status: 501 }
    );
  }

  const admin = createClient(cfg.url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
