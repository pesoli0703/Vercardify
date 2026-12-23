"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, Loader2, Plus, Trash2 } from "lucide-react";
import { SUPPORTED_CURRENCIES } from "@/lib/constants";
import type { GiftCardBrand } from "@/types/database";

export function AdminBrandsClient() {
  const [brands, setBrands] = useState<GiftCardBrand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Retail");
  const [officialUrl, setOfficialUrl] = useState("https://");
  const [instructions, setInstructions] = useState("");
  const [accentColor, setAccentColor] = useState("#17324d");
  const [currencies, setCurrencies] = useState<string[]>(["USD", "GBP", "EUR"]);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/brands");
      const data = (await res.json()) as { brands?: GiftCardBrand[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to load brands.");
      setBrands(data.brands ?? []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load brands.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function toggleCurrency(code: string) {
    setCurrencies((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
          category,
          official_url: officialUrl,
          balance_instructions: instructions,
          accent_color: accentColor,
          supported_currencies: currencies.length > 0 ? currencies : ["USD"],
          is_active: true,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to create brand.");
      setName("");
      setSlug("");
      setOfficialUrl("https://");
      setInstructions("");
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create brand.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(brand: GiftCardBrand) {
    const res = await fetch(`/api/admin/brands/${encodeURIComponent(brand.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !brand.is_active }),
    });
    if (res.ok) await load();
  }

  async function handleDelete(brand: GiftCardBrand) {
    const res = await fetch(`/api/admin/brands/${encodeURIComponent(brand.id)}`, {
      method: "DELETE",
    });
    if (res.ok) await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
          Catalog Management
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#17324d]">
          Gift Card Brands
        </h1>
        <p className="mt-1 text-sm text-[#625f58]">
          Control which brands appear in the enquiry form and official balance-check directory.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-[#e3a39b] bg-[#fff4f2] p-4 text-sm font-semibold text-[#8a241b]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-[#ded8cf] bg-white p-6"
      >
        <h2 className="font-display text-lg font-bold text-[#17324d]">Add new brand</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Brand name (e.g. Nike)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="min-h-[44px] rounded-xl border border-[#b5aba0] px-3.5 text-sm"
          />
          <input
            type="text"
            placeholder="Slug (e.g. nike)"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase())}
            className="min-h-[44px] rounded-xl border border-[#b5aba0] px-3.5 text-sm"
          />
          <input
            type="text"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            className="min-h-[44px] rounded-xl border border-[#b5aba0] px-3.5 text-sm"
          />
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="h-11 w-14 cursor-pointer rounded-lg border border-[#b5aba0]"
              aria-label="Brand accent color"
            />
            <span className="text-xs font-mono text-[#625f58]">{accentColor}</span>
          </div>
        </div>

        <input
          type="url"
          placeholder="Official balance-check URL (https://...)"
          value={officialUrl}
          onChange={(e) => setOfficialUrl(e.target.value)}
          required
          className="min-h-[44px] w-full rounded-xl border border-[#b5aba0] px-3.5 text-sm"
        />

        <textarea
          rows={2}
          placeholder="Official balance-check instructions shown on /brands..."
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          required
          minLength={10}
          className="w-full rounded-xl border border-[#b5aba0] p-3.5 text-sm"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {SUPPORTED_CURRENCIES.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => toggleCurrency(code)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  currencies.includes(code)
                    ? "bg-[#17324d] text-white"
                    : "border border-[#ded8cf] bg-[#fffaf3] text-[#625f58]"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#f8981e] px-5 text-sm font-extrabold text-[#18120a] hover:bg-[#ffad3d]"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add brand
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-[#ded8cf] bg-white">
        {loading ? (
          <div className="flex min-h-[160px] items-center justify-center text-sm text-[#625f58]">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading brands...
          </div>
        ) : (
          <div className="divide-y divide-[#efe8de]">
            {brands.map((brand) => (
              <div
                key={brand.id}
                className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-base font-bold text-white"
                    style={{ backgroundColor: brand.accent_color }}
                  >
                    {brand.name.slice(0, 1)}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-[#181714]">{brand.name}</p>
                      <span className="rounded-full bg-[#fffaf3] px-2 py-0.5 text-[11px] font-semibold text-[#625f58] ring-1 ring-[#ded8cf]">
                        {brand.category}
                      </span>
                    </div>
                    <a
                      href={brand.official_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#17324d] hover:underline"
                    >
                      {brand.official_url}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleActive(brand)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      brand.is_active
                        ? "bg-[#e4f3ea] text-[#165b36]"
                        : "bg-[#f1ece4] text-[#625f58]"
                    }`}
                  >
                    {brand.is_active ? "Active" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(brand)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#ded8cf] text-[#8a241b] hover:bg-[#fbe9e7]"
                    aria-label={`Delete ${brand.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
