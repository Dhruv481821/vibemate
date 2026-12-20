"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  EyeOff,
  BellOff,
  FileText,
  UserCheck,
  Sparkles,
  Scale,
  LayoutDashboard,
  ChevronRight,
  Crown,
  Trash2,
  Mail,
  CalendarCheck2,
} from "lucide-react";
import { PLATFORM_RULES } from "@/data/companions";

interface SafetyProfileViewProps {
  privacyMode: boolean;
  onTogglePrivacy: () => void;
  discreetNotifications: boolean;
  onToggleDiscreetNotifications: () => void;
  vibePassActive?: boolean;
  onToggleVibePass?: () => void;
  currentUser?: { name: string; phone: string } | null;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
  onOpenMeetups?: () => void;
}

export function SafetyProfileView({
  privacyMode,
  onTogglePrivacy,
  discreetNotifications,
  onToggleDiscreetNotifications,
  vibePassActive = false,
  onToggleVibePass,
  currentUser,
  onOpenAuth,
  onSignOut,
  onOpenMeetups,
}: SafetyProfileViewProps) {
  const [deletionMsg, setDeletionMsg] = useState<string | null>(null);

  const handleDeleteData = async () => {
    const res = await fetch("/api/account/delete", { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      setDeletionMsg(`${data.message} Receipt: ${data.deletionId}`);
    }
  };
  return (
    <div className="space-y-5 pb-28">
      {/* Create / List Yourself as a Companion CTA */}
      <div className="rounded-3xl border border-[#4F46E5]/20 bg-gradient-to-r from-[#EEF2FF] to-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#4F46E5] px-2.5 py-0.5 text-[10px] font-bold text-white">
              <Sparkles className="h-3 w-3" />
              LIST YOURSELF • EARN 80%
            </span>
            <h3 className="mt-2 text-sm font-bold text-[#0F172A]">
              Want to list yourself as a Companion?
            </h3>
            <p className="mt-0.5 text-xs text-[#475569]">
              Create your verified profile in 1 minute so guests can find &amp; book you.
            </p>
          </div>
          <Link
            href="/become-companion"
            className="rounded-2xl bg-[#4F46E5] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#4338CA]"
          >
            Create Profile
          </Link>
        </div>
      </div>

      {/* Guest KYC / Sign-In Card */}
      <div className="rounded-3xl border border-[#0F172A]/8 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#4F46E5]">
              <UserCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">
                {currentUser ? currentUser.name : "18+ Guest Verification"}
              </h3>
              <p className="text-xs text-[#475569]">
                {currentUser ? currentUser.phone : "Sign in with OTP & DigiLocker KYC"}
              </p>
            </div>
          </div>
          {currentUser ? (
            <div className="flex items-center gap-2">
              <span className="verified-shimmer inline-flex items-center gap-1 rounded-full bg-[#0D9488] px-2.5 py-1 text-[11px] font-semibold text-white">
                <ShieldCheck className="h-3.5 w-3.5" />
                Active
              </span>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="rounded-xl border border-[#0F172A]/15 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A]"
                >
                  Sign Out
                </button>
              )}
            </div>
          ) : (
            onOpenAuth && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-2xl bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white"
              >
                18+ Sign In
              </button>
            )
          )}
        </div>
      </div>

      {/* VibePass Guest Membership Card */}
      <div className="rounded-3xl border border-[#4F46E5]/20 bg-gradient-to-br from-[#EEF2FF] to-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#4F46E5] px-2.5 py-0.5 text-[10px] font-bold text-white">
              <Crown className="h-3 w-3" />
              VIBEPASS • ₹399/MO
            </span>
            <h3 className="mt-2 text-sm font-bold text-[#0F172A]">
              {vibePassActive ? "VibePass Active (0% Booking Fee)" : "Unlock 0% Booking Fee"}
            </h3>
            <p className="mt-0.5 text-xs text-[#475569]">
              Save the 10% safety & escrow fee on every meetup + priority slot confirmation.
            </p>
          </div>
          {onToggleVibePass && (
            <button
              type="button"
              onClick={onToggleVibePass}
              className={`shrink-0 rounded-2xl px-3.5 py-2 text-xs font-semibold transition ${
                vibePassActive
                  ? "bg-[#0D9488] text-white"
                  : "bg-[#4F46E5] text-white shadow-sm"
              }`}
            >
              {vibePassActive ? "Active ✓" : "Activate"}
            </button>
          )}
        </div>
      </div>

      {/* Discreet Controls */}
      <div className="space-y-2.5 rounded-3xl border border-[#0F172A]/8 bg-white p-4 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#475569]">
          Privacy & Hygiene Controls
        </h3>

        <div className="flex items-center justify-between py-1.5">
          <div className="flex items-center gap-3">
            <EyeOff className="h-4 w-4 text-[#4F46E5]" />
            <div>
              <p className="text-xs font-semibold text-[#0F172A]">
                Discreet Blur Mode
              </p>
              <p className="text-[11px] text-[#475569]">
                Blur companion photos & full names in public
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onTogglePrivacy}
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
                Hide names & meetup details from notifications
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleDiscreetNotifications}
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

      {/* Quick Platform Portals */}
      <div className="grid grid-cols-2 gap-2.5">
        {onOpenMeetups && (
          <button
            type="button"
            onClick={onOpenMeetups}
            className="col-span-2 flex items-center justify-between rounded-2xl border border-[#0D9488]/25 bg-[#E6F7F5]/60 p-3.5 text-left transition hover:border-[#0D9488]"
          >
            <div className="flex items-center gap-2.5">
              <CalendarCheck2 className="h-4 w-4 text-[#0D9488]" />
              <span className="text-xs font-bold text-[#0F172A]">My Meetups, OTP Check-In &amp; SOS</span>
            </div>
            <ChevronRight className="h-4 w-4 text-[#0D9488]" />
          </button>
        )}
        <Link
          href="/companion"
          className="flex items-center justify-between rounded-2xl border border-[#0F172A]/8 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <UserCheck className="h-4 w-4 text-[#4F46E5]" />
            <span className="text-xs font-semibold text-[#0F172A]">Companion Portal</span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#64748B]" />
        </Link>
        <Link
          href="/become-companion"
          className="flex items-center justify-between rounded-2xl border border-[#0F172A]/8 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[#4F46E5]" />
            <span className="text-xs font-semibold text-[#0F172A]">Become Companion</span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#64748B]" />
        </Link>
        <Link
          href="/admin"
          className="flex items-center justify-between rounded-2xl border border-[#0F172A]/8 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <LayoutDashboard className="h-4 w-4 text-[#0D9488]" />
            <span className="text-xs font-semibold text-[#0F172A]">Admin & SOS Ops</span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#64748B]" />
        </Link>
        <Link
          href="/contact"
          className="flex items-center justify-between rounded-2xl border border-[#0F172A]/8 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 text-[#4F46E5]" />
            <span className="text-xs font-semibold text-[#0F172A]">Contact Support</span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#64748B]" />
        </Link>
        <Link
          href="/legal"
          className="flex items-center justify-between rounded-2xl border border-[#0F172A]/8 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <Scale className="h-4 w-4 text-[#4F46E5]" />
            <span className="text-xs font-semibold text-[#0F172A]">Legal & DPDP</span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#64748B]" />
        </Link>
      </div>

      {/* DPDP Data Deletion Card */}
      <div className="rounded-3xl border border-red-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#0F172A]">
              Your Data &amp; Right to Erasure (DPDP Act)
            </p>
            <p className="mt-0.5 text-[11px] text-[#475569]">
              We never collect unnecessary data. Erase your session &amp; stored records anytime.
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

      {/* Decided 7 Platform Rules */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#4F46E5]" />
          <h3 className="text-sm font-bold text-[#0F172A]">
            VibeMate Community & Safety Rules
          </h3>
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
  );
}
