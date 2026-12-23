"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Download, Loader2, Search } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { ENQUIRY_STATUSES, STATUS_META } from "@/lib/constants";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Enquiry } from "@/types/database";

export function AdminEnquiriesClient() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: "20" });
      if (statusFilter) params.set("status", statusFilter);
      if (query) params.set("q", query);

      const res = await fetch(`/api/admin/enquiries?${params.toString()}`);
      const data = (await res.json()) as {
        enquiries?: Enquiry[];
        total?: number;
        totalPages?: number;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to load enquiries.");
      setEnquiries(data.enquiries ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load enquiries.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, query]);

  useEffect(() => {
    void loadEnquiries();
  }, [loadEnquiries]);

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPage(1);
    setQuery(searchInput.trim());
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
            Review Queue
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#17324d]">
            Submitted Enquiries
          </h1>
          <p className="mt-1 text-sm text-[#625f58]">
            {total} total records. Click any reference number to review and notify the customer.
          </p>
        </div>

        <a
          href={`/api/admin/enquiries/export${statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : ""}`}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-[#17324d] bg-white px-5 text-xs font-bold text-[#17324d] transition hover:bg-[#17324d] hover:text-white"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </a>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#ded8cf] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7e776d]" />
            <input
              type="search"
              placeholder="Search reference, name, email, or brand..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[#ded8cf] bg-[#fffaf3] py-2 pr-4 pl-10 text-sm focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] rounded-xl bg-[#17324d] px-4 text-xs font-bold text-white hover:bg-[#102438]"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPage(1);
              setStatusFilter("");
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              statusFilter === ""
                ? "bg-[#17324d] text-white"
                : "border border-[#ded8cf] bg-[#fffaf3] text-[#4a463f] hover:bg-[#fff0dc]"
            }`}
          >
            All
          </button>
          {ENQUIRY_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setPage(1);
                setStatusFilter(st);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                statusFilter === st
                  ? "bg-[#f8981e] text-[#18120a]"
                  : "border border-[#ded8cf] bg-[#fffaf3] text-[#4a463f] hover:bg-[#fff0dc]"
              }`}
            >
              {STATUS_META[st].label}
            </button>
          ))}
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
            Loading enquiries...
          </div>
        ) : enquiries.length === 0 ? (
          <p className="p-10 text-center text-sm text-[#625f58]">
            No enquiries matched your filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-[#fffaf3] text-xs font-bold tracking-wide text-[#625f58] uppercase">
                <tr>
                  <th className="px-5 py-3.5">Reference</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Brand / Region</th>
                  <th className="px-5 py-3.5">Denomination</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efe8de]">
                {enquiries.map((item) => (
                  <tr key={item.id} className="hover:bg-[#fffaf3]/70">
                    <td className="px-5 py-4 font-bold text-[#17324d]">
                      <Link href={`/admin/enquiries/${item.id}`} className="hover:underline">
                        {item.reference_code}
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#181714]">{item.customer_name}</p>
                      <p className="text-xs text-[#625f58]">{item.customer_email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#181714]">{item.brand_name}</p>
                      <p className="text-xs text-[#625f58]">{item.card_region}</p>
                    </td>
                    <td className="px-5 py-4 font-bold text-[#181714]">
                      {formatCurrency(Number(item.denomination), item.currency)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-5 py-4 text-xs text-[#625f58]">
                      {formatDateTime(item.created_at)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/enquiries/${item.id}`}
                        className="inline-flex rounded-full border border-[#ded8cf] bg-[#fffaf3] px-3.5 py-1.5 text-xs font-bold text-[#17324d] transition hover:border-[#f8981e] hover:bg-[#fff0dc]"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#efe8de] px-5 py-3.5 text-xs font-semibold text-[#625f58]">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-[#ded8cf] px-3 py-1.5 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-[#ded8cf] px-3 py-1.5 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
