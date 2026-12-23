"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { VercardifyMark } from "./VercardifyMark";

const NAV_LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/brands", label: "Official guides" },
  { href: "/track", label: "Track enquiry" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#ded8cf] bg-[#fffaf3]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] w-full max-w-[1216px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" aria-label="Vercardify home" className="inline-flex items-center">
          <VercardifyMark />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === pathname ||
              (item.href !== "/" && pathname?.startsWith(item.href) && !item.href.includes("#"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#fff0dc] text-[#a84f00]"
                    : "text-[#4a463f] hover:bg-[#f5ede1] hover:text-[#181714]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin"
            className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-[#625f58] transition-colors hover:bg-[#f5ede1] hover:text-[#17324d] lg:inline-flex"
          >
            Admin
          </Link>
          <Link
            href="/#enquiry-form"
            className="hidden min-h-[42px] items-center justify-center rounded-full bg-[#f8981e] px-5 text-sm font-extrabold text-[#18120a] transition hover:-translate-y-0.5 hover:bg-[#ffad3d] sm:inline-flex"
          >
            Submit enquiry
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#ded8cf] bg-white text-[#17324d] md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#ded8cf] bg-[#fffaf3] px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#181714] hover:bg-[#fff0dc]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#625f58] hover:bg-[#fff0dc]"
            >
              Admin portal
            </Link>
            <Link
              href="/#enquiry-form"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#f8981e] px-5 text-sm font-extrabold text-[#18120a]"
            >
              Submit enquiry
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
