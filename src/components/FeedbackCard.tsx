"use client";

import React, { useState } from "react";
import { MessageSquarePlus, Send, CheckCircle2 } from "lucide-react";

const SUGGESTED_CITIES = ["Pune", "Hyderabad", "Jaipur", "Chandigarh", "Ahmedabad"];

export function FeedbackCard() {
  const [city, setCity] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [doneMsg, setDoneMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setDoneMsg("");
    if (!city.trim() && !suggestion.trim()) {
      setError("Please enter a city name or suggestion.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city, suggestion }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit feedback");
      setDoneMsg(data.message);
      setCity("");
      setSuggestion("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting feedback");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-3xl border border-[#0F172A]/10 bg-white p-5 shadow-2xs">
      <div className="flex items-center gap-2">
        <MessageSquarePlus className="h-4 w-4 text-[#4F46E5]" />
        <h2 className="text-sm font-bold text-[#0F172A]">
          Request a City or Suggest a Feature
        </h2>
      </div>
      <p className="mt-1 text-xs text-[#475569]">
        Tell us which city we should launch next or what features you want on VibeMate.
      </p>

      {doneMsg && (
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-[#E6F7F5] px-3.5 py-2.5 text-xs font-semibold text-[#0D9488]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{doneMsg}</span>
        </div>
      )}
      {error && (
        <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
        <div>
          <div className="flex flex-wrap gap-1.5 pb-2">
            {SUGGESTED_CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCity(c)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  city === c
                    ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                    : "border-[#0F172A]/12 bg-[#F7F8FA] text-[#475569]"
                }`}
              >
                + {c}
              </button>
            ))}
          </div>
          <input
            type="text"
            aria-label="Which city should we add?"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Which city should we add? (e.g. Pune, Kolkata, Surat)"
            className="w-full rounded-2xl border border-[#0F172A]/12 bg-[#F7F8FA] px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            aria-label="Feature or improvement suggestion"
            value={suggestion}
            onChange={(e) => setSuggestion(e.target.value)}
            placeholder="What else can we improve or add?"
            className="flex-1 rounded-2xl border border-[#0F172A]/12 bg-[#F7F8FA] px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-[#4F46E5] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#4338CA] disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {loading ? "Sending..." : "Send Feedback"}
          </button>
        </div>
      </form>
    </section>
  );
}
