"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatINR } from "@/lib/utils";

/**
 * Effect 10: Rolling Number Price Counter
 * Smoothly animates numeric price changes with a vertical digit roll.
 */
export function RollingPrice({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  const formatted = formatINR(displayValue);

  return (
    <span className={`inline-flex overflow-hidden tabular-nums ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={formatted}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
          className="inline-block"
        >
          {formatted}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Effect 12: Warm Skeleton Shimmer
 */
export function CompanionCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-[#0F172A]/8 bg-white p-3 shadow-sm">
      <div className="skeleton-warm h-64 w-full rounded-2xl" />
      <div className="mt-3.5 space-y-2.5 px-1">
        <div className="flex items-center justify-between">
          <div className="skeleton-warm h-5 w-36 rounded-lg" />
          <div className="skeleton-warm h-5 w-14 rounded-lg" />
        </div>
        <div className="skeleton-warm h-4 w-4/5 rounded-lg" />
        <div className="flex gap-2 pt-1">
          <div className="skeleton-warm h-6 w-20 rounded-full" />
          <div className="skeleton-warm h-6 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}
