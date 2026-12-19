import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function GET() {
  const store = getStore();
  return NextResponse.json({ sosAlerts: store.sosAlerts });
}

export async function POST(req: NextRequest) {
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
  return NextResponse.json({ ok: true, alert });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const store = getStore();
  const alert = store.sosAlerts.find((s) => s.id === body.id);
  if (!alert) {
    return NextResponse.json({ error: "SOS alert not found" }, { status: 404 });
  }
  alert.status = "RESOLVED";
  return NextResponse.json({ ok: true, alert });
}
