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
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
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
