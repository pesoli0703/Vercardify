"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Tag,
  X,
} from "lucide-react";
import { VercardifyMark } from "@/components/VercardifyMark";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AdminUser } from "@/types/database";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, exact: false },
  { href: "/admin/brands", label: "Brands", icon: Tag, exact: false },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare, exact: false },
  { href: "/admin/notifications", label: "Notifications", icon: Bell, exact: false },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: AdminUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleSignOut() {
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore client init errors
    }
    router.push("/admin/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#17324d] text-[#fffaf3]">
      <div>
        <div className="flex h-[74px] items-center justify-between border-b border-white/10 px-5">
          <Link href="/admin" onClick={() => setSidebarOpen(false)}>
            <VercardifyMark inverted />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-3" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-[#f8981e] text-[#18120a]"
                    : "text-[#dbe4ec] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/10 p-4">
        <Link
          href="/"
          className="flex items-center justify-between rounded-xl border border-white/15 px-3.5 py-2 text-xs font-semibold text-[#dbe4ec] transition hover:bg-white/10"
        >
          View public site
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="rounded-xl bg-[#102438] p-3">
          <p className="truncate text-xs font-bold text-white">{admin.full_name}</p>
          <p className="truncate text-[11px] text-[#b4c4d4]">{admin.email}</p>
          <p className="mt-1 inline-block rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#ffb657] uppercase">
            {admin.role}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-bold text-white/90 transition hover:bg-white/10"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#fffaf3]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#102438]/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw]">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-[#ded8cf] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#ded8cf] text-[#17324d]"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <VercardifyMark />
          <span className="w-10" />
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
