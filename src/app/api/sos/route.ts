import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  getServerSession,
  requireRole,
  verifySameOrigin,
} from "@/lib/security";
import { getStore } from "@/lib/store";

export async function GET() {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const store = getStore();
  return NextResponse.json({ sosAlerts: store.sosAlerts });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  const ip = getClientIp(req);
  const rl = checkRateLimit(`sos:${ip}`, 3, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `SOS rate limit active. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }
  const body = await req.json();
  const store = getStore();

  const alert = {
    id: `SOS-${Math.floor(300 + Math.random() * 700)}`,
    userName: String(body.userName || "Verified Guest"),
    phone: String(body.phone || "+91 98••••3210"),
    bookingId: String(body.bookingId || "VM-8492"),
    spot: String(body.spot || "Third Wave Coffee, Indiranagar"),
    coords: String(body.coords || "12.9716° N, 77.5946° E"),
    status: "ACTIVE" as const,
    createdAt: "Just now",
  };

  store.sosAlerts.unshift(alert);

  const sql = getNeonSql();
  if (sql) {
    try {
      await sql`
        INSERT INTO vm_sos_alerts (id, user_name, booking_id, spot, coords, status)
        VALUES (${alert.id}, ${alert.userName}, ${alert.bookingId}, ${alert.spot}, ${alert.coords}, ${alert.status})
      `;
    } catch {
      // Non-blocking fallback if table is not yet initialized
    }
  }

  return NextResponse.json({ ok: true, alert });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  const store = getStore();
  const alert = store.sosAlerts.find((s) => s.id === body.id);
  if (!alert) {
    return NextResponse.json({ error: "SOS alert not found" }, { status: 404 });
  }
  alert.status = "RESOLVED";
  return NextResponse.json({ ok: true, alert });
}
