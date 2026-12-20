"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BellOff,
  EyeOff,
  FileText,
  Trash2,
} from "lucide-react";
import { VibeMateLogo } from "@/components/VibeMateLogo";
import { PLATFORM_RULES } from "@/data/companions";

export default function SettingsPage() {
  const [privacyMode, setPrivacyMode] = useState(false);
  const [discreetNotifications, setDiscreetNotifications] = useState(true);
  const [deletionMsg, setDeletionMsg] = useState<string | null>(null);

  const handleDeleteData = async () => {
    const res = await fetch("/api/account/delete", { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      setDeletionMsg(`${data.message} Receipt: ${data.deletionId}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] px-4 py-6">
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to App
          </Link>
          <VibeMateLogo size="sm" />
        </div>

        <h1 className="text-xl font-bold text-[#0F172A]">Settings &amp; Safety</h1>

        {/* Privacy & Hygiene Controls */}
        <div className="space-y-2.5 rounded-3xl border border-[#0F172A]/8 bg-white p-4 shadow-xs">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#475569]">
            Privacy &amp; Hygiene Controls
          </h2>

          <div className="flex items-center justify-between py-1.5">
            <div className="flex items-center gap-3">
              <EyeOff className="h-4 w-4 text-[#4F46E5]" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">
                  Discreet Blur Mode
                </p>
                <p className="text-[11px] text-[#475569]">
                  Blur companion photos &amp; full names in public
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPrivacyMode((p) => !p)}
              aria-label="Toggle discreet blur mode"
              className={`relative h-6 w-11 rounded-full transition-colors ${
                privacyMode ? "bg-[#0D9488]" : "bg-[#D6D3D1]"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  privacyMode ? "left-5.5" : "left-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-[#0F172A]/8 pt-3">
            <div className="flex items-center gap-3">
              <BellOff className="h-4 w-4 text-[#4F46E5]" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">
                  Discreet Lock-Screen Alerts
                </p>
                <p className="text-[11px] text-[#475569]">
                  Hide names &amp; meetup details from notifications
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDiscreetNotifications((d) => !d)}
              aria-label="Toggle discreet notifications"
              className={`relative h-6 w-11 rounded-full transition-colors ${
                discreetNotifications ? "bg-[#0D9488]" : "bg-[#D6D3D1]"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  discreetNotifications ? "left-5.5" : "left-0.5"
                }`}
              />
            </button>
          </div>
        </div>

        {/* DPDP Data Deletion Card */}
        <div className="rounded-3xl border border-red-200 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                Delete My Data &amp; Account (DPDP Act)
              </p>
              <p className="mt-0.5 text-[11px] text-[#475569]">
                Permanently erase your active session and stored personal records.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDeleteData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete My Data
            </button>
          </div>
          {deletionMsg && (
            <p className="mt-2.5 rounded-xl bg-[#E6F7F5] px-3 py-2 text-xs font-medium text-[#0D9488]">
              {deletionMsg}
            </p>
          )}
        </div>

        {/* VibeMate Community & Safety Rules */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#4F46E5]" />
            <h2 className="text-sm font-bold text-[#0F172A]">
              VibeMate Community &amp; Safety Rules
            </h2>
          </div>
          <div className="space-y-2">
            {PLATFORM_RULES.map((rule) => (
              <div
                key={rule.title}
                className="rounded-2xl border border-[#0F172A]/8 bg-white p-3.5"
              >
                <p className="text-xs font-bold text-[#0F172A]">{rule.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  {rule.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
