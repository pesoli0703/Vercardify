import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { escapeCsvCell } from "@/lib/format";
import { ENQUIRY_STATUSES } from "@/lib/constants";
import type { Enquiry, EnquiryStatus } from "@/types/database";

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

  let query = supabase
    .from("enquiries")
    .select(
      "reference_code, brand_name, currency, denomination, card_region, customer_name, customer_email, customer_phone, status, review_outcome, created_at, reviewed_at"
    )
    .order("created_at", { ascending: false })
    .limit(5000);

  if (statusParam && ENQUIRY_STATUSES.includes(statusParam as EnquiryStatus)) {
    query = query.eq("status", statusParam);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: "Failed to export enquiries." }, { status: 500 });
  }

  const headers = [
    "Reference Code",
    "Brand",
    "Currency",
    "Denomination",
    "Region",
    "Customer Name",
    "Customer Email",
    "Customer Phone",
    "Status",
    "Review Outcome",
    "Submitted At",
    "Reviewed At",
  ];

  const rows = ((data ?? []) as Partial<Enquiry>[]).map((row) =>
    [
      row.reference_code,
      row.brand_name,
      row.currency,
      row.denomination,
      row.card_region,
      row.customer_name,
      row.customer_email,
      row.customer_phone ?? "",
      row.status,
      row.review_outcome ?? "",
      row.created_at,
      row.reviewed_at ?? "",
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  const csv = [headers.map(escapeCsvCell).join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="vercardify-enquiries-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
