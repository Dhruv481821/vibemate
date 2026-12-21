import { NextRequest, NextResponse } from "next/server";
import { ensureNeonTables } from "@/lib/db";
import { broadcastChatMessage } from "@/lib/realtime";
import {
  checkRateLimit,
  getClientIp,
  getServerSession,
  verifySameOrigin,
} from "@/lib/security";
import { getStore } from "@/lib/store";
import { maskSensitiveText } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const companionId = req.nextUrl.searchParams.get("companionId");
  const store = getStore();
  const sql = await ensureNeonTables();
  if (sql) {
    try {
      const rows = companionId
        ? await sql`SELECT * FROM vm_chat_messages WHERE companion_id = ${companionId} ORDER BY created_at ASC`
        : await sql`SELECT * FROM vm_chat_messages ORDER BY created_at ASC`;
      for (const r of rows) {
        const cid = String(r.companion_id);
        const mid = String(r.id);
        const list = store.chats[cid] ?? [];
        if (!list.some((m) => m.id === mid)) {
          list.push({
            id: mid,
            sender: (r.sender === "companion" || r.sender === "system" ? r.sender : "user") as
              | "user"
              | "companion"
              | "system",
            text: String(r.text),
            time: "Synced",
          });
          store.chats[cid] = list;
        }
      }
    } catch {
      // Non-blocking fallback
    }
  }
  if (companionId) {
    return NextResponse.json(
      { messages: store.chats[companionId] ?? [] },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
  return NextResponse.json(
    { chats: store.chats },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const ip = getClientIp(req);
  const rl = checkRateLimit(`chat:${ip}`, 30, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Slow down. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }
  const body = await req.json();
  const store = getStore();
  const companionId = String(body.companionId || "");
  const rawText = String(body.text || "").trim();

  if (!companionId || !rawText || rawText.length > 500) {
    return NextResponse.json(
      { error: "Message must be 1–500 characters." },
      { status: 400 }
    );
  }

  // Server-side enforcement: always mask phone numbers and @handles before saving
  const { masked, didMask } = maskSensitiveText(rawText);
  const message = {
    id: `msg-${Date.now()}`,
    sender: "user" as const,
    text: masked,
    time: "Just now",
  };

  store.chats[companionId] = [...(store.chats[companionId] ?? []), message];

  const sql = await ensureNeonTables();
  if (sql) {
    try {
      await sql`
        INSERT INTO vm_chat_messages (id, companion_id, sender, text)
        VALUES (${message.id}, ${companionId}, ${message.sender}, ${message.text})
      `;
    } catch {
      // Non-blocking fallback
    }
  }

  const realtime = await broadcastChatMessage(
    `chat-${companionId}`,
    "new-message",
    message
  );

  return NextResponse.json({ ok: true, message, didMask, realtime });
}
