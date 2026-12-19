import { NextRequest, NextResponse } from "next/server";
import { ensureNeonTables } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const body = await req.json();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const topic = String(body.topic || "General Support").trim();
  const message = String(body.message || "").trim();

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
    return NextResponse.json(
      { error: "Please enter a valid name, email, and message (5+ chars)." },
      { status: 400 }
    );
  }

  const ticketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
  const sql = await ensureNeonTables();
  if (sql) {
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS vm_contact_tickets (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          topic TEXT NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        INSERT INTO vm_contact_tickets (id, name, email, topic, message)
        VALUES (${ticketId}, ${name}, ${email}, ${topic}, ${message})
      `;
    } catch {
      // Non-blocking fallback
    }
  }

  return NextResponse.json({
    ok: true,
    ticketId,
    message: "Your inquiry has been received. Our team responds within 24 hours.",
  });
}
