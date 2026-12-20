"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  Compass,
  CalendarCheck2,
  MessageCircleHeart,
  ShieldCheck,
  Eye,
  EyeOff,
  MapPin,
  Search,
  UserCheck,
  X,
  Menu,
  Phone,
  Mail,
  Sparkles,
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

type TabId = "explore" | "bookings" | "chat" | "safety";

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "explore", label: "Explore", icon: Compass },
  { id: "bookings", label: "Meetups", icon: CalendarCheck2 },
  { id: "chat", label: "Chat", icon: MessageCircleHeart },
  { id: "safety", label: "Profile", icon: UserCheck },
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name: string; phone: string } | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>(INITIAL_BOOKINGS);
  const [chats, setChats] = useState<Record<string, ChatMessage[]>>(INITIAL_CHATS);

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
          {/* Effect 4: Frosted Glass Sticky Header (Clean & Spacious on Mobile) */}
          <header className="sticky top-0 z-30 border-b border-[#0F172A]/8 bg-[#F7F8FA]/85 px-4 py-3 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-2">
              <VibeMateLogo size="sm" showTagline />

              <div className="flex items-center gap-1.5">
                {/* City Selector */}
                <div className="relative flex items-center rounded-full border border-[#0F172A]/10 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F172A] shadow-2xs">
                  <MapPin className="mr-1 h-3.5 w-3.5 shrink-0 text-[#4F46E5]" />
                  <select
                    aria-label="Filter by city"
                    value={selectedCity}
                    onChange={(e) =>
                      triggerFilterShimmer(() => setSelectedCity(e.target.value))
                    }
                    className="bg-transparent pr-1 text-xs font-semibold outline-none"
                  >
                    {CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Effect 8: Discreet Privacy Blur Toggle */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setPrivacyMode((p) => !p)}
                  aria-label="Toggle Discreet Privacy Blur"
                  title="Discreet Privacy Blur"
                  className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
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

                {/* Mobile Menu Button */}
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((m) => !m)}
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={mobileMenuOpen}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0F172A]/10 bg-white text-[#0F172A]"
                >
                  {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Mobile Menu Dropdown */}
            {mobileMenuOpen && (
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#0F172A]/8 pt-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowAuthModal(true);
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-[#E6F7F5] px-3 py-2 text-left text-[#0D9488]"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  {currentUser ? currentUser.name.split(" ")[0] : "18+ Sign In"}
                </button>
                <Link
                  href="/become-companion"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-[#EEF2FF] px-3 py-2 text-[#4F46E5]"
                >
                  Create BF Profile
                </Link>
                <Link
                  href="/companion"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-white px-3 py-2 text-[#0F172A] shadow-2xs"
                >
                  Companion Portal
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-white px-3 py-2 text-[#0F172A] shadow-2xs"
                >
                  Contact Support
                </Link>
                <Link
                  href="/legal"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-white px-3 py-2 text-[#0F172A] shadow-2xs"
                >
                  Legal &amp; Privacy
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-[#0F172A] px-3 py-2 text-center text-white"
                >
                  Admin Ops
                </Link>
              </div>
            )}
          </header>

          {/* Main Content */}
          <main className="px-4 pt-4">
            {activeTab === "explore" && (
              <div className="space-y-4 pb-28">
                {/* Editorial Hero Banner */}
                <div className="rounded-3xl border border-[#0F172A]/8 bg-gradient-to-br from-white via-[#F8FAFC] to-[#EEF2FF] p-4 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7F5] px-2.5 py-1 text-[11px] font-semibold text-[#0D9488]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      100% Platonic • 18+ KYC • Public Venues
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowAuthModal(true)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#0F172A]/12 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F172A]"
                      >
                        <UserCheck className="h-3 w-3 text-[#0D9488]" />
                        {currentUser ? currentUser.name.split(" ")[0] : "Sign In"}
                      </button>
                      <Link
                        href="/become-companion"
                        className="inline-flex items-center gap-1 rounded-full bg-[#4F46E5] px-3 py-1 text-[11px] font-semibold text-white shadow-xs hover:bg-[#4338CA]"
                      >
                        <Sparkles className="h-3 w-3" />
                        List as BF
                      </Link>
                    </div>
                  </div>
                  <h1 className="mt-2.5 font-serif text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">
                    Good company, zero awkwardness.
                  </h1>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    Book background-verified companions for coffee, movies, events, or city walks — protected by escrow & live SOS.
                  </p>

                  {/* Search Input */}
                  <div className="mt-3 flex items-center gap-2 rounded-2xl border border-[#0F172A]/15 bg-white px-3.5 py-2.5 shadow-2xs focus-within:ring-2 focus-within:ring-[#4F46E5]">
                    <Search className="h-4 w-4 text-[#475569]" />
                    <input
                      type="text"
                      aria-label="Search companions by interest, area, or name"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by interest, area, or name (e.g. Coffee, Bandra)..."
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
                </div>

                {/* Effect 5: Sliding Liquid Pill Indicator (Category Filter, wraps cleanly on mobile) */}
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
                      No verified companions listed yet
                    </p>
                    <p className="mt-1 text-xs text-[#475569]">
                      Be the first to list yourself as a verified platonic companion or adjust your filters.
                    </p>
                    <Link
                      href="/become-companion"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-[#4F46E5] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#4338CA]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Create BF Profile
                    </Link>
                  </div>
                )}

                {/* Legal & Support Footer */}
                <footer className="space-y-2.5 rounded-2xl border border-[#0F172A]/8 bg-white/90 p-4 text-center text-[11px] text-[#475569]">
                  <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 font-semibold text-[#4F46E5]">
                    <Link href="/legal#privacy" className="hover:underline">Privacy Policy</Link>
                    <Link href="/legal#terms" className="hover:underline">Terms</Link>
                    <Link href="/legal#cookies" className="hover:underline">Cookies</Link>
                    <Link href="/contact" className="hover:underline">Contact Us</Link>
                    <Link href="/legal#business" className="hover:underline">Grievance</Link>
            <Link href="/legal#refund-policy" className="hover:underline">Refund Policy</Link>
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
                    © 2026 VibeMate India. All rights reserved.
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
                    onClick={() => setActiveTab(item.id)}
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
                    <Icon className="relative z-10 h-5 w-5" />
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
