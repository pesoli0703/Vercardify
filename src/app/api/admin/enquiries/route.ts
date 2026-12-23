import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { ENQUIRY_STATUSES } from "@/lib/constants";
import type { EnquiryStatus } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const url = new URL(req.url);
  const statusParam = url.searchParams.get("status")?.trim() ?? "";
  const brandParam = url.searchParams.get("brand")?.trim() ?? "";
  const search = url.searchParams.get("q")?.trim() ?? "";
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
  const pageSize = Math.min(100, Math.max(5, Number.parseInt(url.searchParams.get("pageSize") ?? "20", 10) || 20));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("enquiries")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (statusParam && ENQUIRY_STATUSES.includes(statusParam as EnquiryStatus)) {
    query = query.eq("status", statusParam);
  }

  if (brandParam) {
    query = query.eq("brand_name", brandParam);
  }

  if (search) {
    const clean = search.replace(/[%_,()]/g, "").slice(0, 80);
    if (clean) {
      query = query.or(
        `reference_code.ilike.%${clean}%,customer_name.ilike.%${clean}%,customer_email.ilike.%${clean}%,brand_name.ilike.%${clean}%`
      );
    }
  }

  const { data, error, count } = await query;
  if (error) {
    return NextResponse.json({ error: "Failed to load enquiries." }, { status: 500 });
  }

  return NextResponse.json({
    enquiries: data ?? [],
    total: count ?? 0,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil((count ?? 0) / pageSize)),
  });
}
