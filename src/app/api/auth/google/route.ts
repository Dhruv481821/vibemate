import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const origin = req.nextUrl.origin;
  const baseUrl = origin.includes("localhost") || origin.includes("127.0.0.1")
    ? origin
    : process.env.NEXT_PUBLIC_APP_URL || "https://vibemate-lemon.vercel.app";
  const redirectUri = `${baseUrl}/api/auth/google/callback`;

  if (!clientId) {
    return NextResponse.redirect(
      `${origin}/?auth_error=${encodeURIComponent(
        "Google Auth requires GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in Vercel Env Vars."
      )}`
    );
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "select_account",
  });

  return NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  );
}
