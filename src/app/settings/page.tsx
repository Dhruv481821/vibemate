"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { applyTheme, ThemeMode } from "@/components/ThemeProvider";
import {
  ArrowLeft,
  Search,
  Activity,
  Bell,
  Clock,
  BarChart3,
  Lock,
  Ban,
  Star,
  VolumeX,
  Heart,
  Smartphone,
  CreditCard,
  ShieldCheck,
  UserPlus,
  LogOut,
  Trash2,
  ChevronRight,
  ChevronDown,
  X,
  Moon,
} from "lucide-react";

type SectionId =
  | "appearance"
  | "activity"
  | "notifications"
  | "time"
  | "professional"
  | "privacy"
  | "blocked"
  | "favorites"
  | "muted"
  | "counts"
  | "permissions"
  | "payments"
  | "privacy_center";

export default function SettingsPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [openSection, setOpenSection] = useState<SectionId | null>(null);
  const [themeMode, setThemeMode] = useState<ThemeMode>("system");

  useEffect(() => {
    fetch("/api/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!d?.session?.userId) {
          window.location.replace("/");
        }
      })
      .catch(() => {});
    try {
      const saved = localStorage.getItem("vibemate_theme");
      if (saved === "light" || saved === "dark" || saved === "system") {
        setThemeMode(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleThemeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
    try {
      localStorage.setItem("vibemate_theme", mode);
    } catch {
      // ignore
    }
    applyTheme(mode);
    window.dispatchEvent(new Event("vibemate-theme-change"));
  };

  // Interactive Settings State
  const [isPrivateAccount, setIsPrivateAccount] = useState(false);
  const [discreetAlerts, setDiscreetAlerts] = useState(true);
  const [meetupReminders, setMeetupReminders] = useState(true);
  const [dailyLimit, setDailyLimit] = useState("1h");
  const [hideCounts, setHideCounts] = useState(false);
  const [blockedAccounts, setBlockedAccounts] = useState<
    { id: string; name: string; reason: string }[]
  >([]);
  const [favorites] = useState<{ id: string; name: string }[]>([]);
  const [mutedAccounts, setMutedAccounts] = useState<{ id: string; name: string }[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const toggle = (id: SectionId) =>
    setOpenSection((prev) => (prev === id ? null : id));

  const settingsItems: {
    id: SectionId;
    title: string;
    keywords: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[] = [
    {
      id: "appearance",
      title: "Dark mode & Appearance",
      keywords: "dark mode light system theme appearance",
      icon: Moon,
      badge: themeMode === "system" ? "System" : themeMode === "dark" ? "Dark" : "Light",
    },
    { id: "activity", title: "Your activity", keywords: "activity meetups reviews history", icon: Activity },
    { id: "notifications", title: "Notifications", keywords: "notifications alerts discreet", icon: Bell },
    { id: "time", title: "Time management", keywords: "time management limit screen", icon: Clock, badge: dailyLimit },
    { id: "professional", title: "Professional dashboard", keywords: "professional dashboard companion earnings", icon: BarChart3 },
    {
      id: "privacy",
      title: "Account privacy",
      keywords: "account privacy public private",
      icon: Lock,
      badge: isPrivateAccount ? "Private" : "Public",
    },
    { id: "blocked", title: "Blocked", keywords: "blocked accounts unblock", icon: Ban, badge: String(blockedAccounts.length) },
    { id: "favorites", title: "Favorites", keywords: "favorites saved companions", icon: Star, badge: String(favorites.length) },
    { id: "muted", title: "Muted accounts", keywords: "muted accounts unmute", icon: VolumeX, badge: String(mutedAccounts.length) },
    { id: "counts", title: "Like and share counts", keywords: "like share counts hide", icon: Heart },
    { id: "permissions", title: "Device permissions", keywords: "device permissions gps camera location", icon: Smartphone },
    { id: "payments", title: "Orders and payments", keywords: "orders payments escrow vibepass refunds", icon: CreditCard },
    {
      id: "privacy_center",
      title: "Privacy Center",
      keywords: "privacy center policy what does it cover dpdp",
      icon: ShieldCheck,
    },
  ];

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return settingsItems;
    return settingsItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [query, themeMode, isPrivateAccount, dailyLimit, blockedAccounts.length, favorites.length, mutedAccounts.length]);

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    window.location.href = "/";
  };

  const handleDeleteAccount = async () => {
    const res = await fetch("/api/account/delete", { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      setStatusMsg(`${data.message} Receipt: ${data.deletionId}`);
      setTimeout(() => router.push("/"), 1500);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] px-3 py-5 pb-12 md:px-6 lg:px-12">
      <div className="w-full space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Back to Profile"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0F172A]/10 bg-white text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-lg font-bold text-[#0F172A]">
            Settings and activity
          </h1>
        </div>

        {/* Settings-Only Search Bar */}
        <div className="flex items-center gap-2 rounded-2xl border border-[#0F172A]/12 bg-white px-3.5 py-2.5 shadow-2xs focus-within:ring-2 focus-within:ring-[#4F46E5]">
          <Search className="h-4 w-4 shrink-0 text-[#475569]" />
          <input
            type="text"
            aria-label="Search settings"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search settings (e.g. privacy, blocked, payments)..."
            className="w-full bg-transparent text-xs text-[#0F172A] outline-none placeholder:text-[#475569]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear settings search"
              className="rounded-full p-1 text-[#475569] hover:bg-[#EEF1F6]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {statusMsg && (
          <div className="rounded-2xl bg-[#E6F7F5] px-4 py-2.5 text-xs font-medium text-[#0D9488]">
            {statusMsg}
          </div>
        )}

        {/* Settings List */}
        <div className="overflow-hidden rounded-3xl border border-[#0F172A]/8 bg-white shadow-2xs divide-y divide-[#0F172A]/6">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isOpen = openSection === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  className="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-[#F7F8FA]"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-[#0F172A]" />
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {item.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.badge && (
                      <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#4F46E5]">
                        {item.badge}
                      </span>
                    )}
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-[#475569]" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-[#475569]" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="bg-[#F7F8FA]/80 px-4 py-3 text-xs text-[#334155]">
                    {item.id === "appearance" && (
                      <div className="space-y-2">
                        <p className="text-[11px] text-[#475569]">
                          System mode automatically follows your phone’s dark/light setting.
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {(["system", "light", "dark"] as ThemeMode[]).map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => handleThemeChange(mode)}
                              className={`rounded-xl border py-2 text-xs font-semibold capitalize transition ${
                                themeMode === mode
                                  ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                                  : "border-[#0F172A]/15 bg-white text-[#0F172A]"
                              }`}
                            >
                              {mode === "system" ? "System (Auto)" : mode}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.id === "activity" && (
                      <p>View your completed meetups, OTP check-ins, and submitted reviews in the Meetups section.</p>
                    )}

                    {item.id === "notifications" && (
                      <div className="space-y-2.5">
                        <label className="flex items-center justify-between">
                          <span>Discreet Lock-Screen Alerts</span>
                          <input
                            type="checkbox"
                            checked={discreetAlerts}
                            onChange={(e) => setDiscreetAlerts(e.target.checked)}
                            className="h-4 w-4 accent-[#4F46E5]"
                          />
                        </label>
                        <label className="flex items-center justify-between">
                          <span>Meetup &amp; OTP Reminders</span>
                          <input
                            type="checkbox"
                            checked={meetupReminders}
                            onChange={(e) => setMeetupReminders(e.target.checked)}
                            className="h-4 w-4 accent-[#4F46E5]"
                          />
                        </label>
                      </div>
                    )}

                    {item.id === "time" && (
                      <div className="flex items-center justify-between">
                        <span>Daily Reminder Limit</span>
                        <select
                          value={dailyLimit}
                          onChange={(e) => setDailyLimit(e.target.value)}
                          className="rounded-xl border border-[#0F172A]/15 bg-white px-2.5 py-1 text-xs font-semibold"
                        >
                          <option value="Off">Off</option>
                          <option value="30m">30 mins</option>
                          <option value="1h">1 hour</option>
                          <option value="2h">2 hours</option>
                        </select>
                      </div>
                    )}

                    {item.id === "professional" && (
                      <div className="flex items-center justify-between">
                        <span>Manage companion requests &amp; 80% payouts</span>
                        <Link
                          href="/companion"
                          className="rounded-xl bg-[#4F46E5] px-3 py-1.5 text-[11px] font-semibold text-white"
                        >
                          Open Portal
                        </Link>
                      </div>
                    )}

                    {item.id === "privacy" && (
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[#0F172A]">
                            {isPrivateAccount ? "Private Account" : "Public Account"}
                          </p>
                          <p className="text-[11px] text-[#475569]">
                            {isPrivateAccount
                              ? "Only approved bookings can view your full profile."
                              : "Anyone on VibeMate Explore can view your profile."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsPrivateAccount((p) => !p)}
                          className={`rounded-xl px-3 py-1.5 text-[11px] font-semibold text-white ${
                            isPrivateAccount ? "bg-[#0D9488]" : "bg-[#4F46E5]"
                          }`}
                        >
                          Switch to {isPrivateAccount ? "Public" : "Private"}
                        </button>
                      </div>
                    )}

                    {item.id === "blocked" && (
                      <div className="space-y-2">
                        {blockedAccounts.length === 0 ? (
                          <p className="text-[#475569]">No blocked accounts.</p>
                        ) : (
                          blockedAccounts.map((acc) => (
                            <div key={acc.id} className="flex items-center justify-between rounded-xl bg-white p-2.5">
                              <span>{acc.name}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setBlockedAccounts((prev) => prev.filter((x) => x.id !== acc.id))
                                }
                                className="text-[11px] font-semibold text-[#4F46E5]"
                              >
                                Unblock
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {item.id === "favorites" && (
                      <p className="text-[#475569]">
                        {favorites.length === 0
                          ? "No favorite companions saved yet."
                          : favorites.map((f) => f.name).join(", ")}
                      </p>
                    )}

                    {item.id === "muted" && (
                      <div className="space-y-2">
                        {mutedAccounts.length === 0 ? (
                          <p className="text-[#475569]">No muted accounts.</p>
                        ) : (
                          mutedAccounts.map((acc) => (
                            <div key={acc.id} className="flex items-center justify-between rounded-xl bg-white p-2.5">
                              <span>{acc.name}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setMutedAccounts((prev) => prev.filter((x) => x.id !== acc.id))
                                }
                                className="text-[11px] font-semibold text-[#4F46E5]"
                              >
                                Unmute
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {item.id === "counts" && (
                      <label className="flex items-center justify-between">
                        <span>Hide like and share counts on profiles</span>
                        <input
                          type="checkbox"
                          checked={hideCounts}
                          onChange={(e) => setHideCounts(e.target.checked)}
                          className="h-4 w-4 accent-[#4F46E5]"
                        />
                      </label>
                    )}

                    {item.id === "permissions" && (
                      <ul className="space-y-1 text-[11px]">
                        <li>• <strong>Location (GPS):</strong> Requested only during Check-In &amp; SOS</li>
                        <li>• <strong>Camera / Photos:</strong> Used only for KYC &amp; profile upload</li>
                        <li>• <strong>Notifications:</strong> Controlled via browser settings</li>
                      </ul>
                    )}

                    {item.id === "payments" && (
                      <div className="flex items-center justify-between">
                        <span>Escrow orders, VibePass &amp; 24h/6h refund policy</span>
                        <Link href="/legal#refund-policy" className="font-semibold text-[#4F46E5] underline">
                          Refund Policy
                        </Link>
                      </div>
                    )}

                    {item.id === "privacy_center" && (
                      <div className="space-y-2">
                        <p className="font-bold text-[#0F172A]">
                          What is the Privacy Policy, and what does it cover?
                        </p>
                        <p className="leading-relaxed">
                          Our Privacy Policy explains how VibeMate collects, uses, and protects only the minimum data needed under India’s DPDP Act, 2023: your name, +91 mobile number, 18+ Date of Birth, masked last-4 KYC digits, in-app masked chat logs, and GPS coordinates strictly when you tap Check-In or trigger SOS. We never sell data or run third-party ad trackers.
                        </p>
                        <Link href="/legal#privacy" className="inline-block font-semibold text-[#4F46E5] underline">
                          Read full Privacy Policy →
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Account Actions (Sabse Niche): Add Account, Log Out, Delete Account */}
        <div className="overflow-hidden rounded-3xl border border-[#0F172A]/8 bg-white shadow-2xs divide-y divide-[#0F172A]/6">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-xs font-semibold text-[#4F46E5] hover:bg-[#F7F8FA]"
          >
            <UserPlus className="h-4 w-4" />
            Add account
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-xs font-semibold text-[#0F172A] hover:bg-[#F7F8FA]"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete account &amp; data
          </button>
        </div>
      </div>
    </div>
  );
}
