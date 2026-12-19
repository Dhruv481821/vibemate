import { NextRequest, NextResponse } from "next/server";
import { signSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`admin-login:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const body = await req.json();
  const passcode = String(body.passcode || "").trim();
  const expected = process.env.ADMIN_PASSCODE || "vibemate-admin-2026";

  if (!passcode || passcode !== expected) {
    return NextResponse.json({ error: "Invalid Admin passcode." }, { status: 401 });
  }

  const token = signSession({
    userId: "admin-root",
    phone: "+91 0000000000",
    name: "VibeMate Admin",
    role: "ADMIN",
    kycStatus: "VERIFIED",
  });

  const res = NextResponse.json({ ok: true, role: "ADMIN" });
  res.cookies.set("vibemate_session", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12, // 12 hours
  });
  return res;
}
