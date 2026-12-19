"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";

const STORAGE_KEY = "vibemate_cookie_consent";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) setVisible(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const saveChoice = (choice: "essential" | "all") => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ choice, savedAt: new Date().toISOString() })
      );
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-20 left-1/2 z-40 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-3xl border border-[#0F172A]/15 bg-white p-4 shadow-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-[#4F46E5]" />
          <div className="text-xs leading-relaxed text-[#334155]">
            <p className="font-bold text-[#0F172A]">Cookie & Privacy Preferences</p>
            <p className="mt-0.5">
              We use essential session cookies for 18+ login & security. Zero third-party ad trackers.{" "}
              <Link href="/legal#cookies" className="font-semibold text-[#4F46E5] underline">
                Read Cookies Policy
              </Link>
              .
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => saveChoice("essential")}
          aria-label="Dismiss cookie banner"
          className="rounded-full p-1 text-[#475569] hover:bg-[#EEF1F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => saveChoice("essential")}
          className="rounded-xl border border-[#0F172A]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F7F8FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => saveChoice("all")}
          className="rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4338CA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
        >
          Accept & Continue
        </button>
      </div>
    </div>
  );
}
