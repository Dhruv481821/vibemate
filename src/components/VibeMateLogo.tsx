"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

interface VibeMateLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function VibeMateLogo({ size = "md", showTagline = false }: VibeMateLogoProps) {
  const iconDims =
    size === "sm" ? "h-8 w-8" : size === "lg" ? "h-11 w-11" : "h-9 w-9";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <Link
      href="/"
      aria-label="VibeMate Home"
      className="inline-flex items-center gap-2.5 select-none rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
    >
      {/* Custom Geometric Emblem: Interlocking V-shield + Indigo Spark */}
      <div
        className={`relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F46E5] via-[#4338CA] to-[#312E81] shadow-sm shadow-[#4F46E5]/25 ${iconDims}`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-[64%] w-[64%]"
          aria-hidden="true"
        >
          <path
            d="M8.5 11.5L18 27.5L27.5 11.5"
            stroke="white"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="10.5" r="2.8" fill="#E0E7FF" />
          <path
            d="M14.5 17.5L18 22.5L21.5 17.5"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span
          className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#0D9488] ring-2 ring-[#F7F8FA]"
          title="ID-Verified Platform"
        >
          <ShieldCheck className="h-2.5 w-2.5 text-white" strokeWidth={3} />
        </span>
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={`font-semibold tracking-tight text-[#0F172A] ${textSize}`}
        >
          Vibe<span className="text-[#4F46E5]">Mate</span>
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#475569]">
            Platonic • Verified
          </span>
        )}
      </div>
    </Link>
  );
}
