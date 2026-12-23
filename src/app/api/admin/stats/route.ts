import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { AdminDashboardStats, Enquiry } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const [enquiriesRes, messagesRes, notificationsRes] = await Promise.all([
    supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("enquiry_notifications")
      .select("id", { count: "exact", head: true })
      .eq("delivery_status", "sent"),
  ]);

  if (enquiriesRes.error) {
    return NextResponse.json({ error: "Failed to load statistics." }, { status: 500 });
  }

  const rows = (enquiriesRes.data ?? []) as Enquiry[];
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

  let pending = 0;
  let under_review = 0;
  let verified = 0;
  let rejected = 0;
  let last_30_days_count = 0;

  const currencyMap = new Map<string, { total: number; count: number }>();
  const brandMap = new Map<string, number>();

  for (const row of rows) {
    if (row.status === "pending") pending += 1;
    else if (row.status === "under_review") under_review += 1;
    else if (row.status === "verified") verified += 1;
    else if (row.status === "rejected") rejected += 1;

    if (new Date(row.created_at).getTime() >= thirtyDaysAgo) {
      last_30_days_count += 1;
    }

    const cur = currencyMap.get(row.currency) ?? { total: 0, count: 0 };
    cur.total += Number(row.denomination) || 0;
    cur.count += 1;
    currencyMap.set(row.currency, cur);

    brandMap.set(row.brand_name, (brandMap.get(row.brand_name) ?? 0) + 1);
  }

  const stats: AdminDashboardStats = {
    total: rows.length,
    pending,
    under_review,
    verified,
    rejected,
    open_messages: messagesRes.count ?? 0,
    notifications_sent: notificationsRes.count ?? 0,
    last_30_days_count,
    denomination_by_currency: Array.from(currencyMap.entries())
      .map(([currency, info]) => ({ currency, total: info.total, count: info.count }))
      .sort((a, b) => b.count - a.count),
    by_brand: Array.from(brandMap.entries())
      .map(([brand_name, count]) => ({ brand_name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
    recent_enquiries: rows.slice(0, 6),
  };

  return NextResponse.json({ stats });
}
