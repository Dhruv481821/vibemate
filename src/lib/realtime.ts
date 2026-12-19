import crypto from "crypto";

/**
 * Real-time Chat Broadcast Adapter (Pusher Channels REST API)
 * Sends instant WebSocket events when PUSHER_* env vars are set;
 * otherwise clients sync cleanly via /api/chat polling.
 */
export async function broadcastChatMessage(
  channel: string,
  event: string,
  data: Record<string, unknown>
): Promise<{ mode: "live" | "polling" }> {
  const appId = process.env.PUSHER_APP_ID;
  const key = process.env.PUSHER_KEY;
  const secret = process.env.PUSHER_SECRET;
  const cluster = process.env.PUSHER_CLUSTER || "ap2";

  if (!appId || !key || !secret) {
    return { mode: "polling" };
  }

  try {
    const body = JSON.stringify({ name: event, channel, data });
    const bodyMd5 = crypto.createHash("md5").update(body).digest("hex");
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const path = `/apps/${appId}/events`;
    const query = `auth_key=${key}&auth_timestamp=${timestamp}&auth_version=1.0&body_md5=${bodyMd5}`;
    const stringToSign = `POST\n${path}\n${query}`;
    const authSignature = crypto
      .createHmac("sha256", secret)
      .update(stringToSign)
      .digest("hex");

    await fetch(
      `https://api-${cluster}.pusher.com${path}?${query}&auth_signature=${authSignature}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      }
    );
    return { mode: "live" };
  } catch {
    return { mode: "polling" };
  }
}
