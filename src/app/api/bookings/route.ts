import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/db";
import { createEscrowOrder } from "@/lib/integrations";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { getStore } from "@/lib/store";

export async function GET() {
  const store = getStore();
  return NextResponse.json({ bookings: store.bookings });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`booking:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many booking requests. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }
  const body = await req.json();
  const store = getStore();

  const companion = store.companions.find((c) => c.id === body.companionId);
  if (!companion) {
    return NextResponse.json({ error: "Companion not found" }, { status: 404 });
  }

  const hours = Number(body.hours || 2);
  if (![2, 3, 4, 6].includes(hours)) {
    return NextResponse.json(
      { error: "Invalid duration. Allowed: 2, 3, 4, or 6 hours." },
      { status: 400 }
    );
  }

  const requestedSpot = String(body.spot || companion.publicSpots[0]);
  if (!companion.publicSpots.includes(requestedSpot)) {
    return NextResponse.json(
      { error: "Meetup spot must be an approved public venue." },
      { status: 400 }
    );
  }

  const companionFee = companion.hourlyRate * hours;
  // 20% platform commission + safety escrow structure
  const platformFee = Math.round(companionFee * 0.2);
  const totalAmount = companionFee + Math.round(companionFee * 0.1);

  const bookingId = `VM-${Math.floor(1000 + Math.random() * 9000)}`;
  const escrow = await createEscrowOrder({
    bookingId,
    totalAmountINR: totalAmount,
  });

  const booking = {
    id: bookingId,
    companionId: companion.id,
    companionName: companion.name,
    companionPhoto: companion.photos[0],
    city: companion.city,
    spot: String(body.spot || companion.publicSpots[0]),
    dateLabel: String(body.dateLabel || "Today"),
    timeSlot: String(body.timeSlot || `4:00 PM (${hours}h)`),
    hours,
    totalAmount,
    status: "upcoming" as const,
    otpCode: String(Math.floor(1000 + Math.random() * 9000)),
    checkedIn: false,
    platformFee,
  };

  store.bookings.unshift(booking);

  const sql = getNeonSql();
  if (sql) {
    try {
      await sql`
        INSERT INTO vm_bookings (id, companion_id, companion_name, spot, date_label, time_slot, hours, total_amount, status, otp_code, checked_in)
        VALUES (${booking.id}, ${booking.companionId}, ${booking.companionName}, ${booking.spot}, ${booking.dateLabel}, ${booking.timeSlot}, ${booking.hours}, ${booking.totalAmount}, ${booking.status}, ${booking.otpCode}, ${booking.checkedIn})
      `;
    } catch {
      // Non-blocking fallback
    }
  }

  return NextResponse.json({ ok: true, booking, escrow });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const store = getStore();
  const { id, action } = body;

  const allowedActions = ["checkin", "complete", "accept", "reject", "cancel"];
  if (!allowedActions.includes(String(action))) {
    return NextResponse.json({ error: "Invalid booking action" }, { status: 400 });
  }

  const booking = store.bookings.find((b) => b.id === id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (action === "checkin") {
    const providedPin = String(body.pin || "").trim();
    if (!providedPin || providedPin !== booking.otpCode) {
      return NextResponse.json(
        { error: "Invalid 4-digit Meetup Start PIN. Both parties must verify the PIN in person." },
        { status: 400 }
      );
    }
    booking.status = "active";
    booking.checkedIn = true;
  } else if (action === "accept") {
    booking.status = "active";
  } else if (action === "complete") {
    booking.status = "completed";
  } else if (action === "reject") {
    store.bookings = store.bookings.filter((b) => b.id !== id);
    return NextResponse.json({ ok: true, refunded: true, id });
  } else if (action === "cancel") {
    const hoursBefore = Number(body.hoursBefore ?? 24);
    const refundPct = hoursBefore >= 24 ? 100 : hoursBefore >= 6 ? 50 : 0;
    const refundAmount = Math.round((booking.totalAmount * refundPct) / 100);
    store.bookings = store.bookings.filter((b) => b.id !== id);
    return NextResponse.json({
      ok: true,
      cancelled: true,
      id,
      refundPct,
      refundAmount,
    });
  }

  const sql = getNeonSql();
  if (sql) {
    try {
      await sql`
        UPDATE vm_bookings
        SET status = ${booking.status}, checked_in = ${booking.checkedIn}
        WHERE id = ${booking.id}
      `;
    } catch {
      // Non-blocking fallback
    }
  }

  return NextResponse.json({ ok: true, booking });
}
