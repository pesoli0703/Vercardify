import { NextResponse } from "next/server";
import type { AdminUser } from "@/types/database";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "./server";
import { createSupabaseAdminClient } from "./admin";

export async function getAuthenticatedAdmin(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  // Verify membership in admin_users allowlist
  const adminDb = createSupabaseAdminClient() ?? supabase;
  const { data: adminRow, error: adminErr } = await adminDb
    .from("admin_users")
    .select("user_id, email, full_name, role, created_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminErr || !adminRow) return null;
  return adminRow as AdminUser;
}

export async function requireAdminApi(): Promise<
  { admin: AdminUser; errorResponse: null } | { admin: null; errorResponse: NextResponse }
> {
  if (!isSupabaseConfigured()) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        {
          error:
            "Supabase is not connected yet. Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.",
        },
        { status: 503 }
      ),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      admin: null,
      errorResponse: NextResponse.json({ error: "Database unavailable." }, { status: 503 }),
    };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      admin: null,
      errorResponse: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }

  const adminDb = createSupabaseAdminClient() ?? supabase;
  const { data: adminRow } = await adminDb
    .from("admin_users")
    .select("user_id, email, full_name, role, created_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: "Access denied. This account is not an authorized Vercardify administrator." },
        { status: 403 }
      ),
    };
  }

  return { admin: adminRow as AdminUser, errorResponse: null };
}
