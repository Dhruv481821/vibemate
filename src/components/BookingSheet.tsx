"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  X,
  MapPin,
  Clock,
  ShieldCheck,
  Lock,
  Calendar,
} from "lucide-react";
import { BookingItem, Companion, OCCASIONS } from "@/data/companions";
import { RollingPrice } from "./RollingPrice";
import { formatINR } from "@/lib/utils";

interface BookingSheetProps {
  companion: Companion;
  vibePassActive?: boolean;
  onClose: () => void;
  onConfirm: (booking: BookingItem) => void;
}

const DURATIONS = [2, 3, 4, 6];
const TIME_SLOTS = ["1:00 PM", "4:00 PM", "6:30 PM", "8:00 PM"];

function getUpcomingDates(count = 7): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    if (i === 0) {
      out.push("Today");
    } else if (i === 1) {
      out.push("Tomorrow");
    } else {
      const d = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
      out.push(
        d.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
        })
      );
    }
  }
  return out;
}

const DATES = getUpcomingDates(7);

export function BookingSheet({
  companion,
  vibePassActive = false,
  onClose,
  onConfirm,
}: BookingSheetProps) {
  const [hours, setHours] = useState(2);
  const [selectedDate, setSelectedDate] = useState(DATES[0]);
  const [selectedTime, setSelectedTime] = useState(TIME_SLOTS[1]);
  const [selectedSpot, setSelectedSpot] = useState(companion.publicSpots[0]);
  const [selectedOccasion, setSelectedOccasion] = useState<string>(OCCASIONS[1]);
  const [pledgeAccepted, setPledgeAccepted] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const companionFee = companion.hourlyRate * hours;
  const safetyFee = vibePassActive ? 0 : Math.round(companionFee * 0.1);
  const totalAmount = companionFee + safetyFee;

  const handleConfirm = async () => {
    if (!pledgeAccepted || isConfirmed) return;
    setIsConfirmed(true);

    // Effect 11: Minimal warm confetti burst
    try {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.72 },
        colors: ["#4F46E5", "#0D9488", "#A5B4FC", "#0F172A"],
      });
    } catch {
      // ignore confetti errors in non-DOM test environments
    }

    let createdBooking: BookingItem = {
      id: `VM-${Math.floor(1000 + Math.random() * 9000)}`,
      companionId: companion.id,
      companionName: companion.name,
      companionPhoto: companion.photos[0],
      city: companion.city,
      spot: selectedSpot,
      dateLabel: selectedDate,
      timeSlot: `${selectedTime} (${hours}h) • ${selectedOccasion}`,
      hours,
      totalAmount,
      status: "upcoming",
      otpCode: String(Math.floor(1000 + Math.random() * 9000)),
      checkedIn: false,
    };

    let openedRazorpay = false;
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companionId: companion.id,
          hours,
          spot: selectedSpot,
          dateLabel: selectedDate,
          timeSlot: `${selectedTime} (${hours}h) • ${selectedOccasion}`,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.booking) {
          createdBooking = { ...data.booking, totalAmount };
        }
        if (
          data.escrow?.mode === "live" &&
          data.escrow?.data?.orderId &&
          data.escrow?.data?.keyId
        ) {
          openedRazorpay = true;
          const loadScript = () =>
            new Promise<boolean>((resolve) => {
              if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
                resolve(true);
                return;
              }
              const s = document.createElement("script");
              s.src = "https://checkout.razorpay.com/v1/checkout.js";
              s.onload = () => resolve(true);
              s.onerror = () => resolve(false);
              document.body.appendChild(s);
            });
          const ready = await loadScript();
          if (ready && (window as unknown as { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay) {
            const Rzp = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
            new Rzp({
              key: data.escrow.data.keyId,
              amount: totalAmount * 100,
              currency: "INR",
              name: "VibeMate",
              description: `Escrow Booking with ${companion.name}`,
              order_id: data.escrow.data.orderId,
              theme: { color: "#4F46E5" },
              handler: () => onConfirm(createdBooking),
            }).open();
            return;
          }
        }
      }
    } catch {
      // Fallback to local booking object if offline
    }

    if (!openedRazorpay) {
      setTimeout(() => {
        onConfirm(createdBooking);
      }, 650);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      {/* Effect 6: Draggable Bottom Sheet */}
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 320 }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.45 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 450) {
            onClose();
          }
        }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-[2rem] bg-[#F7F8FA] px-5 pb-6 pt-3 shadow-2xl sm:rounded-[2rem]"
      >
        {/* Drag Handle */}
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#0F172A]/15" />

        {isConfirmed ? (
          /* Effect 11: Animated SVG Checkmark Draw Success State */
          <div className="flex flex-col items-center py-10 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#E6F7F5]">
              <svg
                viewBox="0 0 52 52"
                className="h-12 w-12 text-[#0D9488]"
                fill="none"
              >
                <motion.path
                  d="M14 27L22 35L38 17"
                  stroke="currentColor"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                />
              </svg>
            </div>
            <h3 className="mt-4 text-xl font-bold text-[#0F172A]">
              Slot Requested & Escrow Locked!
            </h3>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#475569]">
              {companion.name} will confirm within 2 hours. Payment is safely
              held in escrow until meetup check-out.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Book {companion.name.split(" ")[0]}
                </h3>
                <p className="text-xs text-[#475569]">
                  100% Platonic • Public Place Only • Escrow Protected
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking sheet"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF1F6] text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="no-scrollbar mt-4 max-h-[68vh] space-y-4 overflow-y-auto pr-0.5">
              {/* Occasion / Purpose Selector (India Market Demand) */}
              <div>
                <label className="text-xs font-semibold text-[#0F172A]">
                  Meetup Occasion
                </label>
                <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1">
                  {OCCASIONS.filter((o) => o !== "All Occasions").map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setSelectedOccasion(occ)}
                      className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                        selectedOccasion === occ
                          ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                          : "border-[#0F172A]/10 bg-white text-[#0F172A]"
                      }`}
                    >
                      {occ}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration Selector */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                  <Clock className="h-3.5 w-3.5 text-[#4F46E5]" />
                  Select Duration
                </label>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {DURATIONS.map((h) => (
                    <motion.button
                      key={h}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setHours(h)}
                      className={`rounded-2xl border py-2.5 text-xs font-semibold transition ${
                        hours === h
                          ? "border-[#4F46E5] bg-[#4F46E5] text-white shadow-sm"
                          : "border-[#0F172A]/10 bg-white text-[#0F172A]"
                      }`}
                    >
                      {h} Hours
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                    <Calendar className="h-3.5 w-3.5 text-[#4F46E5]" />
                    Date
                  </label>
                  <select
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#0F172A]/10 bg-white px-3 py-2.5 text-xs font-medium text-[#0F172A] outline-none focus:border-[#4F46E5]"
                  >
                    {DATES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                    <Clock className="h-3.5 w-3.5 text-[#4F46E5]" />
                    Start Time
                  </label>
                  <select
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#0F172A]/10 bg-white px-3 py-2.5 text-xs font-medium text-[#0F172A] outline-none focus:border-[#4F46E5]"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Public Meetup Spot */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                  <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                  Verified Public Meetup Spot
                </label>
                <div className="mt-2 space-y-1.5">
                  {companion.publicSpots.map((spot) => (
                    <button
                      key={spot}
                      type="button"
                      onClick={() => setSelectedSpot(spot)}
                      className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                        selectedSpot === spot
                          ? "border-[#0D9488] bg-[#E6F7F5] text-[#0D9488]"
                          : "border-[#0F172A]/10 bg-white text-[#0F172A]"
                      }`}
                    >
                      <span>{spot}</span>
                      {selectedSpot === spot && (
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Escrow Price Breakdown with Effect 10 Rolling Counter */}
              <div className="rounded-2xl border border-[#0F172A]/8 bg-white p-4">
                <div className="flex justify-between text-xs text-[#475569]">
                  <span>
                    Companion Fee ({hours}h × {formatINR(companion.hourlyRate)})
                  </span>
                  <RollingPrice value={companionFee} className="font-medium text-[#0F172A]" />
                </div>
                <div className="mt-1.5 flex justify-between text-xs text-[#475569]">
                  <span>
                    Safety, KYC & Escrow Protection{" "}
                    {vibePassActive ? "(VibePass Free)" : "(10%)"}
                  </span>
                  <RollingPrice value={safetyFee} className="font-medium text-[#0F172A]" />
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[#0F172A]/8 pt-3">
                  <div>
                    <span className="text-sm font-bold text-[#0F172A]">
                      Total Payable (All-Inclusive)
                    </span>
                    <p className="text-[10px] text-[#475569]">
                      No hidden fees • Gateway & taxes included
                    </p>
                  </div>
                  <RollingPrice
                    value={totalAmount}
                    className="text-lg font-bold text-[#4F46E5]"
                  />
                </div>
              </div>

              {/* Platonic Pledge */}
              <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl bg-[#EEF2FF]/70 p-3 text-xs text-[#334155]">
                <input
                  type="checkbox"
                  checked={pledgeAccepted}
                  onChange={(e) => setPledgeAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#4F46E5]"
                />
                <span>
                  I agree to VibeMate’s{" "}
                  <Link href="/legal#terms" className="font-semibold text-[#4F46E5] underline">
                    100% Platonic & Public Places Only
                  </Link>{" "}
                  policy. Bill rule: <strong>{companion.billRule}</strong>.
                </span>
              </label>
            </div>

            {/* Confirm CTA */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              disabled={!pledgeAccepted}
              onClick={handleConfirm}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#4F46E5] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#4F46E5]/25 transition hover:bg-[#4338CA] disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              Pay <RollingPrice value={totalAmount} /> into Escrow
            </motion.button>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
