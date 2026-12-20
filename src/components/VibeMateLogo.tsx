"use client";

import React from "react";
import Link from "next/link";

interface VibeMateLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function VibeMateLogo({ size = "md", showTagline = false }: VibeMateLogoProps) {
  const iconDims =
    size === "sm" ? "h-9 w-9" : size === "lg" ? "h-12 w-12" : "h-10 w-10";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <Link
      href="/"
      aria-label="VibeMate Home"
      className="inline-flex items-center gap-2.5 select-none rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
    >
      {/* Custom Geometric Mark: Two Interlocking Companions forming a 'V' + Vibe Spark */}
      <div
        className={`relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81] shadow-sm shadow-[#4F46E5]/20 ${iconDims}`}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-[74%] w-[74%]"
          aria-hidden="true"
        >
          {/* Left Companion (Guest) */}
          <circle cx="13.5" cy="11.5" r="3.2" fill="#FFFFFF" />
          <path
            d="M9.5 17.5C9.5 16.4 10.4 15.5 11.5 15.5H13.2C14.1 15.5 14.9 16.0 15.3 16.8L20 27.5"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Right Companion (Mate) */}
          <circle cx="26.5" cy="11.5" r="3.2" fill="#2DD4BF" />
          <path
            d="M30.5 17.5C30.5 16.4 29.6 15.5 28.5 15.5H26.8C25.9 15.5 25.1 16.0 24.7 16.8L20 27.5"
            stroke="#2DD4BF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Center Vibe / Connection Spark */}
          <path
            d="M17.5 13.5C18.8 11.8 21.2 11.8 22.5 13.5"
            stroke="#818CF8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="20" cy="27.5" r="2.2" fill="#818CF8" />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={`font-bold tracking-tight text-[#0F172A] ${textSize}`}
        >
          Vibe<span className="text-[#4F46E5]">Mate</span>
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#475569]">
            Verified Companionship
          </span>
        )}
      </div>
    </Link>
  );
}
