"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  CheckCircle2,
  Loader2,
  Mail,
  Save,
  Send,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { ENQUIRY_STATUSES, STATUS_META } from "@/lib/constants";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type {
  Enquiry,
  EnquiryEvent,
  EnquiryNotification,
  EnquiryStatus,
} from "@/types/database";

export function AdminEnquiryDetailClient({ id }: { id: string }) {
  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);
  const [events, setEvents] = useState<EnquiryEvent[]>([]);
  const [notifications, setNotifications] = useState<EnquiryNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [status, setStatus] = useState<EnquiryStatus>("pending");
  const [reviewOutcome, setReviewOutcome] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [eventNote, setEventNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const [notifySubject, setNotifySubject] = useState("");
  const [notifyMessage, setNotifyMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [notifyStatus, setNotifyStatus] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`);
      const data = (await res.json()) as {
        enquiry?: Enquiry;
        events?: EnquiryEvent[];
        notifications?: EnquiryNotification[];
        error?: string;
      };
      if (!res.ok || !data.enquiry) throw new Error(data.error ?? "Enquiry not found.");
      setEnquiry(data.enquiry);
      setEvents(data.events ?? []);
      setNotifications(data.notifications ?? []);
      setStatus(data.enquiry.status);
      setReviewOutcome(data.enquiry.review_outcome ?? "");
      setInternalNotes(data.enquiry.internal_notes ?? "");

      const meta = STATUS_META[data.enquiry.status];
      setNotifySubject(`Vercardify Update: ${data.enquiry.reference_code} is ${meta.label}`);
      setNotifyMessage(
        `Hello ${data.enquiry.customer_name},\n\nYour ${data.enquiry.brand_name} verification enquiry (${data.enquiry.reference_code}) is currently marked as ${meta.label}.\n\n${
          data.enquiry.review_outcome?.trim() || meta.description
        }\n\nThank you for using Vercardify.`
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load enquiry.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  async function handleSaveReview(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    setError(null);

    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          review_outcome: reviewOutcome.trim() || null,
          internal_notes: internalNotes.trim() || null,
          event_note: eventNote.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to update enquiry.");
      setEventNote("");
      setSaveMessage("Review saved and audit history updated.");
      await loadDetail();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSendNotification(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setNotifyStatus(null);
    setError(null);

    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}/notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: notifySubject,
          message: notifyMessage,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        email_result?: { delivery_status: string; error_message?: string | null };
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to send notification.");

      if (data.email_result?.delivery_status === "sent") {
        setNotifyStatus("Notification email sent successfully via Resend.");
      } else if (data.email_result?.delivery_status === "skipped_no_provider") {
        setNotifyStatus(
          "Notification recorded in the database log. Email delivery skipped because RESEND_API_KEY and EMAIL_FROM are not configured yet."
        );
      } else {
        setNotifyStatus(
          `Notification logged with status "${data.email_result?.delivery_status}": ${
            data.email_result?.error_message ?? "check email configuration."
          }`
        );
      }
      await loadDetail();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send notification.");
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center text-sm text-[#625f58]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading enquiry...
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/enquiries"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#17324d] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to enquiries
        </Link>
        <div className="rounded-2xl border border-[#e3a39b] bg-[#fff4f2] p-6 text-sm font-semibold text-[#8a241b]">
          {error ?? "Enquiry not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/enquiries"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#625f58] hover:text-[#17324d]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to enquiries
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#17324d]">
              {enquiry.reference_code}
            </h1>
            <StatusBadge status={enquiry.status} />
          </div>
          <p className="mt-1 text-xs text-[#625f58]">
            Submitted {formatDateTime(enquiry.created_at)}
            {enquiry.reviewed_at ? ` · Last reviewed ${formatDateTime(enquiry.reviewed_at)}` : ""}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-[#e3a39b] bg-[#fff4f2] px-4 py-3 text-sm font-semibold text-[#8a241b]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Left column: details + review form + notifications */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#ded8cf] bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#17324d]">
              Customer &amp; card details
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-[#fffaf3] p-3.5">
                <dt className="text-xs font-semibold text-[#625f58]">Customer name</dt>
                <dd className="mt-0.5 font-bold text-[#181714]">{enquiry.customer_name}</dd>
              </div>
              <div className="rounded-xl bg-[#fffaf3] p-3.5">
                <dt className="text-xs font-semibold text-[#625f58]">Email address</dt>
                <dd className="mt-0.5 font-bold text-[#181714]">{enquiry.customer_email}</dd>
              </div>
              <div className="rounded-xl bg-[#fffaf3] p-3.5">
                <dt className="text-xs font-semibold text-[#625f58]">Phone number</dt>
                <dd className="mt-0.5 font-bold text-[#181714]">
                  {enquiry.customer_phone || "Not provided"}
                </dd>
              </div>
              <div className="rounded-xl bg-[#fffaf3] p-3.5">
                <dt className="text-xs font-semibold text-[#625f58]">Gift card brand</dt>
                <dd className="mt-0.5 font-bold text-[#181714]">{enquiry.brand_name}</dd>
              </div>
              <div className="rounded-xl bg-[#fffaf3] p-3.5">
                <dt className="text-xs font-semibold text-[#625f58]">Denomination</dt>
                <dd className="mt-0.5 font-display text-xl font-bold text-[#17324d]">
                  {formatCurrency(Number(enquiry.denomination), enquiry.currency)}
                </dd>
              </div>
              <div className="rounded-xl bg-[#fffaf3] p-3.5">
                <dt className="text-xs font-semibold text-[#625f58]">Card region</dt>
                <dd className="mt-0.5 font-bold text-[#181714]">{enquiry.card_region}</dd>
              </div>
            </dl>

            <div className="mt-4 rounded-xl border border-[#efe8de] bg-[#fffaf3] p-4">
              <p className="text-xs font-bold tracking-wide text-[#625f58] uppercase">
                Customer notes
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#2f2c27]">
                {enquiry.customer_notes || "No additional notes provided."}
              </p>
            </div>
          </section>

          <form
            onSubmit={handleSaveReview}
            className="space-y-4 rounded-2xl border border-[#ded8cf] border-t-4 border-t-[#f8981e] bg-white p-6"
          >
            <h2 className="font-display text-lg font-bold text-[#17324d]">
              Update review status &amp; outcome
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
                <span>Enquiry status</span>
                <select
                  value={status}
                  onChange={(e) => {
                    const next = e.target.value as EnquiryStatus;
                    setStatus(next);
                    const meta = STATUS_META[next];
                    setNotifySubject(`Vercardify Update: ${enquiry.reference_code} is ${meta.label}`);
                  }}
                  className="min-h-[46px] rounded-xl border border-[#b5aba0] bg-white px-3.5 text-sm font-semibold focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
                >
                  {ENQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_META[st].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
                <span>Timeline note (optional)</span>
                <input
                  type="text"
                  value={eventNote}
                  onChange={(e) => setEventNote(e.target.value)}
                  placeholder="Short status transition note"
                  className="min-h-[46px] rounded-xl border border-[#b5aba0] bg-white px-3.5 text-sm focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
                />
              </label>
            </div>

            <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
              <span>
                Customer-visible review outcome{" "}
                <span className="font-normal text-[#625f58]">(shown on /track)</span>
              </span>
              <textarea
                rows={3}
                value={reviewOutcome}
                onChange={(e) => setReviewOutcome(e.target.value)}
                placeholder="Summarize the review outcome clearly for the customer..."
                className="rounded-xl border border-[#b5aba0] bg-white p-3.5 text-sm focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
              />
            </label>

            <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
              <span>
                Internal admin note{" "}
                <span className="font-normal text-[#625f58]">(private — never shown to customer)</span>
              </span>
              <textarea
                rows={2}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Private reviewer notes..."
                className="rounded-xl border border-[#ded8cf] bg-[#fffaf3] p-3.5 text-sm focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
              />
            </label>

            {saveMessage && (
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#165b36]">
                <CheckCircle2 className="h-4 w-4" />
                {saveMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#17324d] px-6 text-sm font-extrabold text-white transition hover:bg-[#102438] disabled:opacity-65"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save review
            </button>
          </form>

          <form
            onSubmit={handleSendNotification}
            className="space-y-4 rounded-2xl border border-[#ded8cf] bg-white p-6"
          >
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-[#a84f00]" />
              <h2 className="font-display text-lg font-bold text-[#17324d]">
                Send customer notification
              </h2>
            </div>
            <p className="text-xs text-[#625f58]">
              Recipient: <strong>{enquiry.customer_email}</strong>
            </p>

            <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
              <span>Subject</span>
              <input
                type="text"
                value={notifySubject}
                onChange={(e) => setNotifySubject(e.target.value)}
                required
                className="min-h-[44px] rounded-xl border border-[#b5aba0] bg-white px-3.5 text-sm focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
              />
            </label>

            <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
              <span>Message body</span>
              <textarea
                rows={4}
                value={notifyMessage}
                onChange={(e) => setNotifyMessage(e.target.value)}
                required
                className="rounded-xl border border-[#b5aba0] bg-white p-3.5 text-sm focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
              />
            </label>

            {notifyStatus && (
              <div className="rounded-xl border border-[#f0c78b] bg-[#fff0dc] px-3.5 py-2.5 text-xs font-semibold text-[#703600]">
                {notifyStatus}
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#f8981e] px-6 text-sm font-extrabold text-[#18120a] transition hover:bg-[#ffad3d] disabled:opacity-65"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Send notification
            </button>
          </form>
        </div>

        {/* Right column: audit trail + notification history */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#ded8cf] bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#17324d]">Audit history</h2>
            {events.length === 0 ? (
              <p className="mt-4 text-sm text-[#625f58]">No events logged yet.</p>
            ) : (
              <ol className="mt-4 space-y-4 border-l-2 border-[#e5d6c4] pl-4">
                {events.map((ev) => (
                  <li key={ev.id} className="relative">
                    <span
                      className={`absolute top-1.5 -left-[21px] h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                        ev.is_customer_visible ? "bg-[#f8981e]" : "bg-[#17324d]"
                      }`}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-[#a84f00]">
                        {ev.event_type.replace(/_/g, " ")}
                      </span>
                      <span className="rounded-full bg-[#f4efe8] px-2 py-0.5 text-[10px] font-bold text-[#625f58]">
                        {ev.is_customer_visible ? "Customer visible" : "Internal"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#181714]">{ev.note}</p>
                    <p className="mt-0.5 text-[11px] text-[#7a7368]">
                      {formatDateTime(ev.created_at)}
                      {ev.actor_email ? ` · ${ev.actor_email}` : ""}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="rounded-2xl border border-[#ded8cf] bg-white p-6">
            <div className="flex items-center gap-2">
              <Bell className="h-4.5 w-4.5 text-[#a84f00]" />
              <h2 className="font-display text-lg font-bold text-[#17324d]">
                Notifications log
              </h2>
            </div>
            {notifications.length === 0 ? (
              <p className="mt-4 text-sm text-[#625f58]">No notifications sent yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    className="rounded-xl border border-[#efe8de] bg-[#fffaf3] p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-[#181714]">{n.subject}</p>
                      <span className="rounded-full bg-white px-2 py-0.5 font-bold uppercase text-[#17324d] ring-1 ring-[#ded8cf]">
                        {n.delivery_status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-[#625f58]">{formatDateTime(n.created_at)}</p>
                    {n.error_message && (
                      <p className="mt-1 text-[#8a4100]">{n.error_message}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
