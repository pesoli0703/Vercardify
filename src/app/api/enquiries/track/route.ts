import { NextResponse } from "next/server";
import { trackEnquirySchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { PublicTrackedEnquiry } from "@/types/database";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`track:${ip}`, 25, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many lookup attempts. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = trackEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check your reference number and email." },
      { status: 400 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Vercardify's Supabase database is not connected yet. Connect your Supabase project to enable live reference tracking.",
        code: "SUPABASE_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { reference_code, customer_email } = parsed.data;

  const { data: enquiry, error } = await supabase
    .from("enquiries")
    .select(
      "id, reference_code, brand_name, currency, denomination, card_region, customer_email, status, review_outcome, created_at, updated_at, reviewed_at"
    )
    .eq("reference_code", reference_code)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Unable to look up enquiry right now." }, { status: 500 });
  }

  // Always match reference_code + customer_email to protect customer privacy
  if (!enquiry || enquiry.customer_email.toLowerCase() !== customer_email.toLowerCase()) {
    return NextResponse.json(
      { error: "No enquiry found matching that reference number and email address." },
      { status: 404 }
    );
  }

  const { data: events } = await supabase
    .from("enquiry_events")
    .select("id, event_type, new_status, note, created_at")
    .eq("enquiry_id", enquiry.id)
    .eq("is_customer_visible", true)
    .order("created_at", { ascending: true });

  const payload: PublicTrackedEnquiry = {
    reference_code: enquiry.reference_code,
    brand_name: enquiry.brand_name,
    currency: enquiry.currency,
    denomination: Number(enquiry.denomination),
    card_region: enquiry.card_region,
    status: enquiry.status,
    review_outcome: enquiry.review_outcome,
    created_at: enquiry.created_at,
    updated_at: enquiry.updated_at,
    reviewed_at: enquiry.reviewed_at,
    timeline: (events ?? []).map((e) => ({
      id: e.id,
      event_type: e.event_type,
      new_status: e.new_status,
      note: e.note,
      created_at: e.created_at,
    })),
  };

  return NextResponse.json({ enquiry: payload });
}
