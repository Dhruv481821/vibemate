"use client";

import React, { useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  ShieldCheck,
  Star,
  MapPin,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  Heart,
} from "lucide-react";
import { Companion } from "@/data/companions";
import { formatINR } from "@/lib/utils";

interface CompanionCardProps {
  companion: Companion;
  privacyMode: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onSelect: (companion: Companion) => void;
}

export function CompanionCard({
  companion,
  privacyMode,
  isFavorite = false,
  onToggleFavorite,
  onSelect,
}: CompanionCardProps) {
  const [photoIndex, setPhotoIndex] = useState(0);

  // Effect 2: Subtle 3D Tilt & Soft Shadow Lift
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [4, -4]), {
    stiffness: 260,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-4, 4]), {
    stiffness: 260,
    damping: 24,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const nextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev + 1) % companion.photos.length);
  };

  const prevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((prev) =>
      prev === 0 ? companion.photos.length - 1 : prev - 1
    );
  };

  return (
    <motion.article
      layoutId={`card-${companion.id}`}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(companion)}
      className="group relative cursor-pointer overflow-hidden rounded-3xl border border-[#0F172A]/8 bg-white p-2.5 shadow-[0_8px_30px_rgb(15,23,42,0.05)] transition-shadow duration-300 hover:shadow-[0_18px_40px_rgb(79,70,229,0.12)]"
    >
      {/* Effect 3: Swipeable / Tappable Story-Style Photo Stack */}
      <div className="relative h-72 w-full overflow-hidden rounded-2xl bg-[#EEF1F6]">
        {/* Story progress bars */}
        {companion.photos.length > 1 && (
          <div className="absolute inset-x-3 top-2.5 z-20 flex gap-1.5">
            {companion.photos.map((_, idx) => (
              <div
                key={idx}
                className="h-1 flex-1 overflow-hidden rounded-full bg-white/35 backdrop-blur-sm"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    idx === photoIndex ? "w-full bg-white" : "w-0 bg-white/60"
                  }`}
                />
              </div>
            ))}
          </div>
        )}

        {/* Photo with Effect 1 layoutId & Effect 8 Discreet Privacy Blur */}
        <motion.img
          layoutId={`photo-${companion.id}`}
          src={companion.photos[photoIndex]}
          alt={companion.name}
          className={`h-full w-full object-cover transition-all duration-500 ${
            privacyMode ? "scale-105 blur-xl brightness-90" : "group-hover:scale-[1.03]"
          }`}
        />

        {privacyMode && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0F172A]/20 text-white backdrop-blur-xs">
            <EyeOff className="h-6 w-6 opacity-90" />
            <span className="mt-1.5 text-xs font-medium tracking-wide">
              Discreet Mode Active
            </span>
          </div>
        )}

        {/* Left / Right Photo Tap Zones */}
        {companion.photos.length > 1 && !privacyMode && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={prevPhoto}
              className="absolute left-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white opacity-85 backdrop-blur-md transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={nextPhoto}
              className="absolute right-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white opacity-85 backdrop-blur-md transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Top-left Status & Effect 7: Live Pulse */}
        <div className="absolute left-3 top-6 z-20 flex flex-wrap items-center gap-1.5">
          {companion.availableNow && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] shadow-sm backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0D9488] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0D9488]" />
              </span>
              Available Today
            </span>
          )}
        </div>

        {/* Top-right Save / Favorite Heart */}
        {onToggleFavorite && (
          <button
            type="button"
            aria-label={isFavorite ? "Remove from saved" : "Save profile"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(companion.id);
            }}
            className="absolute right-3 top-6 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:scale-105"
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? "fill-rose-500 text-rose-500" : "text-white"}`}
            />
          </button>
        )}

        {/* Bottom gradient + Price Pill */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between bg-gradient-to-t from-black/70 via-black/25 to-transparent p-3.5 pt-10 text-white">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-white/90">
              <MapPin className="h-3.5 w-3.5 text-[#A5B4FC]" />
              <span>
                {companion.area}, {companion.city}
              </span>
            </div>
          </div>
          <div className="rounded-2xl bg-white/95 px-3 py-1.5 text-right text-[#0F172A] shadow-md backdrop-blur-md">
            <span className="text-sm font-bold">{formatINR(companion.hourlyRate)}</span>
            <span className="text-[11px] font-medium text-[#475569]">/hr</span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="px-1.5 pb-1.5 pt-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold tracking-tight text-[#0F172A]">
            {privacyMode ? `${companion.name.split(" ")[0]} •••` : companion.name},{" "}
            <span className="font-normal text-[#475569]">{companion.age}</span>
          </h3>
          <div className="flex items-center gap-1 rounded-full bg-[#EEF2FF] px-2 py-0.5 text-xs font-semibold text-[#3730A3]">
            <Star className="h-3.5 w-3.5 fill-[#4F46E5] text-[#4F46E5]" />
            <span>{companion.rating}</span>
            <span className="font-normal text-[#475569]">({companion.reviewCount})</span>
          </div>
        </div>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#475569]">
          {companion.headline}
        </p>

        {/* Interest Pills */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {companion.interests.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#EEF1F6] px-2.5 py-1 text-[11px] font-medium text-[#334155]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
