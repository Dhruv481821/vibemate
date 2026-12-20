"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  UserCheck,
  Sparkles,
  Scale,
  LayoutDashboard,
  ChevronRight,
  Crown,
  Mail,
  CalendarCheck2,
  Settings,
} from "lucide-react";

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
  vibePassActive = false,
  onToggleVibePass,
  currentUser,
  onOpenAuth,
  onSignOut,
  onOpenMeetups,
}: SafetyProfileViewProps) {
  return (
    <div className="space-y-4 pb-28">
      {/* Guest Account Card */}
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
              Save the 10% safety &amp; escrow fee on every meetup + priority slot confirmation.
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

      {/* Quick Platform Portals & Settings */}
      <div className="grid grid-cols-2 gap-2.5">
        {onOpenMeetups && (
          <button
            type="button"
            onClick={onOpenMeetups}
            className="col-span-2 flex items-center justify-between rounded-2xl border border-[#0D9488]/25 bg-[#E6F7F5]/60 p-3.5 text-left transition hover:border-[#0D9488]"
          >
            <div className="flex items-center gap-2.5">
              <CalendarCheck2 className="h-4 w-4 text-[#0D9488]" />
              <span className="text-xs font-bold text-[#0F172A]">
                My Meetups, OTP Check-In &amp; SOS
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-[#0D9488]" />
          </button>
        )}
        <Link
          href="/settings"
          className="col-span-2 flex items-center justify-between rounded-2xl border border-[#0F172A]/10 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <Settings className="h-4 w-4 text-[#4F46E5]" />
            <span className="text-xs font-bold text-[#0F172A]">
              Settings, Safety Rules &amp; Data Deletion
            </span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#475569]" />
        </Link>
        <Link
          href="/companion"
          className="flex items-center justify-between rounded-2xl border border-[#0F172A]/8 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <UserCheck className="h-4 w-4 text-[#4F46E5]" />
            <span className="text-xs font-semibold text-[#0F172A]">Companion Portal</span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#475569]" />
        </Link>
        <Link
          href="/become-companion"
          className="flex items-center justify-between rounded-2xl border border-[#0F172A]/8 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[#4F46E5]" />
            <span className="text-xs font-semibold text-[#0F172A]">Create BF Profile</span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#475569]" />
        </Link>
        <Link
          href="/admin"
          className="flex items-center justify-between rounded-2xl border border-[#0F172A]/8 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <LayoutDashboard className="h-4 w-4 text-[#0D9488]" />
            <span className="text-xs font-semibold text-[#0F172A]">Admin &amp; SOS Ops</span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#475569]" />
        </Link>
        <Link
          href="/contact"
          className="flex items-center justify-between rounded-2xl border border-[#0F172A]/8 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 text-[#4F46E5]" />
            <span className="text-xs font-semibold text-[#0F172A]">Contact Support</span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#475569]" />
        </Link>
        <Link
          href="/legal"
          className="col-span-2 flex items-center justify-between rounded-2xl border border-[#0F172A]/8 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <Scale className="h-4 w-4 text-[#4F46E5]" />
            <span className="text-xs font-semibold text-[#0F172A]">Legal, Refund &amp; DPDP</span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#475569]" />
        </Link>
      </div>
    </div>
  );
}
