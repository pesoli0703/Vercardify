import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Lock, Search, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EnquiryForm } from "@/components/EnquiryForm";
import { getActiveBrands } from "@/lib/brands";
import { TESTIMONIALS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { brands } = await getActiveBrands();

  return (
    <div className="min-h-screen bg-[#fffaf3] text-[#181714]">
      <SiteHeader />

      <main>
        {/* Hero with warm cream + subtle dots + embedded enquiry form (Cardcheck-inspired layout) */}
        <section className="vc-warm-dots border-b border-[#e5d6c4]">
          <div className="mx-auto grid w-full max-w-[1216px] items-start gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14 lg:py-20">
            <div className="space-y-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#e5c9a1] bg-white/80 px-3.5 py-1.5 text-xs font-extrabold tracking-[0.1em] text-[#a84f00] uppercase">
                <ShieldCheck className="h-3.5 w-3.5" />
                Zero-PIN verification enquiries
              </p>

              <h1 className="font-display text-[clamp(2.55rem,5.4vw,4.5rem)] font-bold leading-[1.01] tracking-[-0.045em] text-[#17324d]">
                Verify Your Gift Card Enquiry
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#49453f] sm:text-lg">
                Submit your gift card brand, denomination, and contact details to open a
                verification enquiry. Receive a unique reference number immediately and track
                review outcomes—without ever sharing a redeemable PIN.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/track"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#17324d] px-6 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[#102438]"
                >
                  <Search className="h-4 w-4" />
                  Track existing enquiry
                </Link>
                <Link
                  href="/brands"
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-[#cbbda8] bg-white/90 px-6 text-sm font-bold text-[#181714] transition hover:bg-white"
                >
                  Official brand guides
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid max-w-lg grid-cols-3 gap-3 border-t border-[#e5d2b7] pt-5 text-xs">
                <div>
                  <p className="font-display text-lg font-bold text-[#17324d]">{brands.length}+</p>
                  <p className="text-[#625f58]">Supported brands</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-[#17324d]">No login</p>
                  <p className="text-[#625f58]">Customer intake</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-[#17324d]">0 PINs</p>
                  <p className="text-[#625f58]">Stored or collected</p>
                </div>
              </div>
            </div>

            <div
              id="enquiry-form"
              className="rounded-3xl border border-[#e0d5c6] border-t-[6px] border-t-[#f8981e] bg-white p-5 shadow-[0_1.5rem_4rem_rgba(54,37,14,0.12)] sm:p-7"
            >
              <div className="mb-5 space-y-1">
                <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
                  Verification Enquiry
                </p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#17324d] sm:text-[1.7rem]">
                  Open a review request
                </h2>
                <p className="text-xs leading-relaxed text-[#625f58]">
                  Apple, Amazon, Xbox, Steam, Razer Gold, eBay, Google Play &amp; more.
                </p>
              </div>

              <EnquiryForm brands={brands} compact />
            </div>
          </div>
        </section>

        {/* How It Works — A / B / C cards matching Cardcheck warmth */}
        <section id="how-it-works" className="py-16 lg:py-24">
          <div className="mx-auto w-full max-w-[1216px] px-5 sm:px-8">
            <div className="mb-12 max-w-2xl space-y-3">
              <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
                Keep it straightforward
              </p>
              <h2 className="font-display text-[clamp(2rem,4vw,3.1rem)] font-bold leading-[1.08] tracking-[-0.035em] text-[#17324d]">
                How Vercardify works
              </h2>
              <p className="text-base leading-relaxed text-[#625f58]">
                A structured three-step workflow from customer enquiry to recorded review outcome.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <article className="space-y-3.5 rounded-3xl border border-[#ded8cf] bg-white p-7">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f8981e] font-display text-sm font-bold text-[#18120a]">
                  A
                </span>
                <h3 className="font-display text-xl font-bold tracking-tight text-[#181714]">
                  Submit card details
                </h3>
                <p className="text-sm leading-relaxed text-[#625f58]">
                  Choose the gift card brand, currency, region, and denomination along with your
                  contact details. No account signup and never any card PINs.
                </p>
              </article>

              <article className="space-y-3.5 rounded-3xl border border-[#f0c78b] bg-[#fff0dc] p-7">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f8981e] font-display text-sm font-bold text-[#18120a]">
                  B
                </span>
                <h3 className="font-display text-xl font-bold tracking-tight text-[#181714]">
                  Receive your reference
                </h3>
                <p className="text-sm leading-relaxed text-[#575149]">
                  Every enquiry receives a unique reference code (for example{" "}
                  <span className="font-mono text-xs font-bold text-[#17324d]">
                    VCF-20261223-AB12CD
                  </span>
                  ) logged safely in Supabase for administrator review.
                </p>
              </article>

              <article className="space-y-3.5 rounded-3xl border border-[#ded8cf] bg-white p-7">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f8981e] font-display text-sm font-bold text-[#18120a]">
                  C
                </span>
                <h3 className="font-display text-xl font-bold tracking-tight text-[#181714]">
                  Track the outcome
                </h3>
                <p className="text-sm leading-relaxed text-[#625f58]">
                  Follow progress from Pending to Under Review and Verified or Rejected using your
                  reference number and email—plus email updates when notified.
                </p>
              </article>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <figure className="overflow-hidden rounded-3xl bg-[#e7dfd4] shadow-[0_1rem_2.5rem_rgba(54,37,14,0.09)]">
                <img
                  src="/images/cards-editorial.png"
                  alt="Minimalist matte gift cards arranged on warm ivory stone"
                  className="aspect-[4/3] w-full object-cover"
                />
              </figure>
              <figure className="overflow-hidden rounded-3xl bg-[#e7dfd4] shadow-[0_1rem_2.5rem_rgba(54,37,14,0.09)]">
                <img
                  src="/images/tracking-editorial.png"
                  alt="Customer reviewing enquiry progress steps on a smartphone"
                  className="aspect-[4/3] w-full object-cover"
                />
              </figure>
            </div>
          </div>
        </section>

        {/* Supported Brands Preview */}
        <section className="border-y border-[#e7dfd4] bg-white py-16 lg:py-20">
          <div className="mx-auto w-full max-w-[1216px] px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-xl space-y-2">
                <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
                  Official Balance-Check Directory
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#17324d]">
                  Popular gift card brands
                </h2>
              </div>
              <Link
                href="/brands"
                className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#17324d] hover:text-[#a84f00]"
              >
                Explore all {brands.length} guides
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {brands.slice(0, 8).map((brand) => (
                <div
                  key={brand.slug}
                  className="flex flex-col justify-between rounded-2xl border border-[#e7dfd4] bg-[#fffaf3] p-4 transition hover:border-[#d6b992]"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold text-white"
                      style={{ backgroundColor: brand.accent_color || "#17324d" }}
                    >
                      {brand.name.slice(0, 1)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#181714]">{brand.name}</p>
                      <p className="text-xs text-[#625f58]">{brand.category}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2 text-xs font-bold">
                    <a
                      href={brand.official_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#17324d] hover:underline"
                    >
                      Official site
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                    <Link
                      href={`/enquire?brand=${encodeURIComponent(brand.slug)}`}
                      className="text-[#a84f00] hover:underline"
                    >
                      Enquire &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dark Charcoal Security & Privacy Callout (echoes Cardcheck ready-section) */}
        <section className="bg-[#24211d] py-16 text-[#fffaf3] lg:py-24">
          <div className="mx-auto grid w-full max-w-[1216px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="space-y-5">
              <p className="text-xs font-extrabold tracking-[0.12em] text-[#ffb657] uppercase">
                Secured &amp; Privacy-First
              </p>
              <h2 className="font-display text-[clamp(2rem,4vw,3.1rem)] font-bold leading-[1.08] tracking-[-0.035em] text-white">
                Built without collecting gift card PINs
              </h2>
              <p className="text-base leading-relaxed text-[#ddd6cc]">
                Legitimate card balance checks belong solely on the issuing brand&apos;s official
                site. Vercardify enforces strict server-side validation that rejects PIN-like
                inputs, protects enquiry tracking with reference + email verification, and secures
                the admin workspace with Supabase Auth and Row Level Security.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/brands#safety"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#f8981e] px-6 text-sm font-extrabold text-[#18120a] transition hover:bg-[#ffad3d]"
                >
                  <Lock className="h-4 w-4" />
                  Read safety guidelines
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#5b544b] bg-[#302c27] px-6 text-sm font-bold text-[#fffaf3] transition hover:border-[#ffb657]"
                >
                  Contact support
                </Link>
              </div>
            </div>

            <figure className="overflow-hidden rounded-3xl border border-white/10 shadow-[0_1.5rem_4rem_rgba(0,0,0,0.3)]">
              <img
                src="/images/security-editorial.png"
                alt="Architectural brass padlock and navy disc representing enquiry security"
                className="aspect-[4/3] w-full object-cover"
              />
            </figure>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 lg:py-24">
          <div className="mx-auto w-full max-w-[1216px] px-5 sm:px-8">
            <div className="mb-10 space-y-2">
              <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
                Customer Experience
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#17324d]">
                What users appreciate
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {TESTIMONIALS.map((item, idx) => (
                <figure
                  key={item.name}
                  className={`flex flex-col justify-between gap-5 rounded-3xl border p-7 ${
                    idx === 1
                      ? "border-[#f8981e] bg-[#fff0dc]"
                      : "border-[#ded8cf] bg-white"
                  }`}
                >
                  <div className="space-y-4">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f8981e] font-display text-2xl font-bold text-[#18120a]"
                    >
                      &ldquo;
                    </span>
                    <blockquote className="text-sm leading-relaxed text-[#4f4a43]">
                      {item.quote}
                    </blockquote>
                  </div>
                  <figcaption>
                    <p className="font-display text-base font-bold text-[#181714]">{item.name}</p>
                    <p className="text-xs text-[#625f58]">{item.role}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
