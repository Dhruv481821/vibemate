import { NextRequest, NextResponse } from "next/server";
import { ensureNeonTables } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  getServerSession,
  verifySameOrigin,
} from "@/lib/security";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const store = getStore();
  const companionId = req.nextUrl.searchParams.get("companionId") || "";
  const companion =
    (companionId
      ? store.companions.find((c) => c.id === companionId)
      : store.companions[0]) ?? null;

  if (!companion) {
    return NextResponse.json({
      companion: null,
      companions: [],
      bookings: [],
      wallet: { releasedPayout: 0, escrowPending: 0, platformCommissionRate: 20 },
      integrations: {
        smsOtp: Boolean(process.env.MSG91_AUTH_KEY),
        kycProvider: Boolean(process.env.CASHFREE_CLIENT_ID),
        escrowGateway: Boolean(process.env.RAZORPAY_KEY_ID),
      },
    });
  }

  const myBookings = store.bookings.filter(
    (b) => b.companionId === companion.id
  );

  const completedTotal = myBookings
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => sum + b.totalAmount, 0);
  const escrowHeldTotal = myBookings
    .filter((b) => b.status === "active" || b.status === "upcoming")
    .reduce((sum, b) => sum + b.totalAmount, 0);

  return NextResponse.json({
    companion,
    companions: store.companions.map((c) => ({ id: c.id, name: c.name, city: c.city })),
    bookings: myBookings,
    wallet: {
      releasedPayout: Math.round(completedTotal * 0.8),
      escrowPending: Math.round(escrowHeldTotal * 0.8),
      platformCommissionRate: 20,
    },
    integrations: {
      smsOtp: Boolean(process.env.MSG91_AUTH_KEY),
      kycProvider: Boolean(process.env.CASHFREE_CLIENT_ID),
      escrowGateway: Boolean(process.env.RAZORPAY_KEY_ID),
    },
  });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const ip = getClientIp(req);
  const rl = checkRateLimit(`companion-edit:${ip}`, 15, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many updates. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }
  const body = await req.json();
  const store = getStore();
  const companionId = String(body.companionId || "");
  const companion = store.companions.find((c) => c.id === companionId);

  if (!companion) {
    return NextResponse.json({ error: "Companion not found" }, { status: 404 });
  }

  if (typeof body.availableNow === "boolean") {
    companion.availableNow = body.availableNow;
  }
  if (typeof body.headline === "string" && body.headline.trim()) {
    companion.headline = body.headline.trim();
  }
  if (typeof body.bio === "string" && body.bio.trim()) {
    companion.bio = body.bio.trim();
  }
  if (body.hourlyRate !== undefined) {
    const rate = Number(body.hourlyRate);
    if (rate >= 199 && rate <= 5000) {
      companion.hourlyRate = rate;
    }
  }
  if (typeof body.publicSpots === "string" && body.publicSpots.trim()) {
    companion.publicSpots = body.publicSpots
      .split(",")
      .map((s: string) => s.trim())
      .filter(Boolean);
  }

  const sql = await ensureNeonTables();
  if (sql) {
    try {
      await sql`
        UPDATE vm_companions
        SET headline = ${companion.headline},
            bio = ${companion.bio},
            hourly_rate = ${companion.hourlyRate},
            public_spots = ${companion.publicSpots.join(", ")}
        WHERE id = ${companion.id}
      `;
    } catch {
      // Non-blocking fallback
    }
  }

  return NextResponse.json({ ok: true, companion });
}
