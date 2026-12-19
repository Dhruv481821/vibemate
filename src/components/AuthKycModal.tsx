"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { X, ShieldCheck, Smartphone, KeyRound, Camera } from "lucide-react";

interface AuthKycModalProps {
  onClose: () => void;
  onSuccess: (user: { name: string; phone: string; role: string }) => void;
}

export function AuthKycModal({ onClose, onSuccess }: AuthKycModalProps) {
  const [step, setStep] = useState<"phone" | "otp" | "kyc">("phone");
  const [phone, setPhone] = useState("9876543210");
  const [name, setName] = useState("Riya Sharma");
  const [dob, setDob] = useState("1999-05-14");
  const [otp, setOtp] = useState("123456");
  const [idType, setIdType] = useState<"DIGILOCKER" | "AADHAAR" | "PAN">("DIGILOCKER");
  const [idLastFour, setIdLastFour] = useState("4821");
  const [selfieChecked, setSelfieChecked] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send-otp", phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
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
      setStep("kyc");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error verifying OTP");
    } finally {
      setLoading(false);
    }
  };

  const submitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: name,
          phone: `+91 ${phone}`,
          role: "GUEST",
          idType,
          idLastFour,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "KYC submission failed");
      onSuccess({ name, phone: `+91 ${phone}`, role: "GUEST" });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting KYC");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-[2rem] bg-[#F7F8FA] p-6 shadow-2xl sm:rounded-[2rem]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#4F46E5]" />
            <h3 className="text-base font-bold text-[#0F172A]">
              {step === "phone" && "Sign In • 18+ Verification"}
              {step === "otp" && "Enter Mobile OTP"}
              {step === "kyc" && "Quick KYC & Selfie"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF1F6] text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {step === "phone" && (
          <form onSubmit={sendOtp} className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-[#0F172A]">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#0F172A]/10 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#4F46E5]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F172A]">
                Mobile Number (+91)
              </label>
              <div className="mt-1 flex items-center rounded-2xl border border-[#0F172A]/10 bg-white px-3.5 py-2.5">
                <Smartphone className="mr-2 h-4 w-4 text-[#4F46E5]" />
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-xs outline-none"
                />
              </div>
            </div>
            <div>
              <label htmlFor="auth-dob" className="text-xs font-semibold text-[#0F172A]">
                Date of Birth (18+ Mandatory)
              </label>
              <input
                id="auth-dob"
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 bg-white px-3.5 py-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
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
                I consent to minimal data collection (only last 4 ID digits & 18+ DOB) & agree to the{" "}
                <Link href="/legal#terms" className="font-semibold text-[#4F46E5] underline">
                  Terms
                </Link>{" "}
                &{" "}
                <Link href="/legal#privacy" className="font-semibold text-[#4F46E5] underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setName("");
                  setPhone("");
                  setAgeConfirmed(false);
                  setConsentAccepted(false);
                  setError("");
                }}
                className="rounded-2xl border border-[#0F172A]/15 bg-white px-4 py-3 text-xs font-semibold text-[#0F172A]"
              >
                Clear
              </button>
              <button
                type="submit"
                disabled={loading || !consentAccepted || !ageConfirmed}
                className="flex-1 rounded-2xl bg-[#4F46E5] py-3 text-xs font-semibold text-white shadow-md shadow-[#4F46E5]/25 disabled:opacity-50"
              >
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            </div>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={verifyOtp} className="mt-4 space-y-3">
            <p className="text-xs text-[#475569]">
              Sent 6-digit OTP to <strong>+91 {phone}</strong> (Demo OTP:{" "}
              <code className="rounded bg-[#EEF1F6] px-1.5 py-0.5 font-bold">123456</code>)
            </p>
            <div className="flex items-center rounded-2xl border border-[#0F172A]/10 bg-white px-3.5 py-2.5">
              <KeyRound className="mr-2 h-4 w-4 text-[#4F46E5]" />
              <input
                type="text"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full font-mono text-sm tracking-widest outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-[#4F46E5] py-3 text-xs font-semibold text-white"
            >
              {loading ? "Verifying..." : "Verify & Continue"}
            </button>
          </form>
        )}

        {step === "kyc" && (
          <form onSubmit={submitKyc} className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-[#0F172A]">ID Method</label>
              <select
                value={idType}
                onChange={(e) => setIdType(e.target.value as "DIGILOCKER" | "AADHAAR" | "PAN")}
                className="mt-1 w-full rounded-2xl border border-[#0F172A]/10 bg-white px-3.5 py-2.5 text-xs outline-none"
              >
                <option value="DIGILOCKER">DigiLocker Instant KYC</option>
                <option value="AADHAAR">Aadhaar Card</option>
                <option value="PAN">PAN Card</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F172A]">
                Last 4 Digits of ID
              </label>
              <input
                type="text"
                maxLength={4}
                required
                value={idLastFour}
                onChange={(e) => setIdLastFour(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#0F172A]/10 bg-white px-3.5 py-2.5 font-mono text-xs outline-none"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl bg-[#E6F7F5] p-3 text-xs text-[#0F172A]">
              <input
                type="checkbox"
                checked={selfieChecked}
                onChange={(e) => setSelfieChecked(e.target.checked)}
                className="h-4 w-4 accent-[#0D9488]"
              />
              <Camera className="h-4 w-4 text-[#0D9488]" />
              <span>Live Selfie Liveness Match Completed</span>
            </label>
            <button
              type="submit"
              disabled={loading || !selfieChecked}
              className="w-full rounded-2xl bg-[#0D9488] py-3 text-xs font-semibold text-white"
            >
              {loading ? "Submitting KYC..." : "Submit for Admin Approval"}
            </button>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}
