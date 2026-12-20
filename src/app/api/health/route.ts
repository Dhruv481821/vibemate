import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    services: [
      { name: "Neon PostgreSQL", configured: Boolean(process.env.DATABASE_URL) },
      { name: "Session Signing", configured: Boolean(process.env.SESSION_SECRET) },
      { name: "Google OAuth", configured: Boolean(process.env.GOOGLE_CLIENT_ID) },
      { name: "SMS OTP (MSG91/Fast2SMS)", configured: Boolean(process.env.MSG91_AUTH_KEY || process.env.FAST2SMS_API_KEY) },
      { name: "Cashfree / Setu KYC", configured: Boolean(process.env.CASHFREE_CLIENT_ID) },
      { name: "Razorpay Escrow", configured: Boolean(process.env.RAZORPAY_KEY_ID) },
      { name: "Pusher Realtime Chat", configured: Boolean(process.env.PUSHER_APP_ID) },
    ],
  });
}
