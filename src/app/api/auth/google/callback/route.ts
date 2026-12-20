import { NextRequest, NextResponse } from "next/server";
import { signSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const baseUrl = origin.includes("localhost") || origin.includes("127.0.0.1")
    ? origin
    : process.env.NEXT_PUBLIC_APP_URL || "https://vibemate-lemon.vercel.app";
  const code = req.nextUrl.searchParams.get("code");
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/?auth_error=Google+login+cancelled`);
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${baseUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${origin}/?auth_error=Google+token+failed`);
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const googleUser = (await userRes.json()) as {
      id?: string;
      name?: string;
      email?: string;
      picture?: string;
    };

    const headAdminEmail = (
      process.env.HEAD_ADMIN_EMAIL || "sharmadhruv2403@gmail.com"
    ).toLowerCase();
    const isHeadAdmin =
      (googleUser.email || "").toLowerCase() === headAdminEmail;

    const token = signSession({
      userId: `google-${googleUser.id || Date.now()}`,
      phone: googleUser.email || "Google Verified",
      name: googleUser.name || "VibeMate Member",
      role: isHeadAdmin ? "ADMIN" : "GUEST",
      kycStatus: "VERIFIED",
      avatar: googleUser.picture,
    });

    const res = NextResponse.redirect(`${origin}/`);
    res.cookies.set("vibemate_session", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days persistent login
    });
    return res;
  } catch {
    return NextResponse.redirect(`${origin}/?auth_error=Google+auth+error`);
  }
}
