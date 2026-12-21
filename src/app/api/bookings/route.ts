import { NextRequest, NextResponse } from "next/server";
import { ensureNeonTables, getNeonSql } from "@/lib/db";
import { createEscrowOrder } from "@/lib/integrations";
import {
  checkRateLimit,
  getClientIp,
  getServerSession,
  verifySameOrigin,
} from "@/lib/security";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const store = getStore();
  const sql = await ensureNeonTables();
  if (sql) {
    try {
      await sql`ALTER TABLE vm_bookings ADD COLUMN IF NOT EXISTS guest_user_id TEXT`;
      const rows = await sql`SELECT * FROM vm_bookings ORDER BY created_at DESC`;
      const existingIds = new Set(store.bookings.map((b) => b.id));
      for (const r of rows) {
        const id = String(r.id);
        if (!existingIds.has(id)) {
          const comp = store.companions.find((c) => c.id === String(r.companion_id));
          store.bookings.push({
            id,
            guestUserId: r.guest_user_id ? String(r.guest_user_id) : undefined,
            companionId: String(r.companion_id),
            companionName: String(r.companion_name),
            companionPhoto:
              comp?.photos[0] ||
              "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=75&fm=webp",
            city: (comp?.city || "Bengaluru") as "Bengaluru" | "Mumbai" | "Delhi NCR",
            spot: String(r.spot),
            dateLabel: String(r.date_label),
            timeSlot: String(r.time_slot),
            hours: Number(r.hours),
            totalAmount: Number(r.total_amount),
            status: (r.status === "active" || r.status === "completed" ? r.status : "upcoming") as
              | "upcoming"
              | "active"
              | "completed",
            otpCode: String(r.otp_code),
            checkedIn: Boolean(r.checked_in),
          });
        }
      }
    } catch {
      // Non-blocking fallback
    }
  }
  const visibleBookings =
    session.role === "ADMIN"
      ? store.bookings
      : store.bookings.filter((b) => b.guestUserId === session.userId);

  return NextResponse.json(
    { bookings: visibleBookings },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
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
    guestUserId: session.userId,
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
      await sql`ALTER TABLE vm_bookings ADD COLUMN IF NOT EXISTS guest_user_id TEXT`;
      await sql`
        INSERT INTO vm_bookings (id, guest_user_id, companion_id, companion_name, spot, date_label, time_slot, hours, total_amount, status, otp_code, checked_in)
        VALUES (${booking.id}, ${booking.guestUserId}, ${booking.companionId}, ${booking.companionName}, ${booking.spot}, ${booking.dateLabel}, ${booking.timeSlot}, ${booking.hours}, ${booking.totalAmount}, ${booking.status}, ${booking.otpCode}, ${booking.checkedIn})
      `;
    } catch {
      // Non-blocking fallback
    }
  }

  return NextResponse.json({ ok: true, booking, escrow });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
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
  if (session.role !== "ADMIN" && booking.guestUserId !== session.userId) {
    return NextResponse.json(
      { error: "Forbidden: You do not own this booking." },
      { status: 403 }
    );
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
    const sql = getNeonSql();
    if (sql) {
      try {
        await sql`DELETE FROM vm_bookings WHERE id = ${id}`;
      } catch {
        // Non-blocking fallback
      }
    }
    return NextResponse.json({ ok: true, refunded: true, id });
  } else if (action === "cancel") {
    const hoursBefore = Number(body.hoursBefore ?? 24);
    const refundPct = hoursBefore >= 24 ? 100 : hoursBefore >= 6 ? 50 : 0;
    const refundAmount = Math.round((booking.totalAmount * refundPct) / 100);
    store.bookings = store.bookings.filter((b) => b.id !== id);
    const sql = getNeonSql();
    if (sql) {
      try {
        await sql`DELETE FROM vm_bookings WHERE id = ${id}`;
      } catch {
        // Non-blocking fallback
      }
    }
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
