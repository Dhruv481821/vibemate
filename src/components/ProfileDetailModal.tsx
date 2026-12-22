"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  Star,
  MapPin,
  Globe,
  CheckCircle2,
  Receipt,
  CalendarHeart,
  Coffee,
  Film,
  Footprints,
  Gamepad2,
  Music,
  Utensils,
  Ticket,
  BookOpen,
  Dumbbell,
  Heart,
  Flag,
  MessageCircle,
} from "lucide-react";

function getInterestIcon(label: string) {
  const v = label.toLowerCase();
  if (v.includes("coffee") || v.includes("cafe") || v.includes("chai") || v.includes("tea")) {
    return <Coffee className="h-3.5 w-3.5 text-[#4F46E5]" />;
  }
  if (v.includes("movie") || v.includes("cinema") || v.includes("film")) {
    return <Film className="h-3.5 w-3.5 text-[#4F46E5]" />;
  }
  if (v.includes("city") || v.includes("walk") || v.includes("tour") || v.includes("travel")) {
    return <Footprints className="h-3.5 w-3.5 text-[#4F46E5]" />;
  }
  if (v.includes("gam") || v.includes("esport") || v.includes("arcade")) {
    return <Gamepad2 className="h-3.5 w-3.5 text-[#4F46E5]" />;
  }
  if (v.includes("music") || v.includes("concert") || v.includes("sing")) {
    return <Music className="h-3.5 w-3.5 text-[#4F46E5]" />;
  }
  if (v.includes("food") || v.includes("dinner") || v.includes("lunch") || v.includes("brunch")) {
    return <Utensils className="h-3.5 w-3.5 text-[#4F46E5]" />;
  }
  if (v.includes("event") || v.includes("party") || v.includes("fest") || v.includes("comedy")) {
    return <Ticket className="h-3.5 w-3.5 text-[#4F46E5]" />;
  }
  if (v.includes("book") || v.includes("read") || v.includes("art")) {
    return <BookOpen className="h-3.5 w-3.5 text-[#4F46E5]" />;
  }
  if (v.includes("gym") || v.includes("fit") || v.includes("sport") || v.includes("run")) {
    return <Dumbbell className="h-3.5 w-3.5 text-[#4F46E5]" />;
  }
  return <Heart className="h-3.5 w-3.5 text-[#4F46E5]" />;
}
import { Companion } from "@/data/companions";
import { formatINR } from "@/lib/utils";

interface ProfileDetailModalProps {
  companion: Companion;
  privacyMode: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onClose: () => void;
  onBook: (companion: Companion) => void;
  onMessage?: (companion: Companion) => void;
  onBlockReport?: (companion: Companion) => void;
}

export function ProfileDetailModal({
  companion,
  privacyMode,
  isFavorite = false,
  onToggleFavorite,
  onClose,
  onBook,
  onMessage,
  onBlockReport,
}: ProfileDetailModalProps) {
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      {/* Effect 1: Magic Morph Shared-Element Container */}
      <motion.div
        layoutId={`card-${companion.id}`}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] bg-[#F7F8FA] shadow-2xl sm:rounded-[2rem]"
      >
        {/* Close & Save Buttons */}
        <div className="absolute right-4 top-4 z-30 flex items-center gap-2">
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(companion.id)}
              aria-label={isFavorite ? "Remove from saved" : "Save profile"}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65"
            >
              <Heart
                className={`h-4 w-4 ${isFavorite ? "fill-rose-500 text-rose-500" : "text-white"}`}
              />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="no-scrollbar flex-1 overflow-y-auto pb-28">
          {/* Hero Photo */}
          <div className="relative h-80 w-full bg-[#EEF1F6]">
            <motion.img
              layoutId={`photo-${companion.id}`}
              src={companion.photos[activePhoto]}
              alt={companion.name}
              className={`h-full w-full object-cover transition-all duration-300 ${
                privacyMode ? "blur-xl" : ""
              }`}
            />

            {/* Photo thumbnails */}
            {companion.photos.length > 1 && (
              <div className="absolute bottom-3 left-4 z-20 flex gap-2">
                {companion.photos.map((photo, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhoto(idx)}
                    className={`h-12 w-12 overflow-hidden rounded-xl border-2 transition ${
                      idx === activePhoto
                        ? "border-white scale-105 shadow-md"
                        : "border-white/50 opacity-75"
                    }`}
                  >
                    <img
                      src={photo}
                      alt={`${companion.name} gallery photo ${idx + 1}`}
                      className={`h-full w-full object-cover ${
                        privacyMode ? "blur-md" : ""
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#F7F8FA] via-[#F7F8FA]/30 to-transparent" />
          </div>

          <div className="px-5 pt-1">
            {/* Header Info */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                    {privacyMode ? `${companion.name.split(" ")[0]} •••` : companion.name},{" "}
                    <span className="font-normal text-[#475569]">{companion.age}</span>
                  </h2>
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-sm text-[#475569]">
                  <MapPin className="h-4 w-4 text-[#4F46E5]" />
                  <span>
                    {companion.area}, {companion.city}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-[#0F172A]/8 bg-white px-3 py-2 text-center shadow-xs">
                <div className="flex items-center justify-center gap-1 text-sm font-bold text-[#0F172A]">
                  <Star className="h-4 w-4 fill-[#4F46E5] text-[#4F46E5]" />
                  {companion.rating}
                </div>
                <p className="text-[11px] text-[#475569]">
                  {companion.reviewCount} reviews
                </p>
              </div>
            </div>

            {/* Trust Metrics Row */}
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-[#0F172A]/8 bg-white p-3">
                <p className="text-[11px] font-medium text-[#475569]">Reliability</p>
                <p className="mt-0.5 text-sm font-bold text-[#0D9488]">
                  {companion.reliabilityScore}% On-Time
                </p>
              </div>
              <div className="rounded-2xl border border-[#0F172A]/8 bg-white p-3">
                <p className="text-[11px] font-medium text-[#475569]">Bill Rule</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-[#0F172A]">
                  <Receipt className="h-3.5 w-3.5 text-[#4F46E5]" />
                  {companion.billRule}
                </p>
              </div>
              <div className="rounded-2xl border border-[#0F172A]/8 bg-white p-3">
                <p className="text-[11px] font-medium text-[#475569]">Languages</p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-semibold text-[#0F172A]">
                  <Globe className="h-3.5 w-3.5 shrink-0 text-[#4F46E5]" />
                  {companion.languages.join(", ")}
                </p>
              </div>
            </div>

            {/* Bio */}
            <div className="mt-5">
              <h3 className="text-sm font-semibold text-[#0F172A]">About</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                {companion.bio}
              </p>
              {companion.introGreeting && (
                <div className="mt-3 rounded-2xl border border-[#4F46E5]/15 bg-[#EEF2FF]/70 px-3.5 py-2.5 text-xs text-[#3730A3]">
                  <span className="font-semibold">Quick Intro: </span>
                  “{companion.introGreeting}”
                </div>
              )}
            </div>

            {/* Interests */}
            <div className="mt-5">
              <h3 className="text-sm font-semibold text-[#0F172A]">Vibe & Interests</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {companion.interests.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/8 bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A]"
                  >
                    {getInterestIcon(item)}
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Approved Public Meetup Spots */}
            <div className="mt-5 rounded-2xl border border-[#0D9488]/20 bg-[#E6F7F5]/60 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0D9488]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Approved Public Meetup Spots</span>
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-[#0F172A]/85">
                {companion.publicSpots.map((spot) => (
                  <li key={spot} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0D9488]" />
                    {spot}
                  </li>
                ))}
              </ul>
            </div>

            {/* Reviews */}
            <div className="mt-5">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Verified Guest Reviews
              </h3>
              <div className="mt-2.5 space-y-2.5">
                {companion.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-[#0F172A]/8 bg-white p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0F172A]">{rev.author}</span>
                      <span className="rounded-full bg-[#EEF1F6] px-2 py-0.5 text-[11px] text-[#475569]">
                        {rev.tag} • {rev.date}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#334155]">
                      “{rev.comment}”
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {onBlockReport && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => onBlockReport(companion)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Flag className="h-3.5 w-3.5" />
                  Report &amp; Block Profile
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Frosted Glass Booking Bar */}
        <div className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-[#0F172A]/8 bg-white/85 px-5 py-3.5 backdrop-blur-xl">
          <div>
            <p className="text-[11px] font-medium text-[#475569]">
              Escrow-Protected Rate
            </p>
            <p className="text-lg font-bold text-[#0F172A]">
              {formatINR(companion.hourlyRate)}
              <span className="text-xs font-normal text-[#475569]"> / hour</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onMessage && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => onMessage(companion)}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-[#0F172A]/15 bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] transition hover:border-[#4F46E5]/40"
              >
                <MessageCircle className="h-4 w-4 text-[#4F46E5]" />
                Chat
              </motion.button>
            )}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => onBook(companion)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#4F46E5] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#4F46E5]/25 transition hover:bg-[#4338CA]"
            >
              <CalendarHeart className="h-4 w-4" />
              Book Slot
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
