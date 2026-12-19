"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] px-4 text-center">
      <div className="max-w-sm rounded-3xl border border-[#0F172A]/10 bg-white p-6 shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-lg font-bold text-[#0F172A]">
          Something went wrong
        </h2>
        <p className="mt-1.5 text-xs text-[#475569]">
          An unexpected error occurred. No sensitive details were exposed.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#4F46E5] px-4 py-2.5 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-2xl border border-[#0F172A]/15 px-4 py-2.5 text-xs font-semibold text-[#0F172A]"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
