import { NextRequest, NextResponse } from "next/server";
import { signSession } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  getSecureCookieOptions,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  const ip = getClientIp(req);
  const rl = checkRateLimit(`admin-login:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  // Never allow default fallback passcode in live Vercel production
  if (process.env.VERCEL_ENV === "production" && !process.env.ADMIN_PASSCODE) {
    return NextResponse.json(
      { error: "Passcode login disabled in production. Use Head Admin Google Sign-In." },
      { status: 403 }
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
  res.cookies.set("vibemate_session", token, getSecureCookieOptions(60 * 60 * 12));
  return res;
}
