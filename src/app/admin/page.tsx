"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  Ban,
  CheckCircle2,
  XCircle,
  Wallet,
  AlertTriangle,
  Sparkles,
  Activity,
  Server,
} from "lucide-react";
import { VibeMateLogo } from "@/components/VibeMateLogo";
import type { KycRecord, SosRecord, UserModerationRecord } from "@/lib/store";
import type { BookingItem } from "@/data/companions";
import { formatINR } from "@/lib/utils";

export default function AdminDashboardPage() {
  const [kycQueue, setKycQueue] = useState<KycRecord[]>([]);
  const [sosAlerts, setSosAlerts] = useState<SosRecord[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [users, setUsers] = useState<UserModerationRecord[]>([]);
  const [services, setServices] = useState<{ name: string; configured: boolean }[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState("");
  const [dailyBookings, setDailyBookings] = useState(30);
  const [avgBookingValue, setAvgBookingValue] = useState(2000);
  const [vibePassUsers, setVibePassUsers] = useState(250);
  const [boostedCompanions, setBoostedCompanions] = useState(25);

  const loadAll = async () => {
    const authRes = await fetch("/api/auth").then((r) => r.json());
    if (authRes?.session?.role !== "ADMIN") {
      setIsAdmin(false);
      return;
    }
    setIsAdmin(true);
    const [k, s, b, u, h] = await Promise.all([
      fetch("/api/kyc").then((r) => r.json()),
      fetch("/api/sos").then((r) => r.json()),
      fetch("/api/bookings").then((r) => r.json()),
      fetch("/api/admin/moderation").then((r) => r.json()),
      fetch("/api/health").then((r) => r.json()),
    ]);
    setKycQueue(k.kycQueue ?? []);
    setSosAlerts(s.sosAlerts ?? []);
    setBookings(b.bookings ?? []);
    setUsers(u.users ?? []);
    setServices(h.services ?? []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoginError(data.error || "Invalid passcode");
      return;
    }
    loadAll();
  };

  const handleKyc = async (id: string, status: "VERIFIED" | "REJECTED") => {
    await fetch("/api/kyc", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    loadAll();
  };

  const handleResolveSos = async (id: string) => {
    await fetch("/api/sos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadAll();
  };

  const handleModeration = async (
    userId: string,
    action: "strike" | "ban" | "unban"
  ) => {
    await fetch("/api/admin/moderation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action }),
    });
    loadAll();
  };

  const pendingKycCount = kycQueue.filter((k) => k.status === "UNDER_REVIEW").length;
  const activeSosCount = sosAlerts.filter((s) => s.status === "ACTIVE").length;
  const totalEscrow = bookings.reduce((acc, b) => acc + b.totalAmount, 0);

  const netPerBooking = Math.round(avgBookingValue * 0.28 - 30);
  const monthlyBookingProfit = dailyBookings * 30 * Math.max(0, netPerBooking);
  const monthlySubscriptionProfit =
    vibePassUsers * 399 + boostedCompanions * 799;
  const totalMonthlyProfit = monthlyBookingProfit + monthlySubscriptionProfit;

  const glassCard =
    "rounded-3xl border border-[#0F172A]/10 bg-white/75 p-5 shadow-[0_8px_32px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-white/12 dark:bg-white/[0.04] dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)]";

  if (isAdmin === false) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F8FA] px-4 dark:bg-black">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#4F46E5]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#0D9488]/20 blur-3xl" />

        <div className={`relative z-10 w-full max-w-sm ${glassCard}`}>
          <VibeMateLogo size="sm" />
          <h1 className="mt-4 text-lg font-bold text-[#0F172A]">
            Head Admin Glass Console
          </h1>
          <p className="mt-1 text-xs text-[#475569]">
            Protected route. Sign in with Head Admin Google account or enter passcode.
          </p>
          {loginError && (
            <p className="mt-3 rounded-xl bg-red-500/15 px-3 py-2 text-xs font-medium text-red-500">
              {loginError}
            </p>
          )}
          <form onSubmit={handleAdminLogin} className="mt-4 space-y-3">
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Admin Passcode"
              className="w-full rounded-2xl border border-[#0F172A]/15 bg-white/60 px-3.5 py-2.5 text-xs outline-none backdrop-blur-md focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-black/40"
            />
            <button
              type="submit"
              className="w-full rounded-2xl bg-[#4F46E5] py-3 text-xs font-semibold text-white shadow-md shadow-[#4F46E5]/25 hover:bg-[#4338CA]"
            >
              Unlock Admin Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#F7F8FA] px-3 py-6 dark:bg-black md:px-6 lg:px-12">
      {/* Subtle Ambient Glassmorphism Glows */}
      <div className="pointer-events-none fixed -left-32 top-10 h-96 w-96 rounded-full bg-[#4F46E5]/15 blur-[120px]" />
      <div className="pointer-events-none fixed -right-32 bottom-10 h-96 w-96 rounded-full bg-[#0D9488]/15 blur-[120px]" />

      <div className="relative z-10 w-full space-y-6">
        {/* Glass Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#0F172A]/10 bg-white/70 px-5 py-3.5 backdrop-blur-2xl dark:border-white/12 dark:bg-white/[0.04]">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/15 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#0F172A] backdrop-blur-md dark:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              App
            </Link>
            <VibeMateLogo size="sm" />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4F46E5]/30 bg-[#4F46E5]/15 px-3 py-1 text-[11px] font-bold text-[#4F46E5] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            Head Admin • Command Center
          </span>
        </header>

        {/* Glass KPI Grid */}
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <div className={glassCard}>
            <p className="text-[11px] font-medium text-[#475569]">Pending KYC</p>
            <p className="mt-1.5 text-2xl font-bold text-[#4F46E5]">{pendingKycCount}</p>
          </div>
          <div className={glassCard}>
            <p className="text-[11px] font-medium text-[#475569]">Active SOS</p>
            <p className="mt-1.5 text-2xl font-bold text-red-500">{activeSosCount}</p>
          </div>
          <div className={glassCard}>
            <p className="text-[11px] font-medium text-[#475569]">Escrow Pool</p>
            <p className="mt-1.5 text-2xl font-bold text-[#0D9488]">
              {formatINR(totalEscrow)}
            </p>
          </div>
          <div className={glassCard}>
            <p className="text-[11px] font-medium text-[#475569]">Platform Share (20%)</p>
            <p className="mt-1.5 text-2xl font-bold text-[#0F172A]">
              {formatINR(Math.round(totalEscrow * 0.2))}
            </p>
          </div>
        </div>

        {/* Two-Column Glass Grid for SOS & KYC */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Live SOS Monitor */}
          <section className={glassCard}>
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-500" />
              <h2 className="text-sm font-bold text-[#0F172A]">Live SOS Safety Monitor</h2>
            </div>
            <div className="mt-3 space-y-2.5">
              {sosAlerts.length === 0 ? (
                <p className="text-xs text-[#475569]">No active or past SOS alerts.</p>
              ) : (
                sosAlerts.map((sos) => (
                  <div
                    key={sos.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 backdrop-blur-md ${
                      sos.status === "ACTIVE"
                        ? "border-red-500/40 bg-red-500/10"
                        : "border-[#0F172A]/10 bg-white/50 dark:border-white/10 dark:bg-white/[0.03]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#0F172A]">
                          {sos.id} • {sos.userName}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            sos.status === "ACTIVE"
                              ? "bg-red-600 text-white"
                              : "bg-[#0D9488]/20 text-[#0D9488]"
                          }`}
                        >
                          {sos.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#475569]">
                        {sos.spot} • GPS: {sos.coords} • {sos.createdAt}
                      </p>
                    </div>
                    {sos.status === "ACTIVE" && (
                      <button
                        type="button"
                        onClick={() => handleResolveSos(sos.id)}
                        className="rounded-xl bg-[#0D9488] px-3.5 py-2 text-xs font-semibold text-white"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          {/* KYC Verification Queue */}
          <section className={glassCard}>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#4F46E5]" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                18+ KYC &amp; Companion Queue
              </h2>
            </div>
            <div className="mt-3 space-y-2.5">
              {kycQueue.length === 0 ? (
                <p className="text-xs text-[#475569]">No pending KYC verifications.</p>
              ) : (
                kycQueue.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0F172A]/10 bg-white/50 p-3.5 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#0F172A]">
                          {item.userName}
                        </span>
                        <span className="rounded-full bg-[#4F46E5]/15 px-2 py-0.5 text-[10px] font-semibold text-[#4F46E5]">
                          {item.role}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            item.status === "VERIFIED"
                              ? "bg-[#0D9488]/20 text-[#0D9488]"
                              : item.status === "REJECTED"
                              ? "bg-red-500/20 text-red-500"
                              : "bg-amber-500/20 text-amber-500"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#475569]">
                        {item.idType} (•••• {item.idLastFour}) • {item.city} • {item.submittedAt}
                      </p>
                      {(item.idDocUrl || item.selfieUrl) && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-3">
                          {item.selfieUrl && (
                            <div className="flex items-center gap-2 rounded-xl border border-[#0F172A]/10 bg-white/60 p-1.5 dark:border-white/10 dark:bg-white/5">
                              <img
                                src={item.selfieUrl}
                                alt={`${item.userName} live selfie`}
                                className="h-12 w-12 rounded-lg object-cover"
                              />
                              <span className="pr-1.5 text-[10px] font-semibold text-[#475569]">
                                Live Selfie
                              </span>
                            </div>
                          )}
                          {item.idDocUrl && (
                            <div className="flex items-center gap-2 rounded-xl border border-[#0F172A]/10 bg-white/60 p-1.5 dark:border-white/10 dark:bg-white/5">
                              <img
                                src={item.idDocUrl}
                                alt={`${item.userName} Govt ID`}
                                className="h-12 w-16 rounded-lg object-cover"
                              />
                              <span className="pr-1.5 text-[10px] font-semibold text-[#475569]">
                                {item.idType} Proof
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {item.status === "UNDER_REVIEW" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleKyc(item.id, "VERIFIED")}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#0D9488] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleKyc(item.id, "REJECTED")}
                          className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Live Revenue & Profit Calculator (Glassmorphism) */}
        <section className={glassCard}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Activity className="h-4 w-4 text-[#4F46E5]" />
                Live Revenue &amp; Profit Calculator
              </h2>
              <p className="text-xs text-[#475569]">
                20% commission + 10% safety fee (after ~2% PG &amp; ₹30 KYC/SMS cost) + subscriptions
              </p>
            </div>
            <div className="rounded-2xl bg-[#0D9488] px-4 py-2 text-right text-white shadow-sm">
              <p className="text-[10px] font-medium uppercase tracking-wider opacity-90">
                Est. Monthly Net Profit
              </p>
              <p className="text-lg font-bold">{formatINR(totalMonthlyProfit)}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block text-xs">
              <span className="flex justify-between font-semibold text-[#0F172A]">
                <span>Bookings / Day</span>
                <span className="text-[#4F46E5]">{dailyBookings}</span>
              </span>
              <input
                type="range"
                min={5}
                max={200}
                value={dailyBookings}
                onChange={(e) => setDailyBookings(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#4F46E5]"
              />
            </label>
            <label className="block text-xs">
              <span className="flex justify-between font-semibold text-[#0F172A]">
                <span>Avg Booking</span>
                <span className="text-[#4F46E5]">{formatINR(avgBookingValue)}</span>
              </span>
              <input
                type="range"
                min={800}
                max={6000}
                step={100}
                value={avgBookingValue}
                onChange={(e) => setAvgBookingValue(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#4F46E5]"
              />
            </label>
            <label className="block text-xs">
              <span className="flex justify-between font-semibold text-[#0F172A]">
                <span>VibePass (₹399/mo)</span>
                <span className="text-[#4F46E5]">{vibePassUsers}</span>
              </span>
              <input
                type="range"
                min={0}
                max={2000}
                step={25}
                value={vibePassUsers}
                onChange={(e) => setVibePassUsers(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#4F46E5]"
              />
            </label>
            <label className="block text-xs">
              <span className="flex justify-between font-semibold text-[#0F172A]">
                <span>Boosted (₹799/mo)</span>
                <span className="text-[#4F46E5]">{boostedCompanions}</span>
              </span>
              <input
                type="range"
                min={0}
                max={300}
                step={5}
                value={boostedCompanions}
                onChange={(e) => setBoostedCompanions(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#4F46E5]"
              />
            </label>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-[#0F172A]/10 bg-white/50 p-3 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-[11px] text-[#475569]">Profit / Booking</p>
              <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                {formatINR(netPerBooking)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#0F172A]/10 bg-white/50 p-3 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-[11px] text-[#475569]">Subscriptions / Mo</p>
              <p className="mt-0.5 text-sm font-bold text-[#4F46E5]">
                {formatINR(monthlySubscriptionProfit)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#0F172A]/10 bg-white/50 p-3 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-[11px] text-[#475569]">Annual Run Rate</p>
              <p className="mt-0.5 text-sm font-bold text-[#0D9488]">
                {formatINR(totalMonthlyProfit * 12)}
              </p>
            </div>
          </div>
        </section>

        {/* Bottom Grid: Moderation & Infrastructure */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <section className={glassCard}>
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-[#4F46E5]" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                3-Strike &amp; Zero-Tolerance Moderation
              </h2>
            </div>
            <div className="mt-3 space-y-2.5">
              {users.length === 0 ? (
                <p className="text-xs text-[#475569]">No flagged users yet.</p>
              ) : (
                users.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0F172A]/10 bg-white/50 p-3.5 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#0F172A]">{u.name}</span>
                        <span className="text-[11px] text-[#475569]">{u.phone}</span>
                        {u.isBanned && (
                          <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            BANNED
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#475569]">
                        Role: {u.role} • Strikes: <strong>{u.strikes}/3</strong>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {!u.isBanned ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleModeration(u.id, "strike")}
                            className="inline-flex items-center gap-1 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-500"
                          >
                            <AlertTriangle className="h-3.5 w-3.5" />
                            +1 Strike
                          </button>
                          <button
                            type="button"
                            onClick={() => handleModeration(u.id, "ban")}
                            className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Ban
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleModeration(u.id, "unban")}
                          className="rounded-xl border border-[#0F172A]/15 px-3 py-1.5 text-xs font-semibold text-[#0F172A]"
                        >
                          Reinstate
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className={glassCard}>
            <div className="flex items-center gap-2">
              <Server className="h-5 w-5 text-[#0D9488]" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                Production Infrastructure &amp; API Keys
              </h2>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {services.map((svc) => (
                <div
                  key={svc.name}
                  className="flex items-center justify-between rounded-2xl border border-[#0F172A]/10 bg-white/50 px-3.5 py-2.5 text-xs backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <span className="font-semibold text-[#0F172A]">{svc.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      svc.configured
                        ? "bg-[#0D9488]/20 text-[#0D9488]"
                        : "bg-[#4F46E5]/20 text-[#4F46E5]"
                    }`}
                  >
                    {svc.configured ? "LIVE" : "SANDBOX"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
