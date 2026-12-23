"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileSearch,
  Loader2,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { STATUS_META } from "@/lib/constants";
import type { PublicTrackedEnquiry } from "@/types/database";

const PROGRESS_STEPS = [
  { key: "pending", label: "Received", description: "Enquiry logged" },
  { key: "under_review", label: "Under Review", description: "Admin inspecting" },
  { key: "outcome", label: "Outcome", description: "Verified or Rejected" },
] as const;

export function TrackEnquiryClient() {
  const searchParams = useSearchParams();
  const initialRef = searchParams.get("ref") ?? "";
  const initialEmail = searchParams.get("email") ?? "";

  const [referenceCode, setReferenceCode] = useState(initialRef);
  const [customerEmail, setCustomerEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enquiry, setEnquiry] = useState<PublicTrackedEnquiry | null>(null);

  async function lookup(refValue: string, emailValue: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/enquiries/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference_code: refValue,
          customer_email: emailValue,
        }),
      });
      const data = (await res.json()) as { enquiry?: PublicTrackedEnquiry; error?: string };
      if (!res.ok || !data.enquiry) {
        setEnquiry(null);
        setError(data.error ?? "No matching enquiry found.");
        return;
      }
      setEnquiry(data.enquiry);
    } catch {
      setError("Network error while checking your status. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialRef && initialEmail) {
      void lookup(initialRef, initialEmail);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void lookup(referenceCode, customerEmail);
  }

  const activeStepIndex = enquiry
    ? enquiry.status === "pending"
      ? 0
      : enquiry.status === "under_review"
      ? 1
      : 2
    : -1;

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#e0d5c6] border-t-4 border-t-[#f8981e] bg-white p-6 shadow-[0_1.5rem_4rem_rgba(54,37,14,0.09)] sm:p-8"
      >
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
            <span>Reference number</span>
            <input
              type="text"
              placeholder="VCF-20261223-AB12CD"
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value.toUpperCase())}
              required
              className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-semibold tracking-wide text-[#17324d] uppercase placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-[#8f877d] focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
            />
          </label>

          <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
            <span>Email address</span>
            <input
              type="email"
              placeholder="you@example.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              required
              className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium text-[#181714] placeholder:text-[#8f877d] focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#f8981e] px-7 text-sm font-extrabold text-[#18120a] transition hover:-translate-y-0.5 hover:bg-[#ffad3d] disabled:opacity-65"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Track status
          </button>
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-xs text-[#625f58]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#a84f00]" />
          Both your reference number and email address are required to protect your privacy.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[#e3a39b] bg-[#fff4f2] px-4 py-3 text-sm font-semibold text-[#8a241b]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {enquiry && (
        <section className="space-y-6 rounded-3xl border border-[#ded8cf] bg-white p-6 shadow-[0_1rem_2.5rem_rgba(54,37,14,0.07)] sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#ece5db] pb-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-extrabold tracking-[0.1em] text-[#a84f00] uppercase">
                Verification Enquiry
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#17324d] sm:text-3xl">
                {enquiry.reference_code}
              </h2>
            </div>
            <StatusBadge status={enquiry.status} />
          </div>

          {/* Step progress bar */}
          <div className="grid gap-3 sm:grid-cols-3">
            {PROGRESS_STEPS.map((step, index) => {
              const isCompleted = index < activeStepIndex || (index === 2 && activeStepIndex === 2);
              const isCurrent = index === activeStepIndex;
              const isRejected = enquiry.status === "rejected" && index === 2;

              return (
                <div
                  key={step.key}
                  className={`flex items-center gap-3 rounded-2xl border p-4 ${
                    isRejected
                      ? "border-[#e6b3ad] bg-[#fbe9e7]"
                      : isCompleted || isCurrent
                      ? "border-[#f0c78b] bg-[#fff0dc]"
                      : "border-[#e7dfd4] bg-[#fffaf3]"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      isRejected
                        ? "bg-[#b43225] text-white"
                        : isCompleted
                        ? "bg-[#1f7a49] text-white"
                        : isCurrent
                        ? "bg-[#17324d] text-white"
                        : "bg-[#e7dfd4] text-[#625f58]"
                    }`}
                  >
                    {isRejected ? (
                      <XCircle className="h-4.5 w-4.5" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="h-4.5 w-4.5" />
                    ) : index === 1 ? (
                      <FileSearch className="h-4.5 w-4.5" />
                    ) : (
                      <Clock className="h-4.5 w-4.5" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#181714]">
                      {index === 2 && enquiry.status === "rejected"
                        ? "Rejected"
                        : index === 2 && enquiry.status === "verified"
                        ? "Verified"
                        : step.label}
                    </p>
                    <p className="text-xs text-[#625f58]">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-[#fffaf3] p-4">
              <dt className="text-xs font-semibold text-[#625f58]">Gift card brand</dt>
              <dd className="mt-1 font-display text-lg font-bold text-[#181714]">
                {enquiry.brand_name}
              </dd>
            </div>
            <div className="rounded-2xl bg-[#fffaf3] p-4">
              <dt className="text-xs font-semibold text-[#625f58]">Denomination</dt>
              <dd className="mt-1 font-display text-lg font-bold text-[#181714]">
                {formatCurrency(enquiry.denomination, enquiry.currency)}
              </dd>
            </div>
            <div className="rounded-2xl bg-[#fffaf3] p-4">
              <dt className="text-xs font-semibold text-[#625f58]">Card region</dt>
              <dd className="mt-1 text-base font-bold text-[#181714]">{enquiry.card_region}</dd>
            </div>
            <div className="rounded-2xl bg-[#fffaf3] p-4">
              <dt className="text-xs font-semibold text-[#625f58]">Submitted on</dt>
              <dd className="mt-1 text-sm font-bold text-[#181714]">
                {formatDateTime(enquiry.created_at)}
              </dd>
            </div>
          </dl>

          <div className="rounded-2xl border border-[#ded8cf] bg-[#fffaf3] p-5">
            <p className="text-xs font-extrabold tracking-[0.1em] text-[#a84f00] uppercase">
              Review outcome
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#2f2c27]">
              {enquiry.review_outcome?.trim()
                ? enquiry.review_outcome
                : STATUS_META[enquiry.status].description}
            </p>
            {enquiry.reviewed_at && (
              <p className="mt-2 text-xs text-[#625f58]">
                Last reviewed: {formatDateTime(enquiry.reviewed_at)}
              </p>
            )}
          </div>

          {enquiry.timeline.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold text-[#17324d]">
                Activity timeline
              </h3>
              <ol className="space-y-3 border-l-2 border-[#e5d6c4] pl-5">
                {enquiry.timeline.map((event) => (
                  <li key={event.id} className="relative">
                    <span
                      className="absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full bg-[#f8981e] ring-4 ring-white"
                      aria-hidden="true"
                    />
                    <p className="text-xs font-semibold text-[#625f58]">
                      {formatDateTime(event.created_at)}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#181714]">
                      {event.note ?? `Status updated to ${event.new_status ?? "updated"}`}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
