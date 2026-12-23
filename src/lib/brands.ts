import { DEFAULT_BRANDS } from "./constants";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "./env";
import { createSupabaseAdminClient } from "./supabase/admin";
import { createSupabaseServerClient } from "./supabase/server";
import type { GiftCardBrand } from "@/types/database";

export async function getActiveBrands(): Promise<{
  brands: GiftCardBrand[];
  source: "supabase" | "default";
}> {
  if (!isSupabaseConfigured() && !isSupabaseAdminConfigured()) {
    return { brands: DEFAULT_BRANDS, source: "default" };
  }

  const db = createSupabaseAdminClient() ?? (await createSupabaseServerClient());
  if (!db) {
    return { brands: DEFAULT_BRANDS, source: "default" };
  }

  const { data, error } = await db
    .from("gift_card_brands")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error || !data || data.length === 0) {
    return { brands: DEFAULT_BRANDS, source: "default" };
  }

  return { brands: data as GiftCardBrand[], source: "supabase" };
}
