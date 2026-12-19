import React from "react";
import Link from "next/link";
import { Compass, ArrowLeft } from "lucide-react";
import { VibeMateLogo } from "@/components/VibeMateLogo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8FA] px-4 text-center">
      <VibeMateLogo size="md" />
      <div className="mt-6 max-w-md rounded-3xl border border-[#0F172A]/10 bg-white p-8 shadow-xs">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#4F46E5]">
          <Compass className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-[#0F172A]">404 — Page Not Found</h1>
        <p className="mt-2 text-xs leading-relaxed text-[#475569]">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-5 flex justify-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#4F46E5] px-5 py-3 text-xs font-semibold text-white shadow-sm hover:bg-[#4338CA]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Explore
          </Link>
          <Link
            href="/contact"
            className="rounded-2xl border border-[#0F172A]/15 bg-white px-4 py-3 text-xs font-semibold text-[#0F172A]"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
