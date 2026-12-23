import React from "react";
import type { Metadata } from "next";
import { Mail, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Support",
  description: "Reach the Vercardify support team about an existing verification enquiry.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1040px] px-5 py-12 sm:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="space-y-5">
            <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
              Contact Vercardify
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#17324d] sm:text-4xl">
              Need help with an enquiry?
            </h1>
            <p className="text-sm leading-relaxed text-[#625f58]">
              Send us your question and reference number (if you have one). Our administrators
              review messages right inside the Vercardify support inbox.
            </p>

            <div className="space-y-3 rounded-2xl border border-[#ded8cf] bg-white p-5 text-sm">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#a84f00]" />
                <p className="text-[#4a463f]">
                  Do not paste redeemable gift card PINs or claim codes inside support messages.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#17324d]" />
                <p className="text-[#4a463f]">
                  Include your <strong className="text-[#17324d]">VCF-...</strong> reference code
                  for faster follow-up on an existing enquiry.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#e0d5c6] border-t-[6px] border-t-[#f8981e] bg-white p-6 shadow-[0_1.5rem_4rem_rgba(54,37,14,0.09)] sm:p-8">
            <ContactForm />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
