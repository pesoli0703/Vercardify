"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { CARD_REGIONS, SUPPORTED_CURRENCIES } from "@/lib/constants";
import { containsPotentialCardCode, NO_PIN_ERROR } from "@/lib/validation";
import { formatCurrency } from "@/lib/format";
import type { GiftCardBrand } from "@/types/database";

interface EnquiryFormProps {
  brands: GiftCardBrand[];
  preselectedBrandSlug?: string;
  compact?: boolean;
}

interface CreatedResult {
  reference_code: string;
  brand_name: string;
  currency: string;
  denomination: number;
  status: string;
  created_at: string;
  email_status?: string;
  customer_email: string;
}

export function EnquiryForm({
  brands,
  preselectedBrandSlug,
  compact = false,
}: EnquiryFormProps) {
  const initialSlug = useMemo(() => {
    if (preselectedBrandSlug && brands.some((b) => b.slug === preselectedBrandSlug)) {
      return preselectedBrandSlug;
    }
    return brands[0]?.slug ?? "apple";
  }, [brands, preselectedBrandSlug]);

  const [brandSlug, setBrandSlug] = useState(initialSlug);
  const [currency, setCurrency] = useState<string>("USD");
  const [denomination, setDenomination] = useState("");
  const [cardRegion, setCardRegion] = useState<string>("United States");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [acknowledgeNoPin, setAcknowledgeNoPin] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<CreatedResult | null>(null);

  const selectedBrand = useMemo(
    () => brands.find((b) => b.slug === brandSlug) ?? brands[0],
    [brands, brandSlug]
  );

  const notesHasCodePattern = containsPotentialCardCode(customerNotes);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (containsPotentialCardCode(customerName) || containsPotentialCardCode(customerNotes)) {
      setError(NO_PIN_ERROR);
      return;
    }

    if (!acknowledgeNoPin) {
      setError(
        "Please confirm that you have not included any redeemable gift card PIN or claim code."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand_slug: brandSlug,
          brand_name: selectedBrand?.name,
          currency,
          denomination: Number(denomination),
          card_region: cardRegion,
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          customer_notes: customerNotes,
          acknowledge_no_pin: acknowledgeNoPin,
          website,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        reference_code?: string;
        brand_name?: string;
        currency?: string;
        denomination?: number;
        status?: string;
        created_at?: string;
        email_status?: string;
      };

      if (!res.ok || !data.reference_code) {
        setError(data.error ?? "Unable to submit your enquiry. Please check your details.");
        return;
      }

      setResult({
        reference_code: data.reference_code,
        brand_name: data.brand_name ?? selectedBrand?.name ?? brandSlug,
        currency: data.currency ?? currency,
        denomination: data.denomination ?? Number(denomination),
        status: data.status ?? "pending",
        created_at: data.created_at ?? new Date().toISOString(),
        email_status: data.email_status,
        customer_email: customerEmail.trim().toLowerCase(),
      });
    } catch {
      setError("Network error while submitting your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyRef() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.reference_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (result) {
    return (
      <div className="space-y-5 rounded-2xl border border-[#a7d4b8] bg-[#f4fbf6] p-6 text-[#181714]">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1f7a49] text-white">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-extrabold tracking-[0.1em] text-[#165b36] uppercase">
              Enquiry Submitted
            </p>
            <h3 className="font-display mt-0.5 text-2xl font-bold tracking-tight text-[#102438]">
              Save your reference number
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#b9dec6] bg-white px-4 py-3.5">
          <div>
            <p className="text-[11px] font-bold tracking-[0.08em] text-[#625f58] uppercase">
              Reference code
            </p>
            <p className="font-display mt-0.5 text-xl font-bold tracking-tight text-[#17324d] sm:text-2xl">
              {result.reference_code}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyRef}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#ded8cf] bg-[#fffaf3] px-4 text-xs font-bold text-[#17324d] transition hover:bg-[#fff0dc]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1f7a49]" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-xl bg-white/80 p-3">
            <dt className="text-xs font-semibold text-[#625f58]">Brand</dt>
            <dd className="mt-0.5 font-bold text-[#181714]">{result.brand_name}</dd>
          </div>
          <div className="rounded-xl bg-white/80 p-3">
            <dt className="text-xs font-semibold text-[#625f58]">Denomination</dt>
            <dd className="mt-0.5 font-bold text-[#181714]">
              {formatCurrency(result.denomination, result.currency)}
            </dd>
          </div>
          <div className="col-span-2 rounded-xl bg-white/80 p-3 sm:col-span-1">
            <dt className="text-xs font-semibold text-[#625f58]">Status</dt>
            <dd className="mt-0.5 font-bold text-[#8a4100]">Pending review</dd>
          </div>
        </dl>

        <p className="text-xs leading-relaxed text-[#4f4a43]">
          {result.email_status === "sent"
            ? `A confirmation email has been sent to ${result.customer_email}.`
            : `Your enquiry is safely recorded. Use your reference number and ${result.customer_email} to track review updates anytime.`}
        </p>

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/track?ref=${encodeURIComponent(result.reference_code)}&email=${encodeURIComponent(
              result.customer_email
            )}`}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#17324d] px-6 text-sm font-bold text-white transition hover:bg-[#102438]"
          >
            Track status now
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setDenomination("");
              setCustomerNotes("");
              setAcknowledgeNoPin(false);
            }}
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#c9d4cc] bg-white px-5 text-sm font-bold text-[#17324d] transition hover:bg-[#fffaf3]"
          >
            Submit another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
      {/* Zero-PIN Privacy Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#e5d2b7] bg-white/90 px-3.5 py-2.5 text-xs leading-relaxed text-[#4a4338]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#a84f00]" />
        <p>
          <strong className="font-bold text-[#181714]">No card PINs required.</strong> Do not
          enter redeemable claim codes, PINs, or serial numbers anywhere in this form.
        </p>
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      <div className={compact ? "grid gap-3.5" : "grid gap-4 sm:grid-cols-2"}>
        <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
          <span>Gift card brand</span>
          <select
            name="brand_slug"
            value={brandSlug}
            onChange={(e) => setBrandSlug(e.target.value)}
            required
            className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium text-[#181714] transition focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
          >
            {brands.map((brand) => (
              <option key={brand.slug} value={brand.slug}>
                {brand.name}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
          <span>Card region</span>
          <select
            name="card_region"
            value={cardRegion}
            onChange={(e) => setCardRegion(e.target.value)}
            required
            className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium text-[#181714] transition focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
          >
            {CARD_REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-[110px_1fr] gap-3">
        <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
          <span>Currency</span>
          <select
            name="currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            required
            className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3 py-2.5 text-[15px] font-semibold text-[#181714] transition focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
          >
            {SUPPORTED_CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
          <span>Card denomination</span>
          <input
            type="number"
            name="denomination"
            min="1"
            max="1000000"
            step="0.01"
            inputMode="decimal"
            placeholder="e.g. 100"
            value={denomination}
            onChange={(e) => setDenomination(e.target.value)}
            required
            className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium text-[#181714] placeholder:text-[#8f877d] transition focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
          />
        </label>
      </div>

      <div className={compact ? "grid gap-3.5" : "grid gap-4 sm:grid-cols-2"}>
        <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
          <span>Full name</span>
          <input
            type="text"
            name="customer_name"
            placeholder="Jordan Ellis"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            minLength={2}
            maxLength={120}
            className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium text-[#181714] placeholder:text-[#8f877d] transition focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
          />
        </label>

        <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
          <span>Email address</span>
          <input
            type="email"
            name="customer_email"
            placeholder="you@example.com"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            required
            maxLength={180}
            className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium text-[#181714] placeholder:text-[#8f877d] transition focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
          />
        </label>
      </div>

      <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
        <span>
          Phone number <span className="font-normal text-[#625f58]">(optional)</span>
        </span>
        <input
          type="tel"
          name="customer_phone"
          placeholder="+1 555 010 9900"
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
          maxLength={32}
          className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium text-[#181714] placeholder:text-[#8f877d] transition focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
        />
      </label>

      <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
        <span>
          Additional context <span className="font-normal text-[#625f58]">(optional — no PINs or codes)</span>
        </span>
        <textarea
          name="customer_notes"
          rows={compact ? 2 : 3}
          maxLength={600}
          placeholder="Example: Physical card purchased in-store, looking for verification guidance."
          value={customerNotes}
          onChange={(e) => setCustomerNotes(e.target.value)}
          className={`w-full resize-y rounded-xl border bg-white px-3.5 py-2.5 text-[15px] font-medium text-[#181714] placeholder:text-[#8f877d] transition focus:ring-2 focus:outline-none ${
            notesHasCodePattern
              ? "border-[#b43225] focus:border-[#b43225] focus:ring-[#f2c6c0]"
              : "border-[#b5aba0] focus:border-[#a84f00] focus:ring-[#ffd7a5]"
          }`}
        />
        {notesHasCodePattern && (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#8c2318]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            This text looks like a gift card code or PIN. Please remove it before submitting.
          </span>
        )}
      </label>

      <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#403c36]">
        <input
          type="checkbox"
          checked={acknowledgeNoPin}
          onChange={(e) => setAcknowledgeNoPin(e.target.checked)}
          required
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#a99f93] accent-[#a84f00]"
        />
        <span>
          I confirm this enquiry contains no redeemable gift card PINs, claim codes, or barcode
          details.
        </span>
      </label>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#e3a39b] bg-[#fff4f2] px-3.5 py-3 text-xs font-semibold leading-relaxed text-[#8a241b]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || notesHasCodePattern}
        className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#f8981e] px-6 text-[15px] font-extrabold text-[#18120a] transition hover:-translate-y-0.5 hover:bg-[#ffad3d] disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting enquiry...
          </>
        ) : (
          <>
            Submit verification enquiry
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
