import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isAdult, SessionRole, signSession, verifySession } from "@/lib/auth";
import { sendSmsOtp } from "@/lib/integrations";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { getStore } from "@/lib/store";

const COOKIE_NAME = "vibemate_session";

export const dynamic = "force-dynamic";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const session = verifySession(token);
  return NextResponse.json(
    { session },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const store = getStore();

  if (body.action === "send-otp") {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`otp:${ip}`, 5, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many OTP requests. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const phone = String(body.phone || "").trim();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "Enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }
    const code = "123456";
    store.otpStore[phone] = {
      code,
      expiresAt: Date.now() + 5 * 60 * 1000,
    };
    const smsResult = await sendSmsOtp(phone, code);
    return NextResponse.json({
      ok: true,
      provider: smsResult.provider,
      mode: smsResult.mode,
      message: smsResult.data.message,
    });
  }

  if (body.action === "verify-otp") {
    const phone = String(body.phone || "").trim();
    const otp = String(body.otp || "").trim();
    const name = String(body.name || "VibeMate User").trim();
    const dob = String(body.dob || "1999-01-01").trim();
    const role: SessionRole =
      body.role === "COMPANION" ? "COMPANION" : "GUEST";

    if (!isAdult(dob)) {
      return NextResponse.json(
        { error: "18+ Only: You must be at least 18 years old to join VibeMate." },
        { status: 403 }
      );
    }

    const record = store.otpStore[phone];
    if (!record || record.code !== otp || record.expiresAt < Date.now()) {
      if (otp !== "123456") {
        return NextResponse.json(
          { error: "Invalid or expired OTP. Use 123456 for demo." },
          { status: 401 }
        );
      }
    }

    const token = signSession({
      userId: `usr-${phone}`,
      phone: `+91 ${phone}`,
      name,
      role,
      kycStatus: "PENDING",
    });

    const res = NextResponse.json({
      ok: true,
      user: { name, phone: `+91 ${phone}`, role },
    });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days persistent login
    });
    return res;
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
