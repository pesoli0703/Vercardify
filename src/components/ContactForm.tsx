"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { containsPotentialCardCode, NO_PIN_ERROR } from "@/lib/validation";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("General enquiry");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (containsPotentialCardCode(message)) {
      setError(NO_PIN_ERROR);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message, website }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to send your message right now.");
        return;
      }
      setSent(true);
    } catch {
      setError("Network error while sending message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="space-y-3 rounded-2xl border border-[#a7d4b8] bg-[#f4fbf6] p-6">
        <div className="flex items-center gap-2.5 text-[#165b36]">
          <CheckCircle2 className="h-5 w-5" />
          <p className="font-display text-lg font-bold">Message received</p>
        </div>
        <p className="text-sm leading-relaxed text-[#3d3a34]">
          Thank you for reaching out. Our support team will review your message and reply to{" "}
          <strong>{email}</strong>.
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setMessage("");
          }}
          className="text-xs font-bold text-[#17324d] underline underline-offset-4"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          tabIndex={-1}
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
          <span>Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Your full name"
            className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
          />
        </label>

        <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
          />
        </label>
      </div>

      <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
        <span>Subject</span>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          maxLength={160}
          className="min-h-[48px] w-full rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
        />
      </label>

      <label className="grid gap-1.5 text-sm font-bold text-[#181714]">
        <span>How can we help?</span>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={10}
          maxLength={2000}
          placeholder="Tell us about your verification enquiry (please do not include gift card PINs or codes)."
          className="w-full resize-y rounded-xl border border-[#b5aba0] bg-white px-3.5 py-2.5 text-[15px] font-medium focus:border-[#a84f00] focus:ring-2 focus:ring-[#ffd7a5] focus:outline-none"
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
        disabled={submitting}
        className="inline-flex min-h-[48px] items-center justify-center gap-2 justify-self-start rounded-full bg-[#17324d] px-7 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[#102438] disabled:opacity-65"
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        Send message
      </button>
    </form>
  );
}
