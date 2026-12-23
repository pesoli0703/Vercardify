"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, Send } from "lucide-react";
import type { GiftCardBrand } from "@/types/database";

export function BrandDirectoryClient({ brands }: { brands: GiftCardBrand[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = new Set(brands.map((b) => b.category));
    return ["All", ...Array.from(unique)];
  }, [brands]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return brands.filter((b) => {
      if (category !== "All" && b.category !== category) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.balance_instructions.toLowerCase().includes(q)
      );
    });
  }, [brands, query, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#ded8cf] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7e776d]" />
          <input
            type="search"
            placeholder="Search gift card brands..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[#ded8cf] bg-[#fffaf3] py-2 pr-4 pl-10 text-sm font-medium text-[#181714] placeholder:text-[#8f877d] focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                category === cat
                  ? "bg-[#17324d] text-white"
                  : "border border-[#ded8cf] bg-[#fffaf3] text-[#4a463f] hover:bg-[#fff0dc]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#ded8cf] bg-white p-10 text-center text-sm text-[#625f58]">
          No gift card brands matched your search.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((brand) => (
            <article
              key={brand.slug}
              className="flex flex-col justify-between rounded-2xl border border-[#ded8cf] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#d6b992] hover:shadow-[0_1rem_2rem_rgba(54,37,14,0.08)]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-base font-bold text-white"
                      style={{ backgroundColor: brand.accent_color || "#17324d" }}
                      aria-hidden="true"
                    >
                      {brand.name.slice(0, 1)}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold leading-tight text-[#181714]">
                        {brand.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#625f58]">{brand.category}</p>
                    </div>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[#4f4a43]">
                  {brand.balance_instructions}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {brand.supported_currencies.map((code) => (
                    <span
                      key={code}
                      className="rounded-full bg-[#fffaf3] px-2.5 py-0.5 text-[11px] font-bold text-[#625f58] ring-1 ring-[#e7dfd4]"
                    >
                      {code}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#efe8de] pt-4">
                <a
                  href={brand.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#17324d] bg-white px-3.5 text-xs font-bold text-[#17324d] transition hover:bg-[#17324d] hover:text-white"
                >
                  Official site
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  href={`/enquire?brand=${encodeURIComponent(brand.slug)}`}
                  className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#f8981e] px-3.5 text-xs font-extrabold text-[#18120a] transition hover:bg-[#ffad3d]"
                >
                  <Send className="h-3 w-3" />
                  Enquire
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
