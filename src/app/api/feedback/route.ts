import { NextRequest, NextResponse } from "next/server";
import { ensureNeonTables } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`feedback:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many submissions. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const body = await req.json();
  const city = String(body.city || "").trim();
  const suggestion = String(body.suggestion || "").trim();

  if (!city && !suggestion) {
    return NextResponse.json(
      { error: "Please enter a city or suggestion." },
      { status: 400 }
    );
  }

  const id = `FB-${Math.floor(1000 + Math.random() * 9000)}`;
  const sql = await ensureNeonTables();
  if (sql) {
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS vm_feedback (
          id TEXT PRIMARY KEY,
          city TEXT NOT NULL,
          suggestion TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        INSERT INTO vm_feedback (id, city, suggestion)
        VALUES (${id}, ${city}, ${suggestion})
      `;
    } catch {
      // Non-blocking fallback
    }
  }

  return NextResponse.json({
    ok: true,
    id,
    message: "Thanks! Your city & feature feedback has been saved.",
  });
}
