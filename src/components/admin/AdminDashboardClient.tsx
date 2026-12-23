"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  FileSearch,
  Inbox,
  Loader2,
  MessageSquare,
  XCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency, formatDateShort } from "@/lib/format";
import { STATUS_META } from "@/lib/constants";
import type { AdminDashboardStats, EnquiryStatus } from "@/types/database";

export function AdminDashboardClient() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(async (r) => {
        const d = (await r.json()) as { stats?: AdminDashboardStats; error?: string };
        if (!r.ok || !d.stats) throw new Error(d.error ?? "Failed to load dashboard.");
        setStats(d.stats);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load dashboard.");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center text-sm font-semibold text-[#625f58]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading overview...
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-[#e3a39b] bg-[#fff4f2] p-6 text-sm font-semibold text-[#8a241b]">
        {error ?? "Could not load dashboard metrics."}
      </div>
    );
  }

  const maxBrandCount = Math.max(1, ...stats.by_brand.map((b) => b.count));

  const statusRows: Array<{ key: EnquiryStatus; count: number; icon: typeof Clock }> = [
    { key: "pending", count: stats.pending, icon: Clock },
    { key: "under_review", count: stats.under_review, icon: FileSearch },
    { key: "verified", count: stats.verified, icon: CheckCircle2 },
    { key: "rejected", count: stats.rejected, icon: XCircle },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
            Admin Overview
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#17324d]">
            Verification Enquiry Operations
          </h1>
          <p className="mt-1 text-sm text-[#625f58]">
            {stats.last_30_days_count} enquiries received in the last 30 days. Zero card PINs stored.
          </p>
        </div>

        <Link
          href="/admin/enquiries"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#f8981e] px-5 text-sm font-extrabold text-[#18120a] transition hover:bg-[#ffad3d]"
        >
          Manage enquiries
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#ded8cf] bg-white p-5">
          <div className="flex items-center justify-between text-[#625f58]">
            <span className="text-xs font-bold uppercase tracking-wide">Total Enquiries</span>
            <Inbox className="h-4 w-4 text-[#17324d]" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-[#17324d]">{stats.total}</p>
        </div>

        <div className="rounded-2xl border border-[#f0c78b] bg-[#fff0dc] p-5">
          <div className="flex items-center justify-between text-[#8a4100]">
            <span className="text-xs font-bold uppercase tracking-wide">Pending Review</span>
            <Clock className="h-4 w-4" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-[#8a4100]">{stats.pending}</p>
        </div>

        <div className="rounded-2xl border border-[#a7d4b8] bg-[#f4fbf6] p-5">
          <div className="flex items-center justify-between text-[#165b36]">
            <span className="text-xs font-bold uppercase tracking-wide">Verified</span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-[#165b36]">{stats.verified}</p>
        </div>

        <div className="rounded-2xl border border-[#ded8cf] bg-white p-5">
          <div className="flex items-center justify-between text-[#625f58]">
            <span className="text-xs font-bold uppercase tracking-wide">New Messages</span>
            <MessageSquare className="h-4 w-4 text-[#a84f00]" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-[#181714]">
            {stats.open_messages}
          </p>
        </div>
      </div>

      {/* Breakdown panels */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#ded8cf] bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#17324d]">Status breakdown</h2>
          <div className="mt-5 space-y-4">
            {statusRows.map(({ key, count }) => {
              const meta = STATUS_META[key];
              const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-[#181714]">{meta.label}</span>
                    <span className="font-semibold text-[#625f58]">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#f1ece4]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: meta.barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#efe8de] pt-4 text-xs text-[#625f58]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Bell className="h-3.5 w-3.5 text-[#a84f00]" />
              Emails delivered: {stats.notifications_sent}
            </span>
            <Link
              href="/admin/notifications"
              className="font-bold text-[#17324d] hover:underline"
            >
              View logs
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-[#ded8cf] bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#17324d]">Volume by brand</h2>
          {stats.by_brand.length === 0 ? (
            <p className="mt-4 text-sm text-[#625f58]">
              Enquiry counts by brand will appear once customers start submitting enquiries.
            </p>
          ) : (
            <div className="mt-5 space-y-3.5">
              {stats.by_brand.map((row) => (
                <div key={row.brand_name} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-[#181714]">{row.brand_name}</span>
                    <span className="font-bold text-[#17324d]">{row.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#f1ece4]">
                    <div
                      className="h-full rounded-full bg-[#17324d]"
                      style={{ width: `${Math.round((row.count / maxBrandCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {stats.denomination_by_currency.length > 0 && (
            <div className="mt-6 border-t border-[#efe8de] pt-4">
              <p className="text-xs font-extrabold tracking-[0.08em] text-[#a84f00] uppercase">
                Reported face value
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {stats.denomination_by_currency.map((item) => (
                  <span
                    key={item.currency}
                    className="rounded-full bg-[#fffaf3] px-3 py-1 text-xs font-bold text-[#17324d] ring-1 ring-[#ded8cf]"
                  >
                    {formatCurrency(item.total, item.currency)} ({item.count})
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Recent enquiries */}
      <section className="rounded-2xl border border-[#ded8cf] bg-white">
        <div className="flex items-center justify-between border-b border-[#efe8de] px-6 py-4">
          <h2 className="font-display text-lg font-bold text-[#17324d]">Recent enquiries</h2>
          <Link
            href="/admin/enquiries"
            className="text-xs font-bold text-[#a84f00] hover:underline"
          >
            View all &rarr;
          </Link>
        </div>

        {stats.recent_enquiries.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#625f58]">
            No enquiries submitted yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-[#fffaf3] text-xs font-bold tracking-wide text-[#625f58] uppercase">
                <tr>
                  <th className="px-6 py-3">Reference</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Brand</th>
                  <th className="px-6 py-3">Denomination</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efe8de]">
                {stats.recent_enquiries.map((row) => (
                  <tr key={row.id} className="hover:bg-[#fffaf3]/70">
                    <td className="px-6 py-3.5 font-bold text-[#17324d]">
                      <Link
                        href={`/admin/enquiries/${row.id}`}
                        className="hover:text-[#a84f00] hover:underline"
                      >
                        {row.reference_code}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-[#181714]">{row.customer_name}</p>
                      <p className="text-xs text-[#625f58]">{row.customer_email}</p>
                    </td>
                    <td className="px-6 py-3.5 font-medium text-[#181714]">{row.brand_name}</td>
                    <td className="px-6 py-3.5 font-bold text-[#181714]">
                      {formatCurrency(Number(row.denomination), row.currency)}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#625f58]">
                      {formatDateShort(row.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
