import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendNotificationSchema } from "@/lib/validation";
import { sendCustomerEmail } from "@/lib/email";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = sendNotificationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please complete subject and message." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { data: enquiry, error: enquiryErr } = await supabase
    .from("enquiries")
    .select("id, reference_code, customer_email, status")
    .eq("id", id)
    .maybeSingle();

  if (enquiryErr || !enquiry) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  const emailResult = await sendCustomerEmail({
    to: enquiry.customer_email,
    subject: parsed.data.subject,
    heading: `Update on ${enquiry.reference_code}`,
    message: parsed.data.message,
    referenceCode: enquiry.reference_code,
  });

  const { data: notification, error: insertErr } = await supabase
    .from("enquiry_notifications")
    .insert({
      enquiry_id: enquiry.id,
      recipient_email: enquiry.customer_email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      channel: "email",
      delivery_status: emailResult.delivery_status,
      provider: emailResult.provider,
      provider_message_id: emailResult.provider_message_id,
      error_message: emailResult.error_message,
      sent_by: admin.user_id,
    })
    .select("*")
    .single();

  if (insertErr) {
    return NextResponse.json({ error: "Failed to record notification." }, { status: 500 });
  }

  await supabase.from("enquiry_events").insert({
    enquiry_id: enquiry.id,
    event_type: "notification_sent",
    old_status: enquiry.status,
    new_status: enquiry.status,
    note:
      emailResult.delivery_status === "sent"
        ? `Email sent to ${enquiry.customer_email}: "${parsed.data.subject}".`
        : `Notification logged (${emailResult.delivery_status.replace(/_/g, " ")}): "${parsed.data.subject}".`,
    is_customer_visible: false,
    actor_id: admin.user_id,
    actor_email: admin.email,
  });

  return NextResponse.json({ notification, email_result: emailResult });
}
