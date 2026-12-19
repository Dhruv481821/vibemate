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

  if (isAdmin === false) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] px-4">
        <div className="w-full max-w-sm rounded-3xl border border-[#0F172A]/8 bg-white p-6 shadow-sm">
          <VibeMateLogo size="sm" />
          <h1 className="mt-4 text-lg font-bold text-[#0F172A]">
            Admin & Safety Ops Login
          </h1>
          <p className="mt-1 text-xs text-[#475569]">
            Protected route. Enter your Admin passcode (demo:{" "}
            <code className="rounded bg-[#EEF1F6] px-1.5 py-0.5 font-semibold">
              vibemate-admin-2026
            </code>
            ).
          </p>
          {loginError && (
            <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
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
              className="w-full rounded-2xl border border-[#0F172A]/10 px-3.5 py-2.5 text-xs outline-none focus:border-[#4F46E5]"
            />
            <button
              type="submit"
              className="w-full rounded-2xl bg-[#0F172A] py-3 text-xs font-semibold text-white"
            >
              Unlock Admin Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] px-4 py-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/10 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              App
            </Link>
            <VibeMateLogo size="sm" />
            <span className="rounded-full bg-[#0F172A] px-2.5 py-1 text-[11px] font-semibold text-white">
              Admin & Safety Ops
            </span>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#0F172A]/8 bg-white p-4">
            <p className="text-[11px] font-medium text-[#475569]">Pending KYC</p>
            <p className="mt-1 text-2xl font-bold text-[#4F46E5]">{pendingKycCount}</p>
          </div>
          <div className="rounded-2xl border border-[#0F172A]/8 bg-white p-4">
            <p className="text-[11px] font-medium text-[#475569]">Active SOS</p>
            <p className="mt-1 text-2xl font-bold text-red-600">{activeSosCount}</p>
          </div>
          <div className="rounded-2xl border border-[#0F172A]/8 bg-white p-4">
            <p className="text-[11px] font-medium text-[#475569]">Escrow Pool</p>
            <p className="mt-1 text-2xl font-bold text-[#0D9488]">
              {formatINR(totalEscrow)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#0F172A]/8 bg-white p-4">
            <p className="text-[11px] font-medium text-[#475569]">Platform Share (20%)</p>
            <p className="mt-1 text-2xl font-bold text-[#0F172A]">
              {formatINR(Math.round(totalEscrow * 0.2))}
            </p>
          </div>
        </div>

        {/* Live SOS Monitor */}
        <section className="rounded-3xl border border-[#0F172A]/8 bg-white p-5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-red-600" />
            <h2 className="text-sm font-bold text-[#0F172A]">Live SOS Safety Monitor</h2>
          </div>
          <div className="mt-3 space-y-2.5">
            {sosAlerts.map((sos) => (
              <div
                key={sos.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                  sos.status === "ACTIVE"
                    ? "border-red-300 bg-red-50/70"
                    : "border-[#0F172A]/8 bg-[#F7F8FA]"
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
                          : "bg-[#E6F7F5] text-[#0D9488]"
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
            ))}
          </div>
        </section>

        {/* KYC Verification Queue */}
        <section className="rounded-3xl border border-[#0F172A]/8 bg-white p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#4F46E5]" />
            <h2 className="text-sm font-bold text-[#0F172A]">
              18+ KYC & Companion Approval Queue
            </h2>
          </div>
          <div className="mt-3 space-y-2.5">
            {kycQueue.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0F172A]/8 p-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#0F172A]">
                      {item.userName}
                    </span>
                    <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-semibold text-[#4F46E5]">
                      {item.role}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        item.status === "VERIFIED"
                          ? "bg-[#E6F7F5] text-[#0D9488]"
                          : item.status === "REJECTED"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#475569]">
                    {item.idType} (•••• {item.idLastFour}) • {item.city} • {item.submittedAt}
                  </p>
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
            ))}
          </div>
        </section>

        {/* Strike & Ban Moderation */}
        <section className="rounded-3xl border border-[#0F172A]/8 bg-white p-5">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-[#4F46E5]" />
            <h2 className="text-sm font-bold text-[#0F172A]">
              3-Strike & Zero-Tolerance Moderation
            </h2>
          </div>
          <div className="mt-3 space-y-2.5">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0F172A]/8 p-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#0F172A]">{u.name}</span>
                    <span className="text-[11px] text-[#475569]">{u.phone}</span>
                    {u.isBanned && (
                      <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        PERMANENTLY BANNED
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
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"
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
            ))}
          </div>
        </section>
        {/* Integration & Database Health */}
        <section className="rounded-3xl border border-[#0F172A]/8 bg-white p-5">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Production Infrastructure & API Keys Status
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {services.map((svc) => (
              <div
                key={svc.name}
                className="flex items-center justify-between rounded-2xl bg-[#F7F8FA] px-3.5 py-2.5 text-xs"
              >
                <span className="font-semibold text-[#0F172A]">{svc.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    svc.configured
                      ? "bg-[#E6F7F5] text-[#0D9488]"
                      : "bg-[#EEF2FF] text-[#4F46E5]"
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
  );
}
