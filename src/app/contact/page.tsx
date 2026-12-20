"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, Send } from "lucide-react";
import { VibeMateLogo } from "@/components/VibeMateLogo";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General Support");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message");
      setTicketId(data.ticketId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting form");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] px-3 py-6 md:px-6 lg:px-12">
      <div className="w-full">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to App
          </Link>
          <VibeMateLogo size="sm" />
        </div>

        <div className="mt-6 rounded-3xl border border-[#0F172A]/10 bg-white p-6 shadow-xs">
          {ticketId ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E6F7F5] text-[#0D9488]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 className="mt-4 text-xl font-bold text-[#0F172A]">
                Message Received ({ticketId})
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                Thank you for contacting VibeMate. Our support & grievance team will reply to <strong>{email}</strong> within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTicketId(null);
                  setName("");
                  setEmail("");
                  setMessage("");
                  setConsent(false);
                }}
                className="mt-4 rounded-2xl bg-[#4F46E5] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-semibold text-[#4F46E5]">
                <Mail className="h-3.5 w-3.5" />
                Support & DPDP Grievance Desk
              </span>
              <h1 className="mt-3 text-2xl font-bold text-[#0F172A]">Contact VibeMate</h1>
              <p className="mt-1 text-xs text-[#475569]">
                Questions about bookings, refunds, copyright takedowns, or data privacy? Send us a message.
              </p>

              {error && (
                <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </p>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="text-xs font-semibold text-[#0F172A]">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Riya Sharma"
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="text-xs font-semibold text-[#0F172A]">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="text-xs font-semibold text-[#0F172A]">
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                  >
                    <option>General Support</option>
                    <option>Booking / Refund Help</option>
                    <option>Safety & Grievance Report</option>
                    <option>Copyright / Data Deletion (DPDP)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-msg" className="text-xs font-semibold text-[#0F172A]">
                    Message
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your question or issue..."
                    className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                  />
                </div>

                <label className="flex cursor-pointer items-start gap-2 rounded-2xl bg-[#EEF2FF]/60 p-3 text-xs text-[#334155]">
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#4F46E5]"
                  />
                  <span>
                    I consent to VibeMate processing my contact details to respond, per our{" "}
                    <Link href="/legal#privacy" className="font-semibold text-[#4F46E5] underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setName("");
                      setEmail("");
                      setMessage("");
                      setConsent(false);
                      setError("");
                    }}
                    className="rounded-2xl border border-[#0F172A]/15 bg-white px-4 py-3 text-xs font-semibold text-[#0F172A]"
                  >
                    Clear
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !consent}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#4F46E5] py-3 text-xs font-semibold text-white shadow-md shadow-[#4F46E5]/25 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {loading ? "Sending..." : "Send Message"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
