import React from "react";
import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BrandDirectoryClient } from "@/components/BrandDirectoryClient";
import { getActiveBrands } from "@/lib/brands";

export const metadata: Metadata = {
  title: "Official Brand Guides",
  description:
    "Direct links to official gift card issuer websites and safe balance-checking instructions.",
};

export const dynamic = "force-dynamic";

export default async function BrandsPage() {
  const { brands } = await getActiveBrands();

  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1216px] px-5 py-12 sm:px-8 lg:py-16">
        <div className="mb-8 max-w-2xl space-y-2">
          <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
            Issuer Directory
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#17324d] sm:text-4xl">
            Official balance-check guides
          </h1>
          <p className="text-sm leading-relaxed text-[#625f58]">
            To protect your gift card value, always check redeemable balances directly on the
            issuer&apos;s official website below, or open a Vercardify enquiry without sharing any
            PINs.
          </p>
        </div>

        <BrandDirectoryClient brands={brands} />

        <section
          id="safety"
          className="mt-14 rounded-3xl border border-[#f0c78b] bg-[#fff0dc] p-7 sm:p-9"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-[#a84f00]" />
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#17324d]">
                Gift card safety checklist
              </h2>
              <ul className="grid gap-2.5 text-sm leading-relaxed text-[#3f3a32] sm:grid-cols-2">
                <li>1. Never enter gift card PINs or claim codes into third-party balance checkers.</li>
                <li>2. Confirm the browser URL matches the official brand domain before signing in.</li>
                <li>3. Treat unsolicited requests for photos of scratched-off backs as suspicious.</li>
                <li>4. Keep purchase receipts until your gift card balance is redeemed.</li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
