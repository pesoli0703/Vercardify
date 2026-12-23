import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EnquiryForm } from "@/components/EnquiryForm";
import { getActiveBrands } from "@/lib/brands";

export const metadata: Metadata = {
  title: "Submit Enquiry",
  description: "Open a gift card verification enquiry without sharing redeemable card PINs.",
};

export const dynamic = "force-dynamic";

export default async function EnquirePage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string }>;
}) {
  const { brands } = await getActiveBrands();
  const params = await searchParams;

  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[760px] px-5 py-12 sm:px-8 lg:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#625f58] hover:text-[#17324d]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to home
        </Link>

        <div className="mt-4 mb-8 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            Customer Intake
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#17324d] sm:text-4xl">
            Submit a verification enquiry
          </h1>
          <p className="text-sm leading-relaxed text-[#625f58]">
            No registration required. Enter your gift card brand, denomination, and contact details
            to receive a trackable reference number.
          </p>
        </div>

        <div className="rounded-3xl border border-[#e0d5c6] border-t-[6px] border-t-[#f8981e] bg-white p-6 shadow-[0_1.5rem_4rem_rgba(54,37,14,0.1)] sm:p-8">
          <EnquiryForm brands={brands} preselectedBrandSlug={params.brand} />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
