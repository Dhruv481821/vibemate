import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { SessionPayload, SessionRole, verifySession } from "./auth";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

/**
 * Sliding-window rate limiter for OTP, SOS, and sensitive endpoints.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(req: NextRequest): string {
  // Prefer trusted edge/proxy headers over client-spoofable X-Forwarded-For
  return (
    req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

export function verifySameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // Non-browser / same-origin server calls
  const host = req.headers.get("host");
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function isValidImageDataUrl(val: unknown, maxBytes = 1_500_000): boolean {
  if (typeof val !== "string") return false;
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val)) {
    return false;
  }
  return val.length <= maxBytes;
}

export function getSecureCookieOptions(maxAgeSec: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.VERCEL === "1",
    maxAge: maxAgeSec,
  };
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("vibemate_session")?.value;
  return verifySession(token);
}

export async function requireRole(
  allowedRoles: SessionRole[]
): Promise<SessionPayload | null> {
  const session = await getServerSession();
  if (!session || !allowedRoles.includes(session.role)) {
    return null;
  }
  return session;
}
