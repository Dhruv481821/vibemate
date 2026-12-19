"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Scale, Lock, FileCheck2 } from "lucide-react";
import { VibeMateLogo } from "@/components/VibeMateLogo";

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-[#F7F8FA] px-4 py-6">
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/10 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to App
          </Link>
          <VibeMateLogo size="sm" />
        </div>

        <div className="rounded-3xl border border-[#0F172A]/8 bg-white p-6 shadow-xs space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-semibold text-[#4F46E5]">
              <Scale className="h-3.5 w-3.5" />
              India Compliance & DPDP Act Framework
            </span>
            <h1 className="mt-3 text-2xl font-bold text-[#0F172A]">
              Legal, Safety & Escrow Terms
            </h1>
          </div>

          <div className="space-y-4 text-xs leading-relaxed text-[#334155]">
            <section className="rounded-2xl bg-[#F7F8FA] p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
                1. Terms of Service — Strict Platonic Positioning
              </h2>
              <p className="mt-1.5">
                VibeMate is a strictly platonic social companionship marketplace for public meetups (cafes, cinemas, malls, cultural events, and city walks). Escorting, sexual solicitation, or private-room bookings are strictly prohibited and result in immediate permanent termination and legal reporting where applicable.
              </p>
            </section>

            <section className="rounded-2xl bg-[#F7F8FA] p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Lock className="h-4 w-4 text-[#4F46E5]" />
                2. Data Privacy (DPDP Act, India)
              </h2>
              <p className="mt-1.5">
                Government ID numbers and live selfie verification artifacts are encrypted in transit and at rest. Only masked verification status and the last 4 digits are retained for auditability. Phone numbers and external handles are masked in-app.
              </p>
            </section>

            <section className="rounded-2xl bg-[#F7F8FA] p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <FileCheck2 className="h-4 w-4 text-[#4F46E5]" />
                3. Companion Contractor & 80/20 Escrow Policy
              </h2>
              <p className="mt-1.5">
                Companions operate as independent contractors. VibeMate holds booking funds in escrow until OTP Check-In and Check-Out complete with no active dispute for 24 hours, then releases 80% of the companion fee (minus applicable TDS/GST) to the verified UPI/Bank account.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
