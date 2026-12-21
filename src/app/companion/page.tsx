"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Wallet,
  CalendarCheck2,
  CheckCircle2,
  XCircle,
  MapPin,
  Clock,
  ShieldCheck,
  Radio,
} from "lucide-react";
import { VibeMateLogo } from "@/components/VibeMateLogo";
import type { BookingItem, Companion } from "@/data/companions";
import { formatINR } from "@/lib/utils";

interface CompanionDashboardData {
  companion: Companion | null;
  companions: { id: string; name: string; city: string }[];
  bookings: BookingItem[];
  wallet: {
    releasedPayout: number;
    escrowPending: number;
    platformCommissionRate: number;
  };
  integrations: {
    smsOtp: boolean;
    kycProvider: boolean;
    escrowGateway: boolean;
  };
}

export default function CompanionDashboardPage() {
  const [data, setData] = useState<CompanionDashboardData | null>(null);
  const [companionId, setCompanionId] = useState("");
  const [boostActive, setBoostActive] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editHeadline, setEditHeadline] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editRate, setEditRate] = useState("299");
  const [editSpots, setEditSpots] = useState("");
  const [saveMsg, setSaveMsg] = useState("");

  const loadDashboard = async (id: string) => {
    const res = await fetch(`/api/companion?companionId=${id}`, { cache: "no-store" });
    const json = await res.json();
    setData(json);
    if (json?.companion) {
      setEditHeadline(json.companion.headline || "");
      setEditBio(json.companion.bio || "");
      setEditRate(String(json.companion.hourlyRate || 299));
      setEditSpots((json.companion.publicSpots || []).join(", "));
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.companion) return;
    setSaveMsg("");
    const res = await fetch("/api/companion", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companionId: data.companion.id,
        headline: editHeadline,
        bio: editBio,
        hourlyRate: Number(editRate),
        publicSpots: editSpots,
      }),
    });
    if (res.ok) {
      setSaveMsg("Profile updated!");
      setEditing(false);
      loadDashboard(companionId);
    }
  };

  useEffect(() => {
    fetch("/api/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!d?.session?.userId) {
          window.location.replace("/");
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadDashboard(companionId);
  }, [companionId]);

  const toggleAvailability = async () => {
    if (!data?.companion) return;
    await fetch("/api/companion", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companionId: data.companion.id,
        availableNow: !data.companion.availableNow,
      }),
    });
    loadDashboard(companionId);
  };

  const handleBookingAction = async (
    id: string,
    action: "accept" | "reject" | "complete"
  ) => {
    await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    loadDashboard(companionId);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] px-3 py-6 md:px-6 lg:px-12">
      <div className="w-full space-y-6">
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
            <span className="rounded-full bg-[#4F46E5] px-2.5 py-1 text-[11px] font-semibold text-white">
              Companion Portal
            </span>
          </div>

          {data?.companions?.length ? (
            <select
              aria-label="Select companion account"
              value={companionId}
              onChange={(e) => setCompanionId(e.target.value)}
              className="rounded-full border border-[#0F172A]/10 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] outline-none"
            >
              {data.companions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          ) : null}
        </div>

        {data && !data.companion && (
          <div className="rounded-3xl border border-[#0F172A]/10 bg-white p-8 text-center">
            <h1 className="text-base font-bold text-[#0F172A]">
              No Companion Profiles Created Yet
            </h1>
            <p className="mt-1 text-xs text-[#475569]">
              Create your real companion profile first to manage availability, requests, and 80% escrow payouts.
            </p>
            <Link
              href="/become-companion"
              className="mt-4 inline-block rounded-2xl bg-[#4F46E5] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Create Companion Profile
            </Link>
          </div>
        )}

        {data?.companion && (
          <>
            {/* Availability & Profile Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#0F172A]/8 bg-white p-5">
              <div className="flex items-center gap-3.5">
                <img
                  src={data.companion.photos[0]}
                  alt={data.companion.name}
                  className="h-14 w-14 rounded-2xl object-cover"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base font-bold text-[#0F172A]">
                      {data.companion.name}
                    </h1>
                    {data.companion.verifiedId ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F7F5] px-2 py-0.5 text-[10px] font-semibold text-[#0D9488]">
                        <ShieldCheck className="h-3 w-3" />
                        KYC Verified
                      </span>
                    ) : data.companion.kycStatus === "REJECTED" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                        <XCircle className="h-3 w-3" />
                        KYC Rejected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                        <Clock className="h-3 w-3" />
                        KYC Under Review (Hidden from Explore)
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    {data.companion.area}, {data.companion.city} •{" "}
                    {formatINR(data.companion.hourlyRate)}/hr
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing((v) => !v)}
                  className="rounded-2xl border border-[#0F172A]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A]"
                >
                  {editing ? "Cancel Edit" : "Edit Profile"}
                </button>
                <button
                  type="button"
                  onClick={toggleAvailability}
                  className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition ${
                    data.companion.availableNow
                      ? "bg-[#0D9488] text-white"
                      : "bg-[#EEF1F6] text-[#475569]"
                  }`}
                >
                  <Radio className="h-3.5 w-3.5" />
                  {data.companion.availableNow ? "Available Today: ON" : "Offline"}
                </button>
              </div>
            </div>

            {saveMsg && (
              <p className="rounded-2xl bg-[#E6F7F5] px-4 py-2.5 text-xs font-semibold text-[#0D9488]">
                {saveMsg}
              </p>
            )}

            {editing && (
              <form
                onSubmit={handleSaveProfile}
                className="space-y-3 rounded-3xl border border-[#0F172A]/10 bg-white p-5"
              >
                <h2 className="text-sm font-bold text-[#0F172A]">Edit Companion Profile</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-[#0F172A]">Headline</label>
                    <input
                      required
                      value={editHeadline}
                      onChange={(e) => setEditHeadline(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#0F172A]">
                      Hourly Rate (₹199+)
                    </label>
                    <input
                      type="number"
                      min={199}
                      max={5000}
                      required
                      value={editRate}
                      onChange={(e) => setEditRate(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2 text-xs outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#0F172A]">Bio</label>
                  <textarea
                    rows={2}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#0F172A]">
                    Public Meetup Spots
                  </label>
                  <input
                    required
                    value={editSpots}
                    onChange={(e) => setEditSpots(e.target.value)}
                    className="mt-1 w-full rounded-2xl border border-[#0F172A]/15 px-3.5 py-2 text-xs outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-2xl bg-[#4F46E5] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Save Changes
                </button>
              </form>
            )}

            {/* Companion Featured Boost Plan */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#4F46E5]/20 bg-gradient-to-r from-[#EEF2FF] to-white p-4">
              <div>
                <span className="rounded-full bg-[#4F46E5] px-2.5 py-0.5 text-[10px] font-bold text-white">
                  FEATURED BOOST • ₹799/MO
                </span>
                <p className="mt-1.5 text-sm font-bold text-[#0F172A]">
                  {boostActive
                    ? "Top-of-City Placement Active"
                    : "Rank #1 in Your City Explore"}
                </p>
                <p className="text-xs text-[#475569]">
                  Get 3× more booking requests with priority placement & Super Verified highlight.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBoostActive((b) => !b)}
                className={`rounded-2xl px-4 py-2.5 text-xs font-semibold transition ${
                  boostActive
                    ? "bg-[#0D9488] text-white"
                    : "bg-[#4F46E5] text-white"
                }`}
              >
                {boostActive ? "Boost Active ✓" : "Enable Boost"}
              </button>
            </div>

            {/* 80/20 Escrow Wallet */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#0F172A]/8 bg-white p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#475569]">
                  <Wallet className="h-3.5 w-3.5 text-[#0D9488]" />
                  Released Payouts (80%)
                </p>
                <p className="mt-1 text-2xl font-bold text-[#0D9488]">
                  {formatINR(data.wallet.releasedPayout)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#0F172A]/8 bg-white p-4">
                <p className="text-[11px] font-medium text-[#475569]">
                  Held in Escrow (80%)
                </p>
                <p className="mt-1 text-2xl font-bold text-[#4F46E5]">
                  {formatINR(data.wallet.escrowPending)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#0F172A]/8 bg-white p-4">
                <p className="text-[11px] font-medium text-[#475569]">
                  Platform Safety Fee
                </p>
                <p className="mt-1 text-2xl font-bold text-[#0F172A]">
                  {data.wallet.platformCommissionRate}%
                </p>
              </div>
            </div>

            {/* Booking Requests */}
            <section className="rounded-3xl border border-[#0F172A]/8 bg-white p-5">
              <div className="flex items-center gap-2">
                <CalendarCheck2 className="h-5 w-5 text-[#4F46E5]" />
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Booking Requests & Active Meetups
                </h2>
              </div>

              <div className="mt-3 space-y-3">
                {data.bookings.length === 0 ? (
                  <p className="text-xs text-[#475569]">
                    No active or upcoming bookings right now.
                  </p>
                ) : (
                  data.bookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0F172A]/8 p-3.5"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#0F172A]">
                            #{b.id}
                          </span>
                          <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#4F46E5]">
                            {b.status}
                          </span>
                          <span className="text-xs font-semibold text-[#0D9488]">
                            Your Share: {formatINR(Math.round(b.totalAmount * 0.8))}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-3 text-xs text-[#475569]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#4F46E5]" />
                            {b.dateLabel} • {b.timeSlot}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                            {b.spot}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        {b.status === "upcoming" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleBookingAction(b.id, "accept")}
                              className="inline-flex items-center gap-1 rounded-xl bg-[#0D9488] px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => handleBookingAction(b.id, "reject")}
                              className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Decline & Refund
                            </button>
                          </>
                        )}
                        {b.status === "active" && (
                          <button
                            type="button"
                            onClick={() => handleBookingAction(b.id, "complete")}
                            className="rounded-xl bg-[#4F46E5] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Complete & Release 80%
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
