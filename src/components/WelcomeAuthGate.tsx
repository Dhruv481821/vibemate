"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Smartphone, KeyRound, Lock } from "lucide-react";
import { VibeMateLogo } from "./VibeMateLogo";

interface WelcomeAuthGateProps {
  onSuccess: (user: { name: string; phone: string; role: string }) => void;
}

export function WelcomeAuthGate({ onSuccess }: WelcomeAuthGateProps) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [otp, setOtp] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPhoneOtp, setShowPhoneOtp] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const authErr = params.get("auth_error");
      if (authErr) setError(authErr);
    } catch {
      // ignore
    }
  }, []);

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send-otp", phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      setInfo(data.message || "OTP sent.");
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify-otp",
          phone,
          otp,
          name,
          dob,
          role: "GUEST",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      onSuccess({ name, phone: `+91 ${phone}`, role: "GUEST" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error verifying OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8FA] px-4 py-8">
      <div className="w-full max-w-md rounded-[2rem] border border-[#0F172A]/10 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <VibeMateLogo size="md" showTagline />
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F7F5] px-2.5 py-1 text-[11px] font-semibold text-[#0D9488]">
            <Lock className="h-3 w-3" />
            18+ Gate
          </span>
        </div>

        <h1 className="mt-5 font-serif text-xl font-bold text-[#0F172A]">
          {step === "phone" ? "Sign in to enter VibeMate" : "Verify your mobile OTP"}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[#475569]">
          100% Platonic Companionship • ID-Verified Members • Public Meetups Only
        </p>

        {error && (
          <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        )}
        {info && (
          <p className="mt-3 rounded-xl bg-[#EEF2FF] px-3 py-2 text-xs font-medium text-[#4F46E5]">
            {info}
          </p>
        )}

        {/* Continue with Google (1-Tap Persistent Login) */}
        <div className="mt-4">
          <a
            href="/api/auth/google"
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-[#0F172A]/15 bg-white py-3 text-xs font-semibold text-[#0F172A] shadow-2xs transition hover:bg-[#F7F8FA]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.14H1.02v3.14C3.04 21.15 7.21 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.03 14.01c-.25-.73-.39-1.51-.39-2.31s.14-1.58.39-2.31V6.25H1.02C.37 7.55 0 9.01 0 10.7s.37 3.15 1.02 4.45l4.01-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.85 1.02 6.85l4.01 3.14c.98-2.95 3.73-5.24 6.97-5.24Z"
              />
            </svg>
            Continue with Google
          </a>

          <button
            type="button"
            onClick={() => setShowPhoneOtp((v) => !v)}
            className="my-4 flex w-full items-center gap-3 text-[11px] font-medium text-[#475569] hover:text-[#0F172A]"
          >
            <span className="h-px flex-1 bg-[#0F172A]/10" />
            <span>{showPhoneOtp ? "Hide Mobile OTP" : "Or sign in with Mobile OTP"}</span>
            <span className="h-px flex-1 bg-[#0F172A]/10" />
          </button>
        </div>

        {showPhoneOtp && (step === "phone" ? (
          <form onSubmit={sendOtp} className="mt-4 space-y-3">
            <div>
              <label htmlFor="gate-name" className="text-xs font-semibold text-[#0F172A]">
                Full Name
              </label>
              <input
                id="gate-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 bg-[#F7F8FA] px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
              />
            </div>

            <div>
              <label htmlFor="gate-phone" className="text-xs font-semibold text-[#0F172A]">
                Mobile Number (+91)
              </label>
              <div className="mt-1 flex items-center rounded-2xl border border-[#0F172A]/15 bg-[#F7F8FA] px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-[#4F46E5]">
                <Smartphone className="mr-2 h-4 w-4 text-[#4F46E5]" />
                <input
                  id="gate-phone"
                  type="tel"
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full bg-transparent text-xs outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="gate-dob" className="text-xs font-semibold text-[#0F172A]">
                Date of Birth (18+ Mandatory)
              </label>
              <input
                id="gate-dob"
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 bg-[#F7F8FA] px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2 rounded-2xl bg-[#EEF2FF]/70 p-2.5 text-[11px] text-[#334155]">
              <input
                type="checkbox"
                required
                checked={ageConfirmed}
                onChange={(e) => setAgeConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#4F46E5]"
              />
              <span>
                <strong>18+ Age Consent:</strong> I confirm I am 18 years or older.
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2 rounded-2xl bg-[#EEF2FF]/70 p-2.5 text-[11px] text-[#334155]">
              <input
                type="checkbox"
                required
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#4F46E5]"
              />
              <span>
                I agree to the{" "}
                <Link href="/legal#terms" className="font-semibold text-[#4F46E5] underline">
                  Terms
                </Link>{" "}
                &amp;{" "}
                <Link href="/legal#privacy" className="font-semibold text-[#4F46E5] underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <button
              type="submit"
              disabled={loading || !ageConfirmed || !consentAccepted}
              className="w-full rounded-2xl bg-[#4F46E5] py-3.5 text-xs font-semibold text-white shadow-md shadow-[#4F46E5]/25 disabled:opacity-50"
            >
              {loading ? "Sending OTP..." : "Send OTP & Continue"}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="mt-4 space-y-3">
            <div className="flex items-center rounded-2xl border border-[#0F172A]/15 bg-[#F7F8FA] px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-[#4F46E5]">
              <KeyRound className="mr-2 h-4 w-4 text-[#4F46E5]" />
              <input
                type="text"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit OTP"
                className="w-full bg-transparent font-mono text-sm tracking-widest outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep("phone")}
                className="rounded-2xl border border-[#0F172A]/15 px-4 py-3 text-xs font-semibold text-[#0F172A]"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-2xl bg-[#0D9488] py-3 text-xs font-semibold text-white shadow-md"
              >
                {loading ? "Verifying..." : "Verify & Open VibeMate"}
              </button>
            </div>
          </form>
        ))}

        <div className="mt-5 flex items-center justify-center gap-2 border-t border-[#0F172A]/8 pt-3 text-[11px] text-[#475569]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" />
          <span>Public places only • Escrow protected</span>
        </div>
      </div>
    </div>
  );
}
