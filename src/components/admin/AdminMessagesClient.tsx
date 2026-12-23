"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { ContactMessage, MessageStatus } from "@/types/database";

const STATUS_COLORS: Record<MessageStatus, string> = {
  new: "bg-[#fff0dc] text-[#8a4100] border-[#f0c78b]",
  read: "bg-[#e7eef5] text-[#17324d] border-[#b4c8dc]",
  resolved: "bg-[#e4f3ea] text-[#165b36] border-[#a7d4b8]",
};

export function AdminMessagesClient() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/messages");
      const data = (await res.json()) as { messages?: ContactMessage[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to load messages.");
      setMessages(data.messages ?? []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load messages.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function setStatus(id: string, status: MessageStatus) {
    const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold tracking-[0.12em] text-[#a84f00] uppercase">
          Support Inbox
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#17324d]">
          Contact Messages
        </h1>
      </div>

      {error && (
        <div className="rounded-xl border border-[#e3a39b] bg-[#fff4f2] p-4 text-sm font-semibold text-[#8a241b]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[200px] items-center justify-center text-sm text-[#625f58]">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading messages...
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-[#ded8cf] bg-white p-10 text-center text-sm text-[#625f58]">
          No support messages received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <article
              key={msg.id}
              className="rounded-2xl border border-[#ded8cf] bg-white p-5 space-y-3"
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#17324d]">{msg.subject}</h2>
                  <p className="text-xs text-[#625f58]">
                    {msg.name} &lt;{msg.email}&gt; · {formatDateTime(msg.created_at)}
                  </p>
                </div>
                <span
                  className={`inline-flex self-start rounded-full border px-3 py-1 text-xs font-bold uppercase ${STATUS_COLORS[msg.status]}`}
                >
                  {msg.status}
                </span>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-[#2f2c27]">
                {msg.message}
              </p>

              <div className="flex flex-wrap gap-2 border-t border-[#efe8de] pt-3">
                {(["new", "read", "resolved"] as MessageStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={msg.status === st}
                    onClick={() => void setStatus(msg.id, st)}
                    className="rounded-full border border-[#ded8cf] bg-[#fffaf3] px-3 py-1 text-xs font-bold capitalize text-[#17324d] hover:bg-[#fff0dc] disabled:opacity-45"
                  >
                    Mark {st}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
