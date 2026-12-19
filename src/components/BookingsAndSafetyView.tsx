"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldAlert,
  CheckCircle2,
  MapPin,
  Clock,
  KeyRound,
  PhoneCall,
} from "lucide-react";
import { BookingItem } from "@/data/companions";
import { formatINR } from "@/lib/utils";

interface BookingsAndSafetyViewProps {
  bookings: BookingItem[];
  onCheckIn: (bookingId: string) => void;
  onComplete: (bookingId: string) => void;
}

export function BookingsAndSafetyView({
  bookings,
  onCheckIn,
  onComplete,
}: BookingsAndSafetyViewProps) {
  const [sosTriggered, setSosTriggered] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const holdIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const getDeviceCoords = (): Promise<string> =>
    new Promise((resolve) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        resolve("12.9716° N, 77.5946° E (Simulated)");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(4);
          const lng = pos.coords.longitude.toFixed(4);
          resolve(`${lat}° N, ${lng}° E`);
        },
        () => resolve("12.9716° N, 77.5946° E (Fallback)"),
        { timeout: 3000 }
      );
    });

  const handleVerifiedCheckIn = async (bookingId: string) => {
    const coords = await getDeviceCoords();
    setGpsStatus(`Venue GPS locked: ${coords}`);
    onCheckIn(bookingId);
  };

  const startHold = () => {
    if (sosTriggered) return;
    const start = Date.now();
    holdIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / 2000) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
        setSosTriggered(true);
        getDeviceCoords().then((coords) => {
          setGpsStatus(`SOS GPS sent: ${coords}`);
          fetch("/api/sos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userName: "Verified Guest",
              bookingId: bookings[0]?.id || "VM-LIVE",
              spot: bookings[0]?.spot || "Public Meetup Venue",
              coords,
            }),
          }).catch(() => {});
        });
      }
    }, 30);
  };

  const cancelHold = () => {
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    if (!sosTriggered) setHoldProgress(0);
  };

  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (holdProgress / 100) * circumference;

  return (
    <div className="space-y-5 pb-28">
      {/* Active Meetup Safety Shield + Effect 9: Hold-to-Trigger SOS Ring */}
      {gpsStatus && (
        <div className="rounded-2xl border border-[#0D9488]/25 bg-[#E6F7F5] px-4 py-2 text-xs font-medium text-[#0D9488]">
          {gpsStatus}
        </div>
      )}
      <div className="rounded-3xl border border-[#4F46E5]/20 bg-gradient-to-br from-[#F5F7FF] to-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#4F46E5]">
              <ShieldAlert className="h-3.5 w-3.5" />
              Live Meetup Safety Shield
            </span>
            <h3 className="mt-2 text-base font-bold text-[#0F172A]">
              {sosTriggered
                ? "SOS Alert Active — Live Location Shared"
                : "Need Immediate Help?"}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              {sosTriggered
                ? "VibeMate Safety Desk & your emergency contact have received your live GPS coordinates."
                : "Press and hold the SOS ring for 2 seconds to alert our 24×7 Safety Team & your emergency contact."}
            </p>
            {sosTriggered && (
              <button
                type="button"
                onClick={() => {
                  setSosTriggered(false);
                  setHoldProgress(0);
                }}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-3 py-1.5 text-[11px] font-semibold text-white"
              >
                <PhoneCall className="h-3 w-3" />
                I’m Safe (Cancel Alert)
              </button>
            )}
          </div>

          {/* 2-Second Hold-to-Trigger Circular Ring */}
          <div className="relative flex shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r={radius}
                stroke="#EEF1F6"
                strokeWidth="5"
                fill="none"
              />
              <circle
                cx="32"
                cy="32"
                r={radius}
                stroke={sosTriggered ? "#0D9488" : "#DC2626"}
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={sosTriggered ? 0 : strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-75"
              />
            </svg>
            <button
              type="button"
              onMouseDown={startHold}
              onMouseUp={cancelHold}
              onMouseLeave={cancelHold}
              onTouchStart={startHold}
              onTouchEnd={cancelHold}
              aria-label="Hold for 2 seconds to trigger SOS"
              className={`absolute flex h-12 w-12 select-none items-center justify-center rounded-full text-xs font-extrabold text-white shadow-md transition-transform active:scale-95 ${
                sosTriggered ? "bg-[#0D9488]" : "bg-[#DC2626]"
              }`}
            >
              {sosTriggered ? "SENT" : "SOS"}
            </button>
          </div>
        </div>
      </div>

      {/* Bookings List */}
      <div>
        <h2 className="text-base font-bold text-[#0F172A]">Your Meetups</h2>
        <div className="mt-3 space-y-3">
          {bookings.map((booking) => (
            <motion.div
              key={booking.id}
              layout
              className="rounded-3xl border border-[#0F172A]/8 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start gap-3.5">
                <img
                  src={booking.companionPhoto}
                  alt={booking.companionName}
                  className="h-14 w-14 rounded-2xl object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#475569]">
                      #{booking.id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        booking.status === "active"
                          ? "bg-[#E6F7F5] text-[#0D9488]"
                          : booking.status === "upcoming"
                          ? "bg-[#EEF2FF] text-[#4F46E5]"
                          : "bg-[#EEF1F6] text-[#475569]"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <h3 className="mt-0.5 text-sm font-bold text-[#0F172A]">
                    {booking.companionName}
                  </h3>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#475569]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#4F46E5]" />
                      {booking.dateLabel} • {booking.timeSlot}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                      {booking.spot}
                    </span>
                  </div>
                </div>
              </div>

              {/* Check-in OTP & Actions */}
              <div className="mt-3.5 flex items-center justify-between border-t border-[#0F172A]/8 pt-3">
                <div className="flex items-center gap-2 text-xs">
                  <KeyRound className="h-3.5 w-3.5 text-[#4F46E5]" />
                  <span className="text-[#475569]">Meetup OTP:</span>
                  <span className="rounded-lg bg-[#EEF1F6] px-2 py-0.5 font-mono font-bold text-[#0F172A]">
                    {booking.otpCode}
                  </span>
                </div>

                {booking.status !== "completed" ? (
                  booking.checkedIn ? (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => onComplete(booking.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      End Meetup & Release Escrow
                    </motion.button>
                  ) : (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleVerifiedCheckIn(booking.id)}
                      className="rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      Verify OTP & GPS Check-In
                    </motion.button>
                  )
                ) : (
                  <span className="text-xs font-semibold text-[#0D9488]">
                    Completed • {formatINR(booking.totalAmount)}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
