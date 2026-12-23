import { NextResponse } from "next/server";
import { getActiveBrands } from "@/lib/brands";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await getActiveBrands();
  return NextResponse.json(result);
}
