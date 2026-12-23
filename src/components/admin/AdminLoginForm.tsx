"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, Lock } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AdminLoginFormProps {
  supabaseConfigured: boolean;
}

export function AdminLoginForm({ supabaseConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!supabaseConfigured) {
      setError("Supabase is not connected yet. Add your Supabase environment variables first.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (authError) {
        setError(authError.message || "Invalid email or password.");
        return;
      }

      // Check authorization against admin_users via API
      const checkRes = await fetch("/api/admin/stats");
      if (checkRes.status === 403) {
        await supabase.auth.signOut();
        setError(
          "Your account signed in successfully, but it is not registered in Vercardify's admin_users table."
        );
        return;
      }

      const safeNext = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Unable to reach authentication service. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {!supabaseConfigured && (
        <div className="rounded-2xl border border-[#f0c78b] bg-[#fff0dc] p-4 text-xs leading-relaxed text-[#703600]">
          <p className="font-bold">Supabase connection pending</p>
          <p className="mt-1">
            To enable administrator sign-in, connect your Supabase project, apply{" "}
            <code className="rounded bg-white/70 px-1 py-0.5 font-mono">
              supabase/migrations/20261223000000_init_vercardify.sql
            </code>
            , and set <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
            <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> in Vercel.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-4">
        <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
          <span>Administrator email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="admin@vercardify.com"
            className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
          />
        </label>

        <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            placeholder="Enter your password"
            className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
          />
        </label>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[#e3a39b] bg-[#fff4f2] px-3.5 py-3 text-xs font-semibold text-[#8a241b]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !supabaseConfigured}
          className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#17324d] px-6 text-sm font-extrabold text-white transition hover:bg-[#102438] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" />
              Sign in to dashboard
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
