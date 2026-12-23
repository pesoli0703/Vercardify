import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { VercardifyMark } from "@/components/VercardifyMark";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { isSupabaseConfigured } from "@/lib/env";
import { getAuthenticatedAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Admin Sign In",
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const configured = isSupabaseConfigured();

  if (configured) {
    const existingAdmin = await getAuthenticatedAdmin();
    if (existingAdmin) {
      redirect("/admin");
    }
  }

  return (
    <div className="vc-warm-dots flex min-h-screen flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-[440px] space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link href="/">
            <VercardifyMark />
          </Link>
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-extrabold tracking-[0.1em] text-[#a84f00] uppercase ring-1 ring-[#e5d6c4]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Private Dashboard
          </p>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#17324d]">
            Administrator sign in
          </h1>
          <p className="mt-1.5 text-sm text-[#625f58]">
            Sign in with your authorized Vercardify admin account to review enquiries.
          </p>
        </div>

        <div className="rounded-3xl border border-[#e0d5c6] border-t-[6px] border-t-[#17324d] bg-white p-6 shadow-[0_1.5rem_4rem_rgba(54,37,14,0.12)] sm:p-8">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-8 text-sm text-[#625f58]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading sign-in form...
              </div>
            }
          >
            <AdminLoginForm supabaseConfigured={configured} />
          </Suspense>
        </div>

        <p className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#625f58] hover:text-[#17324d]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Vercardify homepage
          </Link>
        </p>
      </div>
    </div>
  );
}
