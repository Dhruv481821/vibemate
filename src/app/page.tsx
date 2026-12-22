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
  ChatMessage,
  CITIES,
  COMPANIONS,
  Companion,
  INITIAL_BOOKINGS,
  INITIAL_CHATS,
  OCCASIONS,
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
import { FeedbackCard } from "@/components/FeedbackCard";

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
  const [selectedOccasion, setSelectedOccasion] = useState<string>("All Occasions");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [underBudget, setUnderBudget] = useState(false);
  const [under500, setUnder500] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [privacyMode, setPrivacyMode] = useState(false);
  const [discreetNotifications, setDiscreetNotifications] = useState(true);
  const [vibePassActive, setVibePassActive] = useState(false);
  const [isLoadingFilter, setIsLoadingFilter] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [companionsList, setCompanionsList] = useState<Companion[]>(COMPANIONS);
  const [selectedCompanion, setSelectedCompanion] = useState<Companion | null>(null);

  useEffect(() => {
    fetch("/api/companions", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.companions)) {
          setCompanionsList(d.companions);
        }
      })
      .catch(() => {});
    fetch("/api/bookings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.bookings)) {
          setBookings(d.bookings);
        }
      })
      .catch(() => {});
    fetch("/api/chat", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.chats && typeof d.chats === "object") {
          setChats(d.chats);
        }
      })
      .catch(() => {});
  }, []);
  const [bookingTarget, setBookingTarget] = useState<Companion | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    phone: string;
    role?: string;
  } | null>(null);
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>(INITIAL_BOOKINGS);
  const [chats, setChats] = useState<Record<string, ChatMessage[]>>(INITIAL_CHATS);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [waitlistCities, setWaitlistCities] = useState<string[]>([]);
  const [joinedGroups, setJoinedGroups] = useState<string[]>([]);
  const [chatTargetId, setChatTargetId] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab !== "chat") return;
    const id = setInterval(() => {
      fetch("/api/chat", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          if (d.chats && typeof d.chats === "object") {
            setChats(d.chats);
          }
        })
        .catch(() => {});
    }, 5000);
    return () => clearInterval(id);
  }, [activeTab]);

  useEffect(() => {
    try {
      const savedAvatar = localStorage.getItem("vibemate_user_avatar");
      if (savedAvatar) setUserAvatar(savedAvatar);
      const savedBlocked = JSON.parse(
        localStorage.getItem("vibemate_blocked_ids") || "[]"
      );
      if (Array.isArray(savedBlocked)) setBlockedIds(savedBlocked);
      const savedFavs = JSON.parse(
        localStorage.getItem("vibemate_favorite_ids") || "[]"
      );
      if (Array.isArray(savedFavs)) setFavoriteIds(savedFavs);
      const savedGroups = JSON.parse(
        localStorage.getItem("vibemate_joined_groups") || "[]"
      );
      if (Array.isArray(savedGroups)) setJoinedGroups(savedGroups);
    } catch {
      // ignore
    }
    fetch("/api/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.session?.userId) {
          setCurrentUser({
            name: d.session.name,
            phone: d.session.phone,
            role: d.session.role,
          });
          if (d.session.avatar) {
            setUserAvatar((prev) => prev || d.session.avatar);
          }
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
      if (blockedIds.includes(c.id)) return false;
      const isCompleteVerified =
        c.verifiedId &&
        Boolean(c.name?.trim() && c.area?.trim() && c.headline?.trim()) &&
        Array.isArray(c.photos) &&
        c.photos.length > 0 &&
        c.hourlyRate >= 199;
      if (!isCompleteVerified) return false;
      const cityMatch = selectedCity === "All Cities" || c.city === selectedCity;
      const occasionMatch =
        selectedOccasion === "All Occasions" ||
        c.interests.some((i) =>
          selectedOccasion.toLowerCase().includes(i.toLowerCase().split(" ")[0])
        ) ||
        c.headline.toLowerCase().includes(selectedOccasion.toLowerCase().split(" ")[0]);
      const availMatch = !onlyAvailable || c.availableNow;
      const budgetMatch =
        (!underBudget || c.hourlyRate <= 1000) &&
        (!under500 || c.hourlyRate <= 500);
      const savedMatch = !onlySaved || favoriteIds.includes(c.id);
      const q = searchQuery.trim().toLowerCase();
      const queryMatch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.area.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.languages.some((l) => l.toLowerCase().includes(q)) ||
        c.interests.some((i) => i.toLowerCase().includes(q));
      return cityMatch && occasionMatch && availMatch && budgetMatch && savedMatch && queryMatch;
    });
  }, [companionsList, blockedIds, favoriteIds, onlySaved, selectedCity, selectedOccasion, onlyAvailable, underBudget, under500, searchQuery]);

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
    fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: bookingId, action: "complete" }),
    }).catch(() => {});
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: "completed" } : b
      )
    );
  };

  const handleBlockOrReport = (companion: Companion) => {
    setBlockedIds((prev) => {
      const next = prev.includes(companion.id) ? prev : [...prev, companion.id];
      try {
        localStorage.setItem("vibemate_blocked_ids", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: currentUser?.name || "VibeMate User",
        email: "safety-report@vibemate.in",
        message: `User reported & blocked companion ${companion.name} (${companion.id}) from Explore.`,
      }),
    }).catch(() => {});
    setSelectedCompanion(null);
  };

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("vibemate_favorite_ids", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleJoinWaitlist = (cityName: string) => {
    if (waitlistCities.includes(cityName)) return;
    setWaitlistCities((prev) => [...prev, cityName]);
    fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        city: cityName,
        suggestion: `City launch waitlist notification requested by ${currentUser?.name || "User"}`,
      }),
    }).catch(() => {});
  };

  const handleToggleGroup = (groupId: string) => {
    setJoinedGroups((prev) => {
      const next = prev.includes(groupId)
        ? prev.filter((g) => g !== groupId)
        : [...prev, groupId];
      try {
        localStorage.setItem("vibemate_joined_groups", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleMessageCompanion = (companion: Companion) => {
    setChatTargetId(companion.id);
    setSelectedCompanion(null);
    setActiveTab("chat");
  };

  const activeBookingsCount = bookings.filter((b) => b.status !== "completed").length;
  const activeChatsCount = Object.keys(chats).length;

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
    await fetch("/api/auth", { method: "DELETE", cache: "no-store" });
    setCurrentUser(null);
    setUserAvatar(null);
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
        onSuccess={(u) =>
          setCurrentUser({ name: u.name, phone: u.phone, role: u.role })
        }
      />
    );
  }

  return (
    <LayoutGroup>
      <div className="min-h-screen w-full overflow-x-clip bg-[#F7F8FA] dark:bg-black">
        <div
          className={`flex min-h-screen w-full flex-col bg-[#F7F8FA] transition-transform duration-300 dark:bg-black ${
            bookingTarget ? "scale-[0.98] rounded-3xl" : ""
          }`}
        >
          {/* Mobile App Navbar (< 768px): [+] — VibeMate — [Hide / ≡] */}
          <header className="sticky top-0 z-30 border-b border-[#0F172A]/8 bg-[#F7F8FA]/90 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-black/90 md:hidden">
            <div className="grid grid-cols-3 items-center">
              <div className="flex justify-start">
                <Link
                  href="/become-companion"
                  aria-label="Add or Create"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0F172A]/10 bg-white text-[#0F172A] shadow-2xs transition hover:border-[#4F46E5]/35"
                >
                  <Plus className="h-4 w-4" />
                </Link>
              </div>

              <div className="flex justify-center">
                <span className="text-lg font-bold tracking-tight text-[#0F172A]">
                  Vibe<span className="text-[#4F46E5]">Mate</span>
                </span>
              </div>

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

          {/* Desktop Website Header (>= 768px): Full-Width Professional Navigation */}
          <header className="sticky top-0 z-30 hidden w-full border-b border-[#0F172A]/8 bg-[#F7F8FA]/95 px-6 py-3.5 backdrop-blur-xl dark:border-white/10 dark:bg-black/95 lg:px-12 md:block">
            <div className="flex items-center justify-between gap-6">
              <VibeMateLogo size="sm" showTagline />

              <nav aria-label="Desktop navigation" className="flex items-center gap-1">
                {[
                  { id: "explore" as TabId, label: "Explore" },
                  { id: "search" as TabId, label: "Search" },
                  { id: "bookings" as TabId, label: "Meetups" },
                  { id: "chat" as TabId, label: "Messages" },
                ].map((nav) => {
                  const isActive = activeTab === nav.id;
                  const badge =
                    nav.id === "bookings"
                      ? activeBookingsCount
                      : nav.id === "chat"
                      ? activeChatsCount
                      : 0;
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(nav.id);
                        if (nav.id === "search") {
                          setTimeout(() => searchInputRef.current?.focus(), 60);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        isActive
                          ? "bg-[#0F172A] text-white"
                          : "text-[#475569] hover:bg-white hover:text-[#0F172A]"
                      }`}
                    >
                      <span>{nav.label}</span>
                      {badge > 0 && (
                        <span className="rounded-full bg-[#4F46E5] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setPrivacyMode((p) => !p)}
                  aria-label="Toggle Discreet Privacy Mode"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    privacyMode
                      ? "border-[#0D9488] bg-[#0D9488] text-white"
                      : "border-[#0F172A]/12 bg-white text-[#0F172A] hover:border-[#4F46E5]/35"
                  }`}
                >
                  {privacyMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {privacyMode ? "Hidden" : "Discreet"}
                </motion.button>

                <Link
                  href="/become-companion"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#4F46E5] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#4338CA]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create Profile
                </Link>

                <button
                  type="button"
                  onClick={() => setActiveTab("safety")}
                  aria-label="Open Profile"
                  className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                    activeTab === "safety"
                      ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                      : "border-[#0F172A]/12 bg-white text-[#0F172A] hover:border-[#4F46E5]/35"
                  }`}
                >
                  {userAvatar ? (
                    <img
                      src={userAvatar}
                      alt={currentUser.name}
                      className="h-5 w-5 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-3.5 w-3.5" />
                  )}
                  <span>{currentUser.name.split(" ")[0] || "Profile"}</span>
                </button>

                <Link
                  href="/settings"
                  aria-label="Settings and Activity"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0F172A]/12 bg-white text-[#0F172A] hover:border-[#4F46E5]/35"
                >
                  <Menu className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </header>

          {/* Main Content (Full Width Left-to-Right on Mobile & Desktop) */}
          <main className="w-full flex-1 px-3 pt-3 md:px-6 md:pt-6 lg:px-12">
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
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    <CompanionCardSkeleton />
                    <CompanionCardSkeleton />
                    <CompanionCardSkeleton />
                    <CompanionCardSkeleton />
                  </div>
                ) : filteredCompanions.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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

                {/* Community City & Feature Feedback Form */}
                <FeedbackCard />
              </div>
            )}

            {activeTab === "explore" && (
              <div className="space-y-5 pb-28 md:pb-12">
                {/* Desktop Website Editorial Header Banner (Hidden on Mobile App) */}
                <div className="hidden items-center justify-between gap-6 rounded-3xl border border-[#0F172A]/8 bg-gradient-to-r from-white via-[#F8FAFC] to-[#EEF2FF] p-7 shadow-2xs dark:border-white/10 dark:from-[#0A0A0A] dark:via-[#111111] dark:to-[#161616] md:flex">
                  <div>
                    <h1 className="font-serif text-2xl font-bold tracking-tight text-[#0F172A]">
                      Verified Companionship in India
                    </h1>
                    <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#475569]">
                      Discover background-verified companions near you — protected by escrow payments and live SOS safety.
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab("search")}
                      className="inline-flex items-center gap-1.5 rounded-2xl border border-[#0F172A]/12 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:border-[#4F46E5]/35"
                    >
                      <Search className="h-3.5 w-3.5 text-[#4F46E5]" />
                      Search by City
                    </button>
                  </div>
                </div>

                {/* Location & Availability Filters (Horizontal Scrollable Row for Clean UX) */}
                <div className="space-y-2">
                  <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto py-1">
                    {CITIES.map((city) => {
                      const active = selectedCity === city;
                      return (
                        <button
                          key={city}
                          type="button"
                          onClick={() =>
                            triggerFilterShimmer(() => setSelectedCity(city))
                          }
                          className={`relative shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                            active ? "text-white" : "text-[#475569] hover:text-[#0F172A]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="cityPill"
                              transition={{
                                type: "spring",
                                stiffness: 380,
                                damping: 30,
                              }}
                              className="absolute inset-0 rounded-full bg-[#0F172A] dark:bg-[#4F46E5]"
                            />
                          )}
                          <span className="relative z-10">{city}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto">
                    {OCCASIONS.map((occ) => {
                      const activeOcc = selectedOccasion === occ;
                      return (
                        <button
                          key={occ}
                          type="button"
                          onClick={() =>
                            triggerFilterShimmer(() => setSelectedOccasion(occ))
                          }
                          className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                            activeOcc
                              ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                              : "border-[#0F172A]/12 bg-white text-[#475569] hover:text-[#0F172A]"
                          }`}
                        >
                          {occ}
                        </button>
                      );
                    })}
                  </div>

                  <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">

                  <button
                    type="button"
                    onClick={() =>
                      triggerFilterShimmer(() => setOnlyAvailable((v) => !v))
                    }
                    className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                      onlyAvailable
                        ? "border-[#0D9488] bg-[#0D9488] text-white"
                        : "border-[#0F172A]/12 bg-white text-[#475569]"
                    }`}
                  >
                    Available Today
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      triggerFilterShimmer(() => setUnder500((v) => !v))
                    }
                    className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                      under500
                        ? "border-[#0D9488] bg-[#0D9488] text-white"
                        : "border-[#0F172A]/12 bg-white text-[#475569]"
                    }`}
                  >
                    Budget ₹199–₹500
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      triggerFilterShimmer(() => setUnderBudget((v) => !v))
                    }
                    className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                      underBudget
                        ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                        : "border-[#0F172A]/12 bg-white text-[#475569]"
                    }`}
                  >
                    Under ₹1,000/hr
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      triggerFilterShimmer(() => setOnlySaved((v) => !v))
                    }
                    className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                      onlySaved
                        ? "border-rose-500 bg-rose-500 text-white"
                        : "border-[#0F172A]/12 bg-white text-[#475569]"
                    }`}
                  >
                    Saved ({favoriteIds.length})
                  </button>
                  </div>
                </div>

                {/* Companion Grid with Effect 12 Warm Skeleton Shimmer */}
                {isLoadingFilter ? (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    <CompanionCardSkeleton />
                    <CompanionCardSkeleton />
                    <CompanionCardSkeleton />
                    <CompanionCardSkeleton />
                  </div>
                ) : filteredCompanions.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredCompanions.map((companion) => (
                      <CompanionCard
                        key={companion.id}
                        companion={companion}
                        privacyMode={privacyMode}
                        isFavorite={favoriteIds.includes(companion.id)}
                        onToggleFavorite={toggleFavorite}
                        onSelect={setSelectedCompanion}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-[#0F172A]/10 bg-white p-8 text-center shadow-2xs">
                    <p className="text-sm font-bold text-[#0F172A]">
                      {onlySaved
                        ? "No saved companions yet"
                        : `No verified companions in ${selectedCity} yet`}
                    </p>
                    <p className="mt-1 text-xs text-[#475569]">
                      {onlySaved
                        ? "Tap the heart icon on any profile to save it here."
                        : "Only complete, KYC-verified profiles appear on Explore."}
                    </p>
                    {!onlySaved && selectedCity !== "All Cities" && (
                      <button
                        type="button"
                        onClick={() => handleJoinWaitlist(selectedCity)}
                        className={`mt-4 inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-semibold transition ${
                          waitlistCities.includes(selectedCity)
                            ? "bg-[#E6F7F5] text-[#0D9488]"
                            : "bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                        }`}
                      >
                        {waitlistCities.includes(selectedCity)
                          ? `You’re on the ${selectedCity} launch list ✓`
                          : `Notify Me When ${selectedCity} Launches`}
                      </button>
                    )}
                  </div>
                )}

                {/* Weekend Group Hangouts (Timeleft / Meetup style) */}
                <section className="rounded-3xl border border-[#0F172A]/10 bg-white p-5 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4F46E5]">
                        Group Hangouts • Safe Public Tables
                      </span>
                      <h2 className="mt-1.5 text-sm font-bold text-[#0F172A]">
                        Weekend Verified Group Meetups (4–6 Members)
                      </h2>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                    {[
                      {
                        id: "grp-coffee",
                        title: "Saturday Iced Coffee & Conversations",
                        meta: "Sat 5:00 PM • Public Cafe • 4–6 Verified Members",
                      },
                      {
                        id: "grp-movie",
                        title: "Sunday Cinema + Food Court Hangout",
                        meta: "Sun 4:30 PM • Central Mall • 4–6 Verified Members",
                      },
                    ].map((grp) => {
                      const joined = joinedGroups.includes(grp.id);
                      return (
                        <div
                          key={grp.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-[#0F172A]/8 bg-[#F7F8FA] p-3.5"
                        >
                          <div>
                            <p className="text-xs font-bold text-[#0F172A]">{grp.title}</p>
                            <p className="mt-0.5 text-[11px] text-[#475569]">{grp.meta}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleGroup(grp.id)}
                            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                              joined
                                ? "bg-[#0D9488] text-white"
                                : "bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                            }`}
                          >
                            {joined ? "RSVP’d ✓" : "Join Group"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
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
                companions={companionsList}
                chats={chats}
                initialCompanionId={chatTargetId}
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

          {/* Proper Full-Width Edge-to-Edge Website Footer */}
          <footer className="mt-auto w-full border-t border-[#0F172A]/8 bg-white px-4 py-6 pb-24 text-[11px] text-[#475569] dark:border-white/10 dark:bg-[#0D0D0D] md:px-6 md:pb-8 lg:px-12">
            <div className="grid grid-cols-1 gap-6 text-center md:grid-cols-3 md:text-left">
              <div className="space-y-1.5">
                <p className="text-sm font-bold text-[#0F172A]">
                  Vibe<span className="text-[#4F46E5]">Mate</span>
                </p>
                <p className="text-xs leading-relaxed">
                  ID-verified platonic companionship &amp; social partner platform. Public meetups only.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 font-semibold text-[#4F46E5] md:flex-col md:justify-start">
                <Link href="/legal#privacy" className="hover:underline">Privacy Policy</Link>
                <Link href="/legal#terms" className="hover:underline">Terms &amp; Conditions</Link>
                <Link href="/legal#refund-policy" className="hover:underline">Refund Policy</Link>
                <Link href="/contact" className="hover:underline">Contact Us</Link>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("search");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="text-left hover:underline"
                >
                  Request a City
                </button>
              </div>
              <div className="flex flex-col items-center gap-2 text-[#0F172A] md:items-start">
                <a
                  href="tel:+918045681200"
                  className="inline-flex items-center gap-1.5 font-medium hover:text-[#4F46E5]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#0D9488]" />
                  +91 80 4568 1200
                </a>
                <a
                  href="mailto:support@vibemate.in"
                  className="inline-flex items-center gap-1.5 font-medium hover:text-[#4F46E5]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#4F46E5]" />
                  support@vibemate.in
                </a>
                <p className="pt-1 text-[10px] text-[#475569]">
                  © 2026 VibeMate India. All rights reserved.
                </p>
              </div>
            </div>
          </footer>

          {/* Mobile App Bottom Navigation (Hidden on Desktop Browsers) */}
          <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#0F172A]/8 bg-[#F7F8FA]/85 px-4 py-2 backdrop-blur-xl md:hidden">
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
                    {((item.id === "bookings" && activeBookingsCount > 0) ||
                      (item.id === "chat" && activeChatsCount > 0)) && (
                      <span className="absolute right-2 top-1 z-10 h-2 w-2 rounded-full bg-[#4F46E5]" />
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Modals & Sheets */}
        <AnimatePresence>
          {selectedCompanion && !bookingTarget && (
            <ProfileDetailModal
              companion={selectedCompanion}
              privacyMode={privacyMode}
              isFavorite={favoriteIds.includes(selectedCompanion.id)}
              onToggleFavorite={toggleFavorite}
              onClose={() => setSelectedCompanion(null)}
              onBook={(comp) => setBookingTarget(comp)}
              onMessage={handleMessageCompanion}
              onBlockReport={handleBlockOrReport}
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
              onSuccess={(u) =>
                setCurrentUser({ name: u.name, phone: u.phone, role: u.role })
              }
            />
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
