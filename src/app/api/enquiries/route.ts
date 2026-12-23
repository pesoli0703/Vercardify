import { NextResponse } from "next/server";
import { createEnquirySchema, generateReferenceCode } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_BRANDS } from "@/lib/constants";
import { sendCustomerEmail } from "@/lib/email";
import { formatCurrency } from "@/lib/format";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`enquiries:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = createEnquirySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? "Please check your enquiry details.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Honeypot silent acceptance
  if (data.website) {
    return NextResponse.json({
      success: true,
      reference_code: generateReferenceCode(),
      status: "pending",
    });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Vercardify's Supabase database is not connected yet. Once the Supabase project is linked, enquiries will be stored securely with live reference tracking.",
        code: "SUPABASE_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database connection unavailable." }, { status: 503 });
  }

  // Resolve brand from database (or fallback label if slug matches default directory)
  const { data: brandRow } = await supabase
    .from("gift_card_brands")
    .select("id, name")
    .eq("slug", data.brand_slug)
    .eq("is_active", true)
    .maybeSingle();

  const fallbackBrand = DEFAULT_BRANDS.find((b) => b.slug === data.brand_slug);
  const resolvedBrandName = brandRow?.name ?? fallbackBrand?.name ?? data.brand_name;

  if (!resolvedBrandName) {
    return NextResponse.json(
      { error: "Please choose a supported gift card brand." },
      { status: 400 }
    );
  }

  let createdEnquiry: {
    id: string;
    reference_code: string;
    brand_name: string;
    currency: string;
    denomination: number;
    status: string;
    created_at: string;
  } | null = null;

  // Retry reference code generation on rare unique collision
  for (let attempt = 0; attempt < 5; attempt++) {
    const referenceCode = generateReferenceCode();
    const { data: inserted, error: insertError } = await supabase
      .from("enquiries")
      .insert({
        reference_code: referenceCode,
        brand_id: brandRow?.id ?? null,
        brand_name: resolvedBrandName,
        currency: data.currency,
        denomination: data.denomination,
        card_region: data.card_region,
        customer_name: data.customer_name,
        customer_email: data.customer_email,
        customer_phone: data.customer_phone ?? null,
        customer_notes: data.customer_notes ?? null,
        status: "pending",
      })
      .select("id, reference_code, brand_name, currency, denomination, status, created_at")
      .single();

    if (!insertError && inserted) {
      createdEnquiry = inserted;
      break;
    }

    if (insertError?.code !== "23505") {
      return NextResponse.json(
        { error: "Unable to save your enquiry right now. Please try again." },
        { status: 500 }
      );
    }
  }

  if (!createdEnquiry) {
    return NextResponse.json(
      { error: "Unable to generate a unique reference code. Please retry." },
      { status: 500 }
    );
  }

  // Record customer-visible audit event
  await supabase.from("enquiry_events").insert({
    enquiry_id: createdEnquiry.id,
    event_type: "submitted",
    old_status: null,
    new_status: "pending",
    note: `Verification enquiry submitted for ${createdEnquiry.brand_name} (${formatCurrency(
      Number(createdEnquiry.denomination),
      createdEnquiry.currency
    )}). No redeemable PIN collected.`,
    is_customer_visible: true,
    actor_email: data.customer_email,
  });

  // Attempt confirmation email (never blocks enquiry creation)
  const subject = `Vercardify Enquiry Received: ${createdEnquiry.reference_code}`;
  const message = `Hello ${data.customer_name},\n\nWe have received your ${createdEnquiry.brand_name} verification enquiry for ${formatCurrency(
    Number(createdEnquiry.denomination),
    createdEnquiry.currency
  )}.\n\nReference number: ${createdEnquiry.reference_code}\nCurrent status: Pending\n\nUse your reference number together with this email address to track review updates anytime on Vercardify.`;

  const emailResult = await sendCustomerEmail({
    to: data.customer_email,
    subject,
    heading: "Your verification enquiry is logged",
    message,
    referenceCode: createdEnquiry.reference_code,
  });

  await supabase.from("enquiry_notifications").insert({
    enquiry_id: createdEnquiry.id,
    recipient_email: data.customer_email,
    subject,
    message,
    channel: "email",
    delivery_status: emailResult.delivery_status,
    provider: emailResult.provider,
    provider_message_id: emailResult.provider_message_id,
    error_message: emailResult.error_message,
  });

  return NextResponse.json(
    {
      success: true,
      reference_code: createdEnquiry.reference_code,
      brand_name: createdEnquiry.brand_name,
      currency: createdEnquiry.currency,
      denomination: Number(createdEnquiry.denomination),
      status: createdEnquiry.status,
      created_at: createdEnquiry.created_at,
      email_status: emailResult.delivery_status,
    },
    { status: 201 }
  );
}
