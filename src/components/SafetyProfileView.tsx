"use client";

import React, { useState } from "react";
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
  Camera,
} from "lucide-react";

interface SafetyProfileViewProps {
  privacyMode: boolean;
  onTogglePrivacy: () => void;
  discreetNotifications: boolean;
  onToggleDiscreetNotifications: () => void;
  vibePassActive?: boolean;
  onToggleVibePass?: () => void;
  currentUser?: { name: string; phone: string; role?: string } | null;
  userAvatar?: string | null;
  onUpdateAvatar?: (dataUrl: string) => void;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
  onOpenMeetups?: () => void;
}

export function SafetyProfileView({
  vibePassActive = false,
  onToggleVibePass,
  currentUser,
  userAvatar,
  onUpdateAvatar,
  onOpenAuth,
  onSignOut,
  onOpenMeetups,
}: SafetyProfileViewProps) {
  const [avatarError, setAvatarError] = useState("");

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAvatarError("Only JPG, PNG, or WebP images allowed.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError("Image must be under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdateAvatar?.(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4 pb-28">
      {/* Guest Account + Avatar Upload Card */}
      <div className="rounded-3xl border border-[#0F172A]/8 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <label
              htmlFor="profile-avatar-input"
              className="relative flex h-14 w-14 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#EEF2FF] text-[#4F46E5] ring-2 ring-[#4F46E5]/20"
              title="Tap to change profile photo"
            >
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt="Your profile photo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserCheck className="h-6 w-6" />
              )}
              <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-[#0F172A] text-white ring-2 ring-white">
                <Camera className="h-2.5 w-2.5" />
              </span>
              <input
                id="profile-avatar-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">
                {currentUser ? currentUser.name : "18+ Guest Verification"}
              </h3>
              <p className="text-xs text-[#475569]">
                {currentUser ? currentUser.phone : "Sign in with OTP & DigiLocker KYC"}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-[#4F46E5]">
                Tap photo to update avatar
              </p>
            </div>
          </div>

          {currentUser ? (
            <div className="flex items-center gap-2">
              <span className="verified-shimmer inline-flex items-center gap-1 rounded-full bg-[#0D9488] px-2.5 py-1 text-[11px] font-semibold text-white">
                <ShieldCheck className="h-3.5 w-3.5" />
                {currentUser.role === "ADMIN" ? "Head Admin" : "Active"}
              </span>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="rounded-xl border border-[#0F172A]/15 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] hover:bg-red-50 hover:text-red-600"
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
        {avatarError && (
          <p className="mt-2 text-[11px] font-medium text-red-600">{avatarError}</p>
        )}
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
              Save the 10% safety &amp; escrow fee on every meetup.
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

      {/* Head Admin Glassmorphism Dashboard Access */}
      {(currentUser?.role === "ADMIN" ||
        currentUser?.phone?.toLowerCase() === "sharmadhruv2403@gmail.com") && (
        <Link
          href="/admin"
          className="group relative flex items-center justify-between overflow-hidden rounded-3xl border border-[#4F46E5]/30 bg-white/75 p-4 shadow-lg shadow-[#4F46E5]/10 backdrop-blur-2xl transition hover:border-[#4F46E5]/60 hover:shadow-[#4F46E5]/20 dark:border-white/15 dark:bg-white/[0.05] dark:hover:border-[#6366F1]/50"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#4F46E5]/20 blur-2xl transition group-hover:bg-[#4F46E5]/30" />
          <div className="pointer-events-none absolute -bottom-10 left-10 h-24 w-24 rounded-full bg-[#0D9488]/20 blur-2xl" />
          <div className="relative flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#0D9488] text-white shadow-md shadow-[#4F46E5]/25">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-jakarta text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Admin Dashboard
                </p>
                <span className="rounded-full border border-[#0D9488]/30 bg-[#0D9488]/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
                  Head Admin
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-[#475569] dark:text-[#94A3B8]">
                Manage SOS alerts, KYC approvals, revenue &amp; moderation
              </p>
            </div>
          </div>
          <div className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[#0F172A]/10 bg-white/60 text-[#0F172A] transition group-hover:translate-x-0.5 dark:border-white/10 dark:bg-white/10 dark:text-white">
            <ChevronRight className="h-4 w-4" />
          </div>
        </Link>
      )}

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
              <span className="text-xs font-bold text-[#0F172A]">
                My Meetups, OTP Check-In &amp; SOS
              </span>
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
          <ChevronRight className="h-4 w-4 text-[#475569]" />
        </Link>
        <Link
          href="/become-companion"
          className="flex items-center justify-between rounded-2xl border border-[#0F172A]/8 bg-white p-3.5 transition hover:border-[#4F46E5]/30"
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[#4F46E5]" />
            <span className="text-xs font-semibold text-[#0F172A]">Create Profile</span>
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
