import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fffaf3]">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center px-5 py-20 text-center">
        <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
          404 Not Found
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-[#17324d]">
          Page not found
        </h1>
        <p className="mt-3 text-sm text-[#625f58]">
          The page you are looking for does not exist or may have moved.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#f8981e] px-6 text-sm font-extrabold text-[#18120a] transition hover:bg-[#ffad3d]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Vercardify
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
