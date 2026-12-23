import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { updateEnquirySchema } from "@/lib/validation";
import { buildStatusUpdateMessage, sendCustomerEmail } from "@/lib/email";
import type { EnquiryStatus } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const [enquiryRes, eventsRes, notificationsRes] = await Promise.all([
    supabase.from("enquiries").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("enquiry_events")
      .select("*")
      .eq("enquiry_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("enquiry_notifications")
      .select("*")
      .eq("enquiry_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (enquiryRes.error || !enquiryRes.data) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  return NextResponse.json({
    enquiry: enquiryRes.data,
    events: eventsRes.data ?? [],
    notifications: notificationsRes.data ?? [],
  });
}

export async function PATCH(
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

  const parsed = updateEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update fields." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { data: existing, error: fetchError } = await supabase
    .from("enquiries")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existing) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  const input = parsed.data;
  const nextStatus = (input.status ?? existing.status) as EnquiryStatus;
  const statusChanged = nextStatus !== existing.status;

  const updatePayload: Record<string, unknown> = {};
  if (input.status !== undefined) {
    updatePayload.status = nextStatus;
    if (statusChanged || nextStatus === "verified" || nextStatus === "rejected") {
      updatePayload.reviewed_by = admin.user_id;
      updatePayload.reviewed_at = new Date().toISOString();
    }
  }
  if (input.review_outcome !== undefined) {
    updatePayload.review_outcome = input.review_outcome;
    updatePayload.reviewed_by = admin.user_id;
    updatePayload.reviewed_at = new Date().toISOString();
  }
  if (input.internal_notes !== undefined) {
    updatePayload.internal_notes = input.internal_notes;
  }

  const { data: updated, error: updateError } = await supabase
    .from("enquiries")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (updateError || !updated) {
    return NextResponse.json({ error: "Failed to update enquiry." }, { status: 500 });
  }

  const eventsToInsert: Array<Record<string, unknown>> = [];

  if (statusChanged) {
    eventsToInsert.push({
      enquiry_id: id,
      event_type: "status_changed",
      old_status: existing.status,
      new_status: nextStatus,
      note:
        input.event_note?.trim() ||
        `Status updated from ${existing.status.replace("_", " ")} to ${nextStatus.replace("_", " ")}.`,
      is_customer_visible: true,
      actor_id: admin.user_id,
      actor_email: admin.email,
    });
  }

  if (
    input.review_outcome !== undefined &&
    input.review_outcome !== existing.review_outcome &&
    input.review_outcome?.trim()
  ) {
    eventsToInsert.push({
      enquiry_id: id,
      event_type: "outcome_recorded",
      old_status: existing.status,
      new_status: nextStatus,
      note: input.review_outcome.trim(),
      is_customer_visible: true,
      actor_id: admin.user_id,
      actor_email: admin.email,
    });
  }

  if (
    input.internal_notes !== undefined &&
    input.internal_notes !== existing.internal_notes &&
    input.internal_notes?.trim()
  ) {
    eventsToInsert.push({
      enquiry_id: id,
      event_type: "internal_note",
      old_status: existing.status,
      new_status: nextStatus,
      note: input.internal_notes.trim(),
      is_customer_visible: false,
      actor_id: admin.user_id,
      actor_email: admin.email,
    });
  }

  if (eventsToInsert.length > 0) {
    await supabase.from("enquiry_events").insert(eventsToInsert);
  }

  let notificationResult = null;
  if (input.send_notification) {
    const generated = buildStatusUpdateMessage({
      customerName: updated.customer_name,
      referenceCode: updated.reference_code,
      brandName: updated.brand_name,
      status: updated.status as EnquiryStatus,
      reviewOutcome: updated.review_outcome,
    });

    const subject = input.notification_subject?.trim() || generated.subject;
    const message = input.notification_message?.trim() || generated.message;

    const emailResult = await sendCustomerEmail({
      to: updated.customer_email,
      subject,
      heading: `Update on ${updated.reference_code}`,
      message,
      referenceCode: updated.reference_code,
    });

    const { data: notification } = await supabase
      .from("enquiry_notifications")
      .insert({
        enquiry_id: id,
        recipient_email: updated.customer_email,
        subject,
        message,
        channel: "email",
        delivery_status: emailResult.delivery_status,
        provider: emailResult.provider,
        provider_message_id: emailResult.provider_message_id,
        error_message: emailResult.error_message,
        sent_by: admin.user_id,
      })
      .select("*")
      .single();

    notificationResult = notification;

    await supabase.from("enquiry_events").insert({
      enquiry_id: id,
      event_type: "notification_sent",
      old_status: updated.status,
      new_status: updated.status,
      note:
        emailResult.delivery_status === "sent"
          ? `Customer notification email sent to ${updated.customer_email}.`
          : `Customer notification logged (${emailResult.delivery_status.replace(/_/g, " ")}).`,
      is_customer_visible: false,
      actor_id: admin.user_id,
      actor_email: admin.email,
    });
  }

  return NextResponse.json({
    enquiry: updated,
    notification: notificationResult,
  });
}
