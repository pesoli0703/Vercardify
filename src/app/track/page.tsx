import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TrackEnquiryClient } from "@/components/TrackEnquiryClient";

export const metadata: Metadata = {
  title: "Track Enquiry",
  description: "Check the live review status of your Vercardify verification enquiry.",
};

export default function TrackPage() {
  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[980px] px-5 py-12 sm:px-8 lg:py-16">
        <div className="mb-8 max-w-2xl space-y-2">
          <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
            Status Tracker
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#17324d] sm:text-4xl">
            Track your verification enquiry
          </h1>
          <p className="text-sm leading-relaxed text-[#625f58]">
            Enter the reference number issued when you submitted your enquiry along with the same
            email address to view current status, review outcomes, and timeline updates.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="flex min-h-[160px] items-center justify-center rounded-3xl border border-[#ded8cf] bg-white text-sm text-[#625f58]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading tracker...
            </div>
          }
        >
          <TrackEnquiryClient />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
