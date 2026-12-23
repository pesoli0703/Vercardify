import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { VercardifyMark } from "./VercardifyMark";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#ded8cf] bg-[#fffaf3] text-[#181714]">
      <div className="mx-auto w-full max-w-[1216px] px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="space-y-4">
            <VercardifyMark />
            <p className="max-w-sm text-sm leading-relaxed text-[#625f58]">
              A transparent gift card verification enquiry platform. Submit card brand and
              denomination details, get a reference number, and track review outcomes securely.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e5d6c4] bg-[#fff0dc] px-3.5 py-1.5 text-xs font-bold text-[#8a4100]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Zero collection of redeemable card PINs
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
              Platform
            </p>
            <ul className="space-y-2 text-sm font-semibold text-[#4a463f]">
              <li>
                <Link href="/enquire" className="hover:text-[#17324d] hover:underline">
                  Submit an enquiry
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-[#17324d] hover:underline">
                  Track enquiry status
                </Link>
              </li>
              <li>
                <Link href="/brands" className="hover:text-[#17324d] hover:underline">
                  Official balance-check guides
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#17324d] hover:underline">
                  Contact support
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
              Operations
            </p>
            <ul className="space-y-2 text-sm font-semibold text-[#4a463f]">
              <li>
                <Link href="/admin" className="hover:text-[#17324d] hover:underline">
                  Admin dashboard
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-[#17324d] hover:underline">
                  Administrator sign in
                </Link>
              </li>
              <li>
                <Link href="/brands#safety" className="hover:text-[#17324d] hover:underline">
                  Gift card safety checklist
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#e7dfd4] pt-6 text-xs text-[#625f58] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Vercardify. All rights reserved.</p>
          <p>
            Never share gift card PINs, claim codes, or barcode photos over web forms or email.
          </p>
        </div>
      </div>
    </footer>
  );
}
