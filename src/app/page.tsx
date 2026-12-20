"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  Home,
  Search,
  Send,
  User,
  ShieldCheck,
  Eye,
  EyeOff,
  MapPin,
  X,
  Phone,
  Mail,
  Sparkles,
  Plus,
  Menu,
} from "lucide-react";
import {
  BookingItem,
  CATEGORIES,
  CategoryId,
  ChatMessage,
  CITIES,
  COMPANIONS,
  Companion,
  INITIAL_BOOKINGS,
  INITIAL_CHATS,
} from "@/data/companions";
import { VibeMateLogo } from "@/components/VibeMateLogo";
import { CompanionCard } from "@/components/CompanionCard";
import { CompanionCardSkeleton } from "@/components/RollingPrice";
import { ProfileDetailModal } from "@/components/ProfileDetailModal";
import { BookingSheet } from "@/components/BookingSheet";
import { BookingsAndSafetyView } from "@/components/BookingsAndSafetyView";
import { MaskedChatView } from "@/components/MaskedChatView";
import { SafetyProfileView } from "@/components/SafetyProfileView";
import { AuthKycModal } from "@/components/AuthKycModal";
import { WelcomeAuthGate } from "@/components/WelcomeAuthGate";

type TabId = "explore" | "search" | "chat" | "safety" | "bookings";

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "explore", label: "Home", icon: Home },
  { id: "search", label: "Search", icon: Search },
  { id: "chat", label: "Message", icon: Send },
  { id: "safety", label: "Profile", icon: User },
];

export default function VibeMateApp() {
  const [activeTab, setActiveTab] = useState<TabId>("explore");
  const [selectedCity, setSelectedCity] = useState<string>("All Cities");
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [privacyMode, setPrivacyMode] = useState(false);
  const [discreetNotifications, setDiscreetNotifications] = useState(true);
  const [vibePassActive, setVibePassActive] = useState(false);
  const [isLoadingFilter, setIsLoadingFilter] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [companionsList, setCompanionsList] = useState<Companion[]>(COMPANIONS);
  const [selectedCompanion, setSelectedCompanion] = useState<Companion | null>(null);

  useEffect(() => {
    fetch("/api/companions")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.companions) && d.companions.length > 0) {
          setCompanionsList(d.companions);
        }
      })
      .catch(() => {});
  }, []);
  const [bookingTarget, setBookingTarget] = useState<Companion | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name: string; phone: string } | null>(null);
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>(INITIAL_BOOKINGS);
  const [chats, setChats] = useState<Record<string, ChatMessage[]>>(INITIAL_CHATS);

  useEffect(() => {
    try {
      const savedAvatar = localStorage.getItem("vibemate_user_avatar");
      if (savedAvatar) setUserAvatar(savedAvatar);
    } catch {
      // ignore
    }
    fetch("/api/auth")
      .then((r) => r.json())
      .then((d) => {
        if (d.session?.userId) {
          setCurrentUser({ name: d.session.name, phone: d.session.phone });
        }
      })
      .catch(() => {})
      .finally(() => setAuthChecked(true));
  }, []);

  const triggerFilterShimmer = (fn: () => void) => {
    setIsLoadingFilter(true);
    fn();
    setTimeout(() => setIsLoadingFilter(false), 320);
  };

  const filteredCompanions = useMemo(() => {
    return companionsList.filter((c) => {
      const cityMatch = selectedCity === "All Cities" || c.city === selectedCity;
      const catMatch =
        selectedCategory === "all" || c.categories.includes(selectedCategory);
      const q = searchQuery.trim().toLowerCase();
      const queryMatch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.area.toLowerCase().includes(q) ||
        c.interests.some((i) => i.toLowerCase().includes(q));
      return cityMatch && catMatch && queryMatch;
    });
  }, [selectedCity, selectedCategory, searchQuery]);

  const handleConfirmBooking = (newBooking: BookingItem) => {
    setBookings((prev) => [newBooking, ...prev]);
    setChats((prev) => {
      if (prev[newBooking.companionId]) return prev;
      return {
        ...prev,
        [newBooking.companionId]: [
          {
            id: `sys-${Date.now()}`,
            sender: "system",
            text: `Booking #${newBooking.id} requested for ${newBooking.spot}. Phone numbers & @handles are auto-masked.`,
            time: "Just now",
          },
        ],
      };
    });
    setBookingTarget(null);
    setSelectedCompanion(null);
    setActiveTab("bookings");
  };

  const handleCheckIn = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: "active", checkedIn: true } : b
      )
    );
  };

  const handleCompleteBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: "completed" } : b
      )
    );
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  const handleSendMessage = (companionId: string, msg: ChatMessage) => {
    setChats((prev) => ({
      ...prev,
      [companionId]: [...(prev[companionId] ?? []), msg],
    }));
  };

  const handleUpdateAvatar = (dataUrl: string) => {
    setUserAvatar(dataUrl);
    try {
      localStorage.setItem("vibemate_user_avatar", dataUrl);
    } catch {
      // ignore storage quota errors
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setCurrentUser(null);
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA]">
        <VibeMateLogo size="md" showTagline />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <WelcomeAuthGate
        onSuccess={(u) => setCurrentUser({ name: u.name, phone: u.phone })}
      />
    );
  }

  return (
    <LayoutGroup>
      <div className="min-h-screen overflow-x-clip bg-[#F7F8FA]">
        {/* Effect 6: Background Scale-Down when Booking Sheet is open */}
        <motion.div
          animate={{
            scale: bookingTarget ? 0.96 : 1,
            borderRadius: bookingTarget ? "24px" : "0px",
          }}
          transition={{ type: "spring", damping: 28, stiffness: 280 }}
          className="mx-auto min-h-screen max-w-2xl origin-top bg-[#F7F8FA]"
        >
          {/* Effect 4: Clean 3-Part Frosted Glass Navbar ([+] — VibeMate — [Hide]) */}
          <header className="sticky top-0 z-30 border-b border-[#0F172A]/8 bg-[#F7F8FA]/85 px-4 py-3 backdrop-blur-xl">
            <div className="grid grid-cols-3 items-center">
              {/* Left: + Icon */}
              <div className="flex justify-start">
                <Link
                  href="/become-companion"
                  aria-label="Add or Create"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0F172A]/10 bg-white text-[#0F172A] shadow-2xs transition hover:border-[#4F46E5]/35"
                >
                  <Plus className="h-4 w-4" />
                </Link>
              </div>

              {/* Center: Clean App Name Only (No Logo Icon) */}
              <div className="flex justify-center">
                <span className="text-lg font-bold tracking-tight text-[#0F172A]">
                  Vibe<span className="text-[#4F46E5]">Mate</span>
                </span>
              </div>

              {/* Right: Show 3-line Menu (≡) on Profile tab, Hide (Eye) on other tabs */}
              <div className="flex justify-end">
                {activeTab === "safety" ? (
                  <Link
                    href="/settings"
                    aria-label="Open Settings and Activity"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0F172A]/10 bg-white text-[#0F172A] shadow-2xs transition hover:border-[#4F46E5]/35"
                  >
                    <Menu className="h-4 w-4" />
                  </Link>
                ) : (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setPrivacyMode((p) => !p)}
                    aria-label="Hide or show sensitive details"
                    title="Hide / Discreet Mode"
                    className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                      privacyMode
                        ? "border-[#0D9488] bg-[#0D9488] text-white"
                        : "border-[#0F172A]/10 bg-white text-[#0F172A]"
                    }`}
                  >
                    {privacyMode ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </motion.button>
                )}
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="px-4 pt-4">
            {activeTab === "search" && (
              <div className="space-y-4 pb-28">
                {/* Dedicated Search Page: Search Input + City Filter */}
                <div className="flex items-center gap-2">
                  <div className="flex flex-1 items-center gap-2 rounded-2xl border border-[#0F172A]/12 bg-white px-3.5 py-2.5 shadow-2xs focus-within:ring-2 focus-within:ring-[#4F46E5]">
                    <Search className="h-4 w-4 shrink-0 text-[#475569]" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      aria-label="Search companions by interest, area, or name"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search companions, area, or vibe..."
                      className="w-full bg-transparent text-xs text-[#0F172A] outline-none placeholder:text-[#475569]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear search"
                        className="rounded-full p-1 text-[#475569] hover:bg-[#EEF1F6]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="relative flex shrink-0 items-center rounded-2xl border border-[#0F172A]/12 bg-white px-2.5 py-2.5 text-xs font-medium text-[#0F172A] shadow-2xs">
                    <MapPin className="mr-1 h-3.5 w-3.5 shrink-0 text-[#4F46E5]" />
                    <select
                      aria-label="Filter by city"
                      value={selectedCity}
                      onChange={(e) =>
                        triggerFilterShimmer(() => setSelectedCity(e.target.value))
                      }
                      className="bg-transparent text-xs font-semibold outline-none"
                    >
                      {CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Companion Results */}
                {isLoadingFilter ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <CompanionCardSkeleton />
                    <CompanionCardSkeleton />
                  </div>
                ) : filteredCompanions.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {filteredCompanions.map((companion) => (
                      <CompanionCard
                        key={companion.id}
                        companion={companion}
                        privacyMode={privacyMode}
                        onSelect={setSelectedCompanion}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-[#0F172A]/10 bg-white p-8 text-center shadow-2xs">
                    <p className="text-sm font-bold text-[#0F172A]">
                      No companions found
                    </p>
                    <Link
                      href="/become-companion"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-[#4F46E5] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#4338CA]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Create Profile
                    </Link>
                  </div>
                )}
              </div>
            )}

            {activeTab === "explore" && (
              <div className="space-y-4 pb-28">
                {/* Effect 5: Sliding Liquid Pill Indicator (Category Filter) */}
                <div className="flex flex-wrap gap-1.5 py-1">
                  {CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() =>
                          triggerFilterShimmer(() => setSelectedCategory(cat.id))
                        }
                        className={`relative shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                          active ? "text-white" : "text-[#475569] hover:text-[#0F172A]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="categoryPill"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                            className="absolute inset-0 rounded-full bg-[#0F172A]"
                          />
                        )}
                        <span className="relative z-10">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Companion Grid with Effect 12 Warm Skeleton Shimmer */}
                {isLoadingFilter ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <CompanionCardSkeleton />
                    <CompanionCardSkeleton />
                  </div>
                ) : filteredCompanions.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {filteredCompanions.map((companion) => (
                      <CompanionCard
                        key={companion.id}
                        companion={companion}
                        privacyMode={privacyMode}
                        onSelect={setSelectedCompanion}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-[#0F172A]/10 bg-white p-8 text-center shadow-2xs">
                    <p className="text-sm font-bold text-[#0F172A]">
                      No companions yet
                    </p>
                    <Link
                      href="/become-companion"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-[#4F46E5] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#4338CA]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Create Profile
                    </Link>
                  </div>
                )}

                {/* Minimal Footer */}
                <footer className="space-y-2 rounded-2xl border border-[#0F172A]/8 bg-white/90 p-3.5 text-center text-[11px] text-[#475569]">
                  <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 font-semibold text-[#4F46E5]">
                    <Link href="/legal#privacy" className="hover:underline">Privacy</Link>
                    <Link href="/legal#terms" className="hover:underline">Terms</Link>
                    <Link href="/legal#refund-policy" className="hover:underline">Refunds</Link>
                    <Link href="/contact" className="hover:underline">Contact</Link>
                  </div>
                  <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[#0F172A]">
                    <a
                      href="tel:+918045681200"
                      className="inline-flex items-center gap-1 font-medium hover:text-[#4F46E5]"
                    >
                      <Phone className="h-3 w-3 text-[#0D9488]" />
                      +91 80 4568 1200
                    </a>
                    <a
                      href="mailto:support@vibemate.in"
                      className="inline-flex items-center gap-1 font-medium hover:text-[#4F46E5]"
                    >
                      <Mail className="h-3 w-3 text-[#4F46E5]" />
                      support@vibemate.in
                    </a>
                  </div>
                  <p className="text-[10px] text-[#475569]">
                    © 2026 VibeMate India.
                  </p>
                </footer>
              </div>
            )}

            {activeTab === "bookings" && (
              <BookingsAndSafetyView
                bookings={bookings}
                onCheckIn={handleCheckIn}
                onComplete={handleCompleteBooking}
                onCancel={handleCancelBooking}
              />
            )}

            {activeTab === "chat" && (
              <MaskedChatView
                chats={chats}
                onSendMessage={handleSendMessage}
              />
            )}

            {activeTab === "safety" && (
              <SafetyProfileView
                privacyMode={privacyMode}
                onTogglePrivacy={() => setPrivacyMode((p) => !p)}
                discreetNotifications={discreetNotifications}
                onToggleDiscreetNotifications={() =>
                  setDiscreetNotifications((d) => !d)
                }
                vibePassActive={vibePassActive}
                onToggleVibePass={() => setVibePassActive((v) => !v)}
                currentUser={currentUser}
                userAvatar={userAvatar}
                onUpdateAvatar={handleUpdateAvatar}
                onOpenAuth={() => setShowAuthModal(true)}
                onSignOut={handleSignOut}
                onOpenMeetups={() => setActiveTab("bookings")}
              />
            )}
          </main>

          {/* Effect 4 + Effect 5: Frosted Glass Sticky Bottom Navigation with Sliding Pill */}
          <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-2xl border-t border-[#0F172A]/8 bg-[#F7F8FA]/85 px-4 py-2 backdrop-blur-xl">
            <div className="flex items-center justify-around">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      if (item.id === "search") {
                        setTimeout(() => searchInputRef.current?.focus(), 60);
                      }
                    }}
                    className={`relative flex flex-col items-center gap-0.5 rounded-2xl px-4 py-1.5 text-[11px] font-semibold transition-colors ${
                      active ? "text-[#4F46E5]" : "text-[#475569]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="navPill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-2xl bg-[#EEF2FF]"
                      />
                    )}
                    {item.id === "safety" && userAvatar ? (
                      <img
                        src={userAvatar}
                        alt="Profile"
                        className={`relative z-10 h-5 w-5 rounded-full object-cover ring-1 ${
                          active ? "ring-[#4F46E5]" : "ring-[#0F172A]/20"
                        }`}
                      />
                    ) : (
                      <Icon className="relative z-10 h-5 w-5" />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </motion.div>

        {/* Modals & Sheets */}
        <AnimatePresence>
          {selectedCompanion && !bookingTarget && (
            <ProfileDetailModal
              companion={selectedCompanion}
              privacyMode={privacyMode}
              onClose={() => setSelectedCompanion(null)}
              onBook={(comp) => setBookingTarget(comp)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {bookingTarget && (
            <BookingSheet
              companion={bookingTarget}
              vibePassActive={vibePassActive}
              onClose={() => setBookingTarget(null)}
              onConfirm={handleConfirmBooking}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showAuthModal && (
            <AuthKycModal
              onClose={() => setShowAuthModal(false)}
              onSuccess={(u) => setCurrentUser({ name: u.name, phone: u.phone })}
            />
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
