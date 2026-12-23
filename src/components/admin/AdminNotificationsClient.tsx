"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Info, Loader2 } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { EnquiryNotification } from "@/types/database";

export function AdminNotificationsClient() {
  const [notifications, setNotifications] = useState<EnquiryNotification[]>([]);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/notifications")
      .then(async (r) => {
        const d = (await r.json()) as {
          notifications?: EnquiryNotification[];
          email_configured?: boolean;
          error?: string;
        };
        if (!r.ok) throw new Error(d.error ?? "Failed to load notifications.");
        setNotifications(d.notifications ?? []);
        setEmailConfigured(Boolean(d.email_configured));
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load notifications.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
          Customer Outreach
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#17324d]">
          Email Notification Logs
        </h1>
      </div>

      <div
        className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
          emailConfigured
            ? "border-[#a7d4b8] bg-[#f4fbf6] text-[#165b36]"
            : "border-[#f0c78b] bg-[#fff0dc] text-[#703600]"
        }`}
      >
        {emailConfigured ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
        ) : (
          <Info className="mt-0.5 h-5 w-5 shrink-0" />
        )}
        <div>
          <p className="font-bold">
            {emailConfigured
              ? "Live email delivery active (Resend)"
              : "Email provider not configured yet"}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed">
            {emailConfigured
              ? "Customer enquiry confirmations and admin status updates are dispatched automatically through Resend."
              : "Notifications are safely recorded in Supabase. Add RESEND_API_KEY and EMAIL_FROM in Vercel Environment Variables to send live emails."}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#e3a39b] bg-[#fff4f2] p-4 text-sm font-semibold text-[#8a241b]">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#ded8cf] bg-white">
        {loading ? (
          <div className="flex min-h-[200px] items-center justify-center text-sm text-[#625f58]">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading logs...
          </div>
        ) : notifications.length === 0 ? (
          <p className="p-10 text-center text-sm text-[#625f58]">
            No notification logs recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-[#fffaf3] text-xs font-bold tracking-wide text-[#625f58] uppercase">
                <tr>
                  <th className="px-5 py-3.5">Enquiry</th>
                  <th className="px-5 py-3.5">Recipient</th>
                  <th className="px-5 py-3.5">Subject</th>
                  <th className="px-5 py-3.5">Delivery</th>
                  <th className="px-5 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efe8de]">
                {notifications.map((row) => (
                  <tr key={row.id}>
                    <td className="px-5 py-3.5 font-bold text-[#17324d]">
                      <Link
                        href={`/admin/enquiries/${row.enquiry_id}`}
                        className="hover:underline"
                      >
                        {row.enquiry?.reference_code ?? row.enquiry_id.slice(0, 8)}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-[#4a463f]">{row.recipient_email}</td>
                    <td className="px-5 py-3.5 font-medium text-[#181714]">{row.subject}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-[#fffaf3] px-2.5 py-1 text-[11px] font-bold uppercase text-[#17324d] ring-1 ring-[#ded8cf]">
                        {row.delivery_status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#625f58]">
                      {formatDateTime(row.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
