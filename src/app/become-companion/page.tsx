"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { VibeMateLogo } from "@/components/VibeMateLogo";

export default function BecomeCompanionPage() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [area, setArea] = useState("");
  const [hourlyRate, setHourlyRate] = useState("899");
  const [idLastFour, setIdLastFour] = useState("");
  const [selfieFileName, setSelfieFileName] = useState("");
  const [fileError, setFileError] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFileError("Only JPG, PNG, or WebP images are allowed.");
      setSelfieFileName("");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFileError("Image must be under 2 MB.");
      setSelfieFileName("");
      return;
    }
    setSelfieFileName(file.name);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/kyc", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userName: name,
        role: "COMPANION",
        idType: "DIGILOCKER",
        idLastFour: idLastFour || "1234",
        city,
      }),
    });
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] px-4 py-6">
      <div className="mx-auto max-w-xl">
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

        <div className="mt-6 rounded-3xl border border-[#0F172A]/8 bg-white p-6 shadow-xs">
          {submitted ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E6F7F5] text-[#0D9488]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 className="mt-4 text-xl font-bold text-[#0F172A]">
                Application Sent to Verification Queue
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                Your DigiLocker KYC & profile are now visible in the{" "}
                <Link href="/admin" className="font-semibold text-[#4F46E5] underline">
                  Admin KYC Queue
                </Link>
                . Once approved, you’ll earn 80% per verified meetup.
              </p>
            </div>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-semibold text-[#4F46E5]">
                <Sparkles className="h-3.5 w-3.5" />
                Earn 80% Payout • 100% Platonic & Safe
              </span>
              <h1 className="mt-3 text-2xl font-bold text-[#0F172A]">
                Apply as a Verified Companion
              </h1>
              <p className="mt-1 text-xs text-[#475569]">
                Apply to join VibeMate’s platonic companionship network. 18+ KYC & public-place meetups mandatory.
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-[#0F172A]">Full Name</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Siddharth Rao"
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/10 px-3.5 py-2.5 text-xs outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#0F172A]">City</label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/10 px-3.5 py-2.5 text-xs outline-none focus:border-[#4F46E5]"
                    >
                      <option>Bengaluru</option>
                      <option>Mumbai</option>
                      <option>Delhi NCR</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-[#0F172A]">Locality / Area</label>
                    <input
                      required
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="e.g. Indiranagar"
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/10 px-3.5 py-2.5 text-xs outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#0F172A]">
                      Hourly Rate (₹)
                    </label>
                    <input
                      type="number"
                      min={499}
                      max={5000}
                      required
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/10 px-3.5 py-2.5 text-xs outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#0F172A]">
                    Aadhaar / DigiLocker Last 4 Digits
                  </label>
                  <input
                    required
                    maxLength={4}
                    value={idLastFour}
                    onChange={(e) => setIdLastFour(e.target.value)}
                    placeholder="e.g. 7821"
                    className="mt-1 w-full rounded-2xl border border-[#0F172A]/10 px-3.5 py-2.5 font-mono text-xs outline-none focus:border-[#4F46E5]"
                  />
                </div>

                <div>
                  <label htmlFor="selfie-upload" className="text-xs font-semibold text-[#0F172A]">
                    Original Selfie / Profile Photo (JPG, PNG, WebP • Max 2 MB)
                  </label>
                  <input
                    id="selfie-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="mt-1 block w-full rounded-2xl border border-[#0F172A]/15 bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F172A] file:mr-3 file:rounded-xl file:border-0 file:bg-[#4F46E5] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                  />
                  {fileError && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">{fileError}</p>
                  )}
                  {selfieFileName && !fileError && (
                    <p className="mt-1 text-[11px] font-medium text-[#0D9488]">
                      Verified image ready: {selfieFileName}
                    </p>
                  )}
                </div>

                <label className="flex cursor-pointer items-start gap-2 rounded-2xl bg-[#E6F7F5] p-3 text-xs text-[#0F172A]">
                  <input
                    type="checkbox"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#0D9488]"
                  />
                  <span>
                    I confirm I am 18+, will upload only original uncopyrighted photos of myself, consent to DigiLocker KYC processing, and agree to the{" "}
                    <Link href="/legal#terms" className="font-semibold text-[#4F46E5] underline">
                      Contractor Terms
                    </Link>{" "}
                    &{" "}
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
                      setArea("");
                      setHourlyRate("899");
                      setIdLastFour("");
                      setConsentChecked(false);
                    }}
                    className="rounded-2xl border border-[#0F172A]/15 bg-white px-4 py-3.5 text-xs font-semibold text-[#0F172A]"
                  >
                    Clear
                  </button>
                  <button
                    type="submit"
                    disabled={!consentChecked}
                    className="flex-1 rounded-2xl bg-[#4F46E5] py-3.5 text-xs font-semibold text-white shadow-md shadow-[#4F46E5]/25 disabled:opacity-50"
                  >
                    Submit Application & KYC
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
