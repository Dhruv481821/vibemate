import { NextRequest, NextResponse } from "next/server";
import { broadcastChatMessage } from "@/lib/realtime";
import { getStore } from "@/lib/store";
import { maskSensitiveText } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const companionId = req.nextUrl.searchParams.get("companionId");
  const store = getStore();
  if (companionId) {
    return NextResponse.json({ messages: store.chats[companionId] ?? [] });
  }
  return NextResponse.json({ chats: store.chats });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const store = getStore();
  const companionId = String(body.companionId || "");
  const rawText = String(body.text || "").trim();

  if (!companionId || !rawText) {
    return NextResponse.json({ error: "Missing companionId or text" }, { status: 400 });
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
  const realtime = await broadcastChatMessage(
    `chat-${companionId}`,
    "new-message",
    message
  );

  return NextResponse.json({ ok: true, message, didMask, realtime });
}
